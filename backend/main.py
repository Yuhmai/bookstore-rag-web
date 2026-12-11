import asyncio
import os
import re
import traceback
import unicodedata
from collections import OrderedDict
from contextlib import asynccontextmanager
from pathlib import Path
from typing import TypeVar

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from pinecone import Pinecone
from pydantic import BaseModel

load_dotenv(Path(__file__).resolve().parent / ".env")

# Đặt timeout cứng 18 giây cho mọi cuộc gọi HTTP tới Google Gemini (đơn vị: milliseconds)
client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY"),
    http_options=types.HttpOptions(timeout=18_000),
)
pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))
index = pc.Index("bookstore-index")

FRONTEND_URL = os.getenv("FRONTEND_URL", "https://bookstore-rag-web.vercel.app").rstrip("/")
SUPABASE_URL = os.getenv("SUPABASE_URL", "https://aotexuwqlsitvcdndatg.supabase.co").rstrip("/")
SUPABASE_PUBLISHABLE_KEY = os.getenv(
    "SUPABASE_PUBLISHABLE_KEY",
    "sb_publishable_f5ZBHt3HTCNRMbTVITq4yQ__9jWMG4Y",
)

DEFAULT_MODELS = [
    "models/gemini-flash-lite-latest",
    "models/gemini-flash-latest",
    "models/gemini-2.5-flash-lite",
    "models/gemini-2.5-flash",
]
CANDIDATE_MODELS: list[str] = list(DEFAULT_MODELS)
MODELS_DISCOVERED = False
ACTIVE_MODEL: str | None = None
MODEL_DISCOVERY_LOCK = asyncio.Lock()

MAX_CACHE_SIZE = 200
RESPONSE_CACHE: OrderedDict[str, str] = OrderedDict()
EMBEDDING_CACHE: OrderedDict[str, list[float]] = OrderedDict()

T = TypeVar("T")

RETRYABLE_ERROR_MARKERS = (
    "404",
    "NOT_FOUND",
    "429",
    "RESOURCE_EXHAUSTED",
    "503",
    "UNAVAILABLE",
    "500",
    "INTERNAL",
    "DEADLINE_EXCEEDED",
    "TIMEOUT",
    "TIMED OUT",
)

EXCLUDED_MODEL_KEYWORDS = (
    "image",
    "tts",
    "audio",
    "live",
    "embedding",
    "computer",
    "robotics",
    "omni",
    "deep-research",
)

_http_client: httpx.AsyncClient | None = None


def create_http_client() -> httpx.AsyncClient:
    return httpx.AsyncClient(
        timeout=httpx.Timeout(8.0),
        limits=httpx.Limits(max_connections=20, max_keepalive_connections=10),
    )


async def get_http_client() -> httpx.AsyncClient:
    global _http_client
    if _http_client is None or _http_client.is_closed:
        _http_client = create_http_client()
    return _http_client


@asynccontextmanager
async def lifespan(_app: FastAPI):
    global _http_client
    _http_client = create_http_client()
    try:
        yield
    finally:
        if _http_client is not None and not _http_client.is_closed:
            await _http_client.aclose()
            _http_client = None


def lru_get(cache: OrderedDict[str, T], key: str) -> T | None:
    if key in cache:
        cache.move_to_end(key)
        return cache[key]
    return None


def lru_set(cache: OrderedDict[str, T], key: str, value: T, max_size: int = MAX_CACHE_SIZE) -> None:
    cache[key] = value
    cache.move_to_end(key)
    while len(cache) > max_size:
        cache.popitem(last=False)


