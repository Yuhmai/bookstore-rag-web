import json
import os
import time
from pathlib import Path

import httpx
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pinecone import Pinecone, ServerlessSpec

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

CATALOG_PATH = BASE_DIR / "books_catalog.json"
SUPABASE_URL = os.getenv("SUPABASE_URL", "https://aotexuwqlsitvcdndatg.supabase.co").rstrip("/")
SUPABASE_PUBLISHABLE_KEY = os.getenv(
    "SUPABASE_PUBLISHABLE_KEY",
    "sb_publishable_f5ZBHt3HTCNRMbTVITq4yQ__9jWMG4Y",
)
FRONTEND_URL = os.getenv("FRONTEND_URL", "https://bookstore-rag-web.vercel.app").rstrip("/")

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))
INDEX_NAME = "bookstore-index"

CATEGORY_LABELS = {
    "manga": "Manga",
    "lightnovel": "Light Novel",
    "detective": "Tiểu thuyết Trinh thám",
    "boxset": "Boxset",
}

EDITION_LABELS = {
    "regular": "Bản Thường",
    "special": "Bản Đặc Biệt",
    "limited": "Bản Giới Hạn",
    "boxset special": "Boxset Đặc Biệt",
}


def load_books_for_ingestion() -> list[dict]:
    try:
        response = httpx.get(
            f"{SUPABASE_URL}/rest/v1/book_catalog",
            params={
                "is_active": "eq.true",
                "select": "id,title,author,publisher,category,price,edition,edition_details,description,in_stock",
            },
            headers={
                "apikey": SUPABASE_PUBLISHABLE_KEY,
                "Authorization": f"Bearer {SUPABASE_PUBLISHABLE_KEY}",
                "Accept": "application/json",
            },
            timeout=10.0,
        )
        response.raise_for_status()
        rows = response.json()
        if rows:
            print(f"Đã tải {len(rows)} đầu sách đang hiển thị từ Supabase.")
            return [
                {
                    "id": str(row["id"]),
                    "title": str(row.get("title") or "").strip(),
                    "original_title": "",
                    "author": str(row.get("author") or "Đang cập nhật").strip(),
                    "publisher": str(row.get("publisher") or "Đang cập nhật").strip(),
                    "category": CATEGORY_LABELS.get(
                        str(row.get("category") or "").strip().lower(),
                        str(row.get("category") or "Đang cập nhật"),
                    ),
                    "edition": str(row.get("edition_details") or "").strip()
                    or EDITION_LABELS.get(
                        str(row.get("edition") or "regular").strip().lower(),
                        str(row.get("edition") or "Bản Thường"),
                    ),
                    "price": int(row.get("price") or 0),
                    "stock": "Còn hàng" if row.get("in_stock") is True else "Tạm hết hàng",
                    "synopsis": str(row.get("description") or "").strip(),
                    "url": f"{FRONTEND_URL}/#book={row['id']}",
                }
                for row in rows
            ]
    except Exception as err:
        print(f"Không tải được danh mục từ Supabase ({err}), dùng file books_catalog.json...")

    with CATALOG_PATH.open("r", encoding="utf-8") as f:
        return json.load(f)


def run_ingestion():
    books = load_books_for_ingestion()

    vectors_to_upsert = []
    for book in books:
        title_line = (
            f"Tên sách: {book['title']} ({book['original_title']})"
            if book.get("original_title")
            else f"Tên sách: {book['title']}"
        )
        content_text = (
            f"{title_line}\n"
            f"Tác giả: {book['author']} | Nhà xuất bản: {book['publisher']}\n"
            f"Thể loại: {book['category']}\n"
            f"Phiên bản & Quà tặng: {book['edition']}\n"
            f"Giá bán: {book['price']:,} VNĐ | Trạng thái kho: {book['stock']}\n"
            f"Tóm tắt nội dung: {book['synopsis']}\n"
            f"Link đặt mua: {book['url']}"
        )

        embedding_res = client.models.embed_content(
            model="gemini-embedding-001",
            contents=content_text,
            config=types.EmbedContentConfig(output_dimensionality=768)
        )
        vector_values = embedding_res.embeddings[0].values

        vectors_to_upsert.append((
            book["id"],
            vector_values,
            {
                "text": content_text,
                "title": book["title"],
                "url": book["url"]
            }
        ))
        print(f"Đã mã hóa véc-tơ: {book['title']}")

    if not vectors_to_upsert:
        print("Không có đầu sách nào để nạp lên Pinecone.")
        return

    index = pc.Index(INDEX_NAME)
    try:
        try:
            index.delete(delete_all=True)
        except Exception:
            pass
        index.upsert(vectors=vectors_to_upsert)
    except Exception as e:
        if "document schema" in str(e).lower():
            print("Đang tự động chuyển Index sang chuẩn Vector Index (768 chiều)...")
            pc.delete_index(INDEX_NAME)
            time.sleep(3)
            pc.create_index(
                name=INDEX_NAME,
                dimension=768,
                metric="cosine",
                spec=ServerlessSpec(cloud="aws", region="us-east-1")
            )
            while not pc.describe_index(INDEX_NAME).status["ready"]:
                time.sleep(2)
            index = pc.Index(INDEX_NAME)
            index.upsert(vectors=vectors_to_upsert)
        else:
            raise e

    print(f"\n--> Hoàn tất! Đã nạp {len(vectors_to_upsert)} đầu sách lên Pinecone Cloud.")


if __name__ == "__main__":
    run_ingestion()