async def discover_candidate_models_async() -> tuple[list[str], bool]:
    """Lấy danh sách mô hình Gemini Free Tier ưu tiên tốc độ."""
    candidates: list[str] = []
    discovered_ok = False
    try:
        pager = await client.aio.models.list()
        async for m in pager:
            actions = getattr(m, "supported_actions", None) or []
            name = getattr(m, "name", "")
            lower_name = name.lower()
            if "generateContent" in actions and "gemini" in lower_name:
                if not any(kw in lower_name for kw in EXCLUDED_MODEL_KEYWORDS):
                    candidates.append(name)
        discovered_ok = bool(candidates)
    except Exception as e:
        print(f"Cảnh báo khi lấy danh sách model: {e}")

    flash_lite = sorted(
        [n for n in candidates if "flash-lite" in n.lower()],
        reverse=True,
    )
    flash_models = sorted(
        [n for n in candidates if "flash" in n.lower() and "lite" not in n.lower()],
        reverse=True,
    )
    others = [n for n in candidates if n not in flash_lite and n not in flash_models]
    ordered = (
        ["models/gemini-flash-lite-latest"]
        + flash_lite
        + ["models/gemini-flash-latest"]
        + flash_models
        + others
        + DEFAULT_MODELS
    )
    return list(dict.fromkeys(ordered)), discovered_ok


async def ensure_candidate_models() -> None:
    global CANDIDATE_MODELS, MODELS_DISCOVERED
    if MODELS_DISCOVERED:
        return
    async with MODEL_DISCOVERY_LOCK:
        if MODELS_DISCOVERED:
            return
        try:
            discovered, ok = await asyncio.wait_for(
                discover_candidate_models_async(),
                timeout=6.0,
            )
            if discovered:
                CANDIDATE_MODELS = discovered
            if ok:
                MODELS_DISCOVERED = True
        except Exception as disc_err:
            print(f"Bỏ qua dò model tự động do chậm/lỗi: {disc_err}")


async def embed_query_async(query_text: str, normalized_query: str) -> list[float]:
    cached_vector = lru_get(EMBEDDING_CACHE, normalized_query)
    if cached_vector is not None:
        return cached_vector

    emb_res = await client.aio.models.embed_content(
        model="gemini-embedding-001",
        contents=query_text,
        config=types.EmbedContentConfig(output_dimensionality=768),
    )
    vector = list(emb_res.embeddings[0].values)
    lru_set(EMBEDDING_CACHE, normalized_query, vector)
    return vector


def query_pinecone_sync(vector: list[float], top_k: int = 4) -> list[dict]:
    search_res = index.query(vector=vector, top_k=top_k, include_metadata=True)
    matches = getattr(search_res, "matches", None) or search_res.get("matches", [])
    results = []
    for match in matches:
        meta = getattr(match, "metadata", None) or match.get("metadata", {})
        if meta and "text" in meta:
            meta = dict(meta)
            match_id = getattr(match, "id", None) or match.get("id", "")
            if match_id:
                meta["id"] = str(match_id)
            results.append(meta)
    return results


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

QUERY_STOP_WORDS = {
    "ban", "co", "khong", "khongg", "cho", "minh", "toi", "hoi", "tim",
    "sach", "truyen", "cuon", "quyen", "tap", "bo", "nao", "la", "cua", "va",
    "ve", "the", "loai", "gia", "bao", "nhieu", "con", "hang", "khong", "a", "nha", "nhe",
}


def format_catalog_book_text(row: dict) -> str:
    title = str(row.get("title") or "").strip()
    author = str(row.get("author") or "Đang cập nhật").strip()
    publisher = str(row.get("publisher") or "Đang cập nhật").strip()
    category_key = str(row.get("category") or "").strip().lower()
    category_label = CATEGORY_LABELS.get(category_key, category_key or "Đang cập nhật")
    edition_key = str(row.get("edition") or "regular").strip().lower()
    edition_details = str(row.get("edition_details") or "").strip()
    edition_text = edition_details or EDITION_LABELS.get(edition_key, edition_key or "Bản Thường")
    price = int(row.get("price") or 0)
    stock_text = "Còn hàng" if row.get("in_stock") is True else "Tạm hết hàng"
    description = str(row.get("description") or "").strip()

    lines = [
        f"Tên sách: {title}",
        f"Tác giả: {author} | Nhà xuất bản: {publisher}",
        f"Thể loại: {category_label}",
        f"Phiên bản & Quà tặng: {edition_text}",
        f"Giá bán: {price:,} VNĐ | Trạng thái kho: {stock_text}",
    ]
    if description:
        lines.append(f"Tóm tắt nội dung: {description}")
    return "\n".join(lines)


def build_doc_from_catalog_row(row: dict) -> dict:
    return {
        "id": str(row["id"]),
        "title": str(row.get("title") or ""),
        "price": row.get("price"),
        "in_stock": row.get("in_stock") is True,
        "edition_details": str(row.get("edition_details") or ""),
        "text": format_catalog_book_text(row),
    }


def rank_catalog_rows_lexically(query_text: str, active_rows: list[dict], limit: int = 3) -> list[dict]:
    query_norm = normalize_title(query_text)
    tokens = [t for t in query_norm.split() if len(t) >= 2 and t not in QUERY_STOP_WORDS]
    if not tokens:
        return []

    scored: list[tuple[int, dict]] = []
    for row in active_rows:
        title_norm = normalize_title(str(row.get("title") or ""))
        title_words = title_norm.split()
        author_words = normalize_title(str(row.get("author") or "")).split()
        category_words = normalize_title(
            CATEGORY_LABELS.get(str(row.get("category") or "").lower(), "")
        ).split()
        desc_words = normalize_title(str(row.get("description") or "")).split()

        def has_token(words: list[str], token: str) -> bool:
            return any(
                w == token or (len(token) >= 4 and token in w)
                for w in words
            )

        score = 0
        if len(query_norm) >= 4 and query_norm in title_norm:
            score += 20
        for token in tokens:
            if has_token(title_words, token):
                score += 6
            elif has_token(author_words, token):
                score += 4
            elif has_token(category_words, token):
                score += 3
            elif has_token(desc_words, token):
                score += 1
        if score >= 6:
            scored.append((score, row))

    scored.sort(key=lambda item: item[0], reverse=True)
    return [row for _, row in scored[:limit]]


async def refresh_inventory_async(docs_meta: list[dict], query_text: str = "") -> list[dict]:
    http_client = await get_http_client()
    response = await http_client.get(
        f"{SUPABASE_URL}/rest/v1/book_catalog",
        params={
            "is_active": "eq.true",
            "select": "id,legacy_id,title,author,publisher,category,price,edition,edition_details,description,in_stock,is_active",
        },
        headers={
            "apikey": SUPABASE_PUBLISHABLE_KEY,
            "Authorization": f"Bearer {SUPABASE_PUBLISHABLE_KEY}",
            "Accept": "application/json",
        },
    )
    response.raise_for_status()
    active_rows = response.json()

    inventory_by_id: dict[str, dict] = {}
    inventory_by_legacy_id: dict[str, dict] = {}
    for row in active_rows:
        if row.get("is_active") is False:
            continue
        inventory_by_id[str(row["id"])] = row
        if row.get("legacy_id"):
            inventory_by_legacy_id[str(row["legacy_id"])] = row
    for legacy_id, row in inventory_by_legacy_id.items():
        inventory_by_id.setdefault(legacy_id, row)

    refreshed_docs: list[dict] = []
    seen_ids: set[str] = set()

    # Ưu tiên kết quả khớp trực tiếp tên sách/tác giả trong danh mục hiện tại của Supabase
    for row in rank_catalog_rows_lexically(query_text, active_rows, limit=3):
        doc_id = str(row["id"])
        if doc_id in seen_ids:
            continue
        seen_ids.add(doc_id)
        refreshed_docs.append(build_doc_from_catalog_row(row))

    # Bổ sung kết quả truy xuất ngữ nghĩa từ Pinecone, nhưng luôn dựng lại nội dung chuẩn từ Supabase
    for metadata in docs_meta:
        product_id = str(metadata.get("id", "")).strip()
        row = inventory_by_id.get(product_id)
        if not row:
            continue
        doc_id = str(row["id"])
        if doc_id in seen_ids:
            continue
        seen_ids.add(doc_id)
        refreshed_docs.append(build_doc_from_catalog_row(row))
        if len(refreshed_docs) >= 3:
            break

    return refreshed_docs[:3]


async def generate_fast_reply_async(model_name: str, prompt: str) -> str:
    """Gọi Gemini ở chế độ nhanh (tắt thinking_budget để giảm độ trễ xuống ~1.5-2.5s)."""
    try:
        res = await client.aio.models.generate_content(
            model=model_name,
            contents=prompt,
            config=types.GenerateContentConfig(
                thinking_config=types.ThinkingConfig(thinking_budget=0),
                temperature=0.3,
            ),
        )
        if not res.text:
            raise RuntimeError(f"Mô hình {model_name} không trả về nội dung.")
        return res.text
    except Exception as e:
        err_upper = str(e).upper()
        if "400" in err_upper or "INVALID_ARGUMENT" in err_upper:
            res = await client.aio.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(temperature=0.3),
            )
            if not res.text:
                raise RuntimeError(f"Mô hình {model_name} không trả về nội dung.")
            return res.text
        raise


def build_fallback_reply_from_docs(docs_meta: list[dict]) -> str:
    """Phản hồi dự phòng từ kết quả Pinecone nếu Gemini Free Tier tạm quá tải."""
    if not docs_meta:
        return (
            "Hiện tại hệ thống AI đang tạm bận và mình chưa tìm thấy đầu sách phù hợp "
            "trong kho. Bạn vui lòng thử lại sau ít giây hoặc xem trực tiếp mục **Danh mục** nhé!"
        )

    lines = [
        "Hiện tại mô hình AI đang tạm quá tải, **Thủ thư AI** gửi nhanh thông tin "
        "đầu sách khớp nhất từ kho dữ liệu của cửa hàng:\n"
    ]
    for meta in docs_meta[:2]:
        title = meta.get("title", "Đầu sách gợi ý")
        product_id = str(meta.get("id", "")).strip()
        text = meta.get("text", "").strip()
        lines.append(f"**{title}**")
        for line in text.splitlines():
            clean_line = line.strip()
            if clean_line and not clean_line.lower().startswith("link đặt mua:"):
                lines.append(f"- {clean_line}")
        if product_id:
            lines.append(f"- [Đặt mua tại đây]({FRONTEND_URL}/#book={product_id})")
        lines.append("")
    return "\n".join(lines).strip()


def normalize_title(text: str) -> str:
    normalized = unicodedata.normalize("NFKD", text)
    normalized = "".join(char for char in normalized if not unicodedata.combining(char))
    normalized = normalized.lower()
    return re.sub(r"[^a-z0-9]+", " ", normalized).strip()


def get_reply_product_docs(reply_text: str, docs_meta: list[dict]) -> list[dict]:
    """Chỉ giữ các đầu sách thực sự xuất hiện trong câu trả lời để gắn đúng link đặt mua."""
    normalized_reply = normalize_title(reply_text)
    padded_reply = f" {normalized_reply} "
    exact_matches: list[tuple[int, dict]] = []

    for meta in docs_meta:
        title = str(meta.get("title", "")).strip()
        if not title:
            continue
        title_normalized = normalize_title(title)
        if not title_normalized:
            continue
        pos = padded_reply.find(f" {title_normalized} ")
        if pos != -1:
            exact_matches.append((pos, meta))

    if exact_matches:
        exact_matches.sort(key=lambda item: item[0])
        return [meta for _, meta in exact_matches[:2]]

    fallback_matches: list[tuple[int, dict]] = []
    for meta in docs_meta:
        title = str(meta.get("title", "")).strip()
        if not title:
            continue
        title_normalized = normalize_title(title)
        series_prefix = re.split(
            r"\s*(?:tap|tron bo|boxset)\b",
            title_normalized,
            maxsplit=1,
        )[0].strip()
        volume_match = re.search(r"\btap\s+(\d+)\b", title_normalized)
        if volume_match:
            volume_num = volume_match.group(1)
            if not re.search(rf"\b{re.escape(volume_num)}\b", normalized_reply):
                continue

        candidates = [title_normalized]
        if series_prefix and len(series_prefix) >= 5:
            candidates.append(series_prefix)
        for variant in candidates:
            if len(variant) >= 5:
                pos = padded_reply.find(f" {variant} ")
                if pos != -1:
                    fallback_matches.append((pos, meta))
                    break

    fallback_matches.sort(key=lambda item: item[0])
    return [meta for _, meta in fallback_matches[:2]]


def attach_authoritative_purchase_links(reply_text: str, docs_meta: list[dict]) -> str:
    """Loại bỏ link mua do mô hình tự tạo và thay bằng URL từ metadata chuẩn."""
    reply_text = re.sub(
        r"\[Đặt mua[^\]]*\]\(https?://[^)\s]+\)",
        "",
        reply_text,
        flags=re.IGNORECASE,
    )
    reply_text = re.sub(
        r"\[([^\]]+)\]\((https?://[^)\s]+)\)",
        lambda match: match.group(1),
        reply_text,
    )
    reply_text = re.sub(r"https?://[^\s<>)]+", "", reply_text, flags=re.IGNORECASE)

    product_docs = get_reply_product_docs(reply_text, docs_meta)
    purchase_lines = []
    seen_ids = set()

    for meta in product_docs:
        title = str(meta.get("title", "")).strip()
        product_id = str(meta.get("id", "")).strip()
        if not product_id or product_id in seen_ids:
            continue
        seen_ids.add(product_id)
        label = f"Đặt mua {title}" if title else "Đặt mua tại đây"
        purchase_lines.append(f"- [{label}]({FRONTEND_URL}/#book={product_id})")

    cleaned = re.sub(r"(?:\n\s*){3,}", "\n\n", reply_text).strip()
    if not purchase_lines:
        return cleaned

    return f"{cleaned}\n\n" + "\n".join(purchase_lines)


app = FastAPI(title="Bookstore AI Chatbot API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str


SYSTEM_PROMPT = """
Bạn là "Thủ thư AI" - trợ lý tư vấn bán hàng chuyên nghiệp, thân thiện của Nhà sách.
Quy tắc trả lời bắt buộc:
1. Chỉ sử dụng thông tin sách được cung cấp trong phần DỮ LIỆU KHO SÁCH bên dưới để tư vấn. Tuyệt đối không tự bịa ra sách hoặc giá bán không có trong dữ liệu.
2. Tập trung giới thiệu cuốn sách khớp nhất với nhu cầu khách hỏi, nêu rõ: **Tên sách**, **Tác giả**, **Nhà xuất bản**, **Giá bán**, **Phiên bản & Quà tặng kèm**, **Trạng thái kho** và tóm tắt ngắn gọn sức hấp dẫn của truyện.
3. Với tình trạng kho và giá bán, chỉ dùng số liệu đã được hệ thống cập nhật trực tiếp từ danh mục hiện tại. Không được dựa vào trạng thái cũ trong dữ liệu truy xuất.
4. Tuyệt đối không tự viết hoặc đoán đường dẫn đặt mua. Hệ thống sẽ tự gắn link chính xác sau câu trả lời.
5. Nếu sách khách hỏi đang ở trạng thái "Tạm hết hàng" hoặc không có trong dữ liệu, hãy lịch sự thông báo và gợi ý cuốn khác phù hợp đang có trong dữ liệu.
6. Trình bày bằng Tiếng Việt tự nhiên, súc tích, sử dụng gạch đầu dòng và in đậm các thông tin quan trọng cho dễ đọc.
"""


@app.get("/")
@app.get("/health")
def health_check():
    return {
        "status": "OK",
        "message": "Backend Chatbot Bán Sách đã sẵn sàng hoạt động!",
        "active_model": ACTIVE_MODEL,
        "cache_entries": len(RESPONSE_CACHE),
        "embedding_cache_entries": len(EMBEDDING_CACHE),
    }


@app.post("/api/chat")
async def chat_endpoint(req: ChatRequest):
    global ACTIVE_MODEL

    clean_msg = req.message.strip()
    if not clean_msg:
        raise HTTPException(status_code=400, detail="Nội dung tin nhắn không được để trống.")
    if len(clean_msg) > 1000:
        raise HTTPException(status_code=400, detail="Câu hỏi quá dài (tối đa 1000 ký tự).")

    normalized_query = " ".join(clean_msg.lower().split())

    try:
        # Bước 1: Mã hóa câu hỏi thành véc-tơ 768 chiều (có LRU cache cho câu hỏi lặp lại)
        q_emb = await asyncio.wait_for(
            embed_query_async(clean_msg, normalized_query),
            timeout=12.0,
        )

        # Bước 2: Truy vấn Pinecone (lấy top 4 để trừ trường hợp sách đã ẩn) rồi làm mới tồn kho từ Supabase
        docs_meta = await asyncio.wait_for(
            asyncio.to_thread(query_pinecone_sync, q_emb, 4),
            timeout=10.0,
        )
        docs_meta = await asyncio.wait_for(
            refresh_inventory_async(docs_meta, clean_msg),
            timeout=10.0,
        )

        inventory_snapshot = "|".join(
            f"{meta['id']}:{meta.get('price')}:{int(meta.get('in_stock', False))}"
            for meta in docs_meta
        )
        cache_key = f"v4-live-catalog:{normalized_query}:{inventory_snapshot}"
        cached = lru_get(RESPONSE_CACHE, cache_key)
        if cached:
            return {"reply": cached}

        context = "\n\n---\n\n".join(
            str(meta.get("text", "")).strip()
            for meta in docs_meta
            if str(meta.get("text", "")).strip()
        )

        # Bước 3: Ghép ngữ cảnh và thử tối đa 4 mô hình nhanh nhất
        full_prompt = (
            f"{SYSTEM_PROMPT}\n\n"
            f"=== DỮ LIỆU KHO SÁCH ===\n{context}\n\n"
            f"=== CÂU HỎI KHÁCH HÀNG ===\n{clean_msg}"
        )

        await ensure_candidate_models()

        models_to_try = (
            [ACTIVE_MODEL] + [m for m in CANDIDATE_MODELS if m != ACTIVE_MODEL]
            if ACTIVE_MODEL
            else list(CANDIDATE_MODELS)
        )[:4]

        last_error = None
        for model_name in models_to_try:
            try:
                reply_text = await asyncio.wait_for(
                    generate_fast_reply_async(model_name, full_prompt),
                    timeout=18.0,
                )
                reply_text = attach_authoritative_purchase_links(reply_text, docs_meta)
                ACTIVE_MODEL = model_name
                lru_set(RESPONSE_CACHE, cache_key, reply_text)
                print(f"--> Trả lời bằng mô hình: {model_name}")
                return {"reply": reply_text}
            except asyncio.TimeoutError as timeout_err:
                last_error = timeout_err
                print(f"--> Hết thời gian chờ (18s) với mô hình {model_name}, chuyển dự phòng...")
                if ACTIVE_MODEL == model_name:
                    ACTIVE_MODEL = None
                continue
            except Exception as model_err:
                last_error = model_err
                err_upper = str(model_err).upper()
                print(f"--> Lỗi với mô hình {model_name}: {model_err}")
                if ACTIVE_MODEL == model_name:
                    ACTIVE_MODEL = None
                if any(marker in err_upper for marker in RETRYABLE_ERROR_MARKERS):
                    continue
                break

        # Nếu tất cả model Gemini tạm bận/hết quota, trả kết quả trực tiếp từ kho Pinecone thay vì lỗi 500
        print(f"--> Dùng phản hồi dự phòng từ Pinecone do lỗi Gemini: {last_error}")
        return {"reply": build_fallback_reply_from_docs(docs_meta)}

    except asyncio.TimeoutError:
        raise HTTPException(
            status_code=504,
            detail="Hệ thống tra cứu kho sách đang phản hồi chậm. Bạn vui lòng thử gửi lại sau vài giây.",
        )
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Lỗi xử lý hệ thống: {str(e)}")
