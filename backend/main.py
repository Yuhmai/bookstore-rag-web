import os
import traceback
import json
import asyncio
import threading
import time
from collections import OrderedDict
from typing import AsyncIterator
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from google import genai
from google.genai import types
from pinecone import Pinecone

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))
index = pc.Index("bookstore-index")

def get_candidate_models() -> list[str]:
    """Tự động lấy danh sách các mô hình Gemini hỗ trợ sinh văn bản trên gói Free."""
    candidates = []
    excluded = ("image", "tts", "audio", "live", "embedding", "computer", "robotics", "omni", "deep-research")
    try:
        for m in client.models.list():
            actions = getattr(m, "supported_actions", None) or []
            name = getattr(m, "name", "")
            lower_name = name.lower()
            if "generateContent" in actions and "gemini" in lower_name:
                if not any(kw in lower_name for kw in excluded):
                    candidates.append(name)
    except Exception as e:
        print(f"[warning] Cannot load Gemini model list: {e}")

    flash_models = sorted(
        [n for n in candidates if "flash" in n.lower() and "lite" not in n.lower()],
        reverse=True
    )
    flash_lite = sorted(
        [n for n in candidates if "flash-lite" in n.lower()],
        reverse=True
    )
    others = [n for n in candidates if n not in flash_models and n not in flash_lite]
    ordered = ["models/gemini-flash-latest"] + flash_models + flash_lite + others
    return list(dict.fromkeys(ordered))

CANDIDATE_MODELS = get_candidate_models()
print(f"[startup] Preferred models: {CANDIDATE_MODELS[:5]}")

# Giới hạn bộ nhớ cache nhỏ để xử lý nhanh các câu hỏi lặp lại mà không giữ dữ liệu lâu.
RESPONSE_CACHE_MAX = 100
EMBEDDING_CACHE_MAX = 200
RESPONSE_CACHE_TTL_SECONDS = 300
response_cache: OrderedDict[str, tuple[str, float]] = OrderedDict()
embedding_cache: OrderedDict[str, list[float]] = OrderedDict()
cache_lock = threading.Lock()

def cache_key(message: str) -> str:
    return " ".join(message.strip().lower().split())

def get_cached_response(message: str) -> str | None:
    key = cache_key(message)
    with cache_lock:
        cached = response_cache.get(key)
        if cached is not None:
            value, created_at = cached
            if time.monotonic() - created_at > RESPONSE_CACHE_TTL_SECONDS:
                response_cache.pop(key, None)
                return None
            response_cache.move_to_end(key)
            return value
        return None

def put_cached_response(message: str, reply: str) -> None:
    key = cache_key(message)
    with cache_lock:
        response_cache[key] = (reply, time.monotonic())
        response_cache.move_to_end(key)
        while len(response_cache) > RESPONSE_CACHE_MAX:
            response_cache.popitem(last=False)

def get_cached_embedding(message: str) -> list[float] | None:
    key = cache_key(message)
    with cache_lock:
        value = embedding_cache.get(key)
        if value is not None:
            embedding_cache.move_to_end(key)
        return value

def put_cached_embedding(message: str, embedding: list[float]) -> None:
    key = cache_key(message)
    with cache_lock:
        embedding_cache[key] = embedding
        embedding_cache.move_to_end(key)
        while len(embedding_cache) > EMBEDDING_CACHE_MAX:
            embedding_cache.popitem(last=False)

app = FastAPI(title="Bookstore AI Chatbot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

SYSTEM_PROMPT = """
Bạn là "Thủ thư AI" - trợ lý tư vấn bán hàng chuyên nghiệp, thân thiện của Nhà sách.
Quy tắc trả lời bắt buộc:
1. Chỉ sử dụng thông tin sách được cung cấp trong phần DỮ LIỆU KHO SÁCH bên dưới để tư vấn. Tuyệt đối không tự bịa ra sách hoặc giá bán không có trong dữ liệu.
2. Khi giới thiệu sách, hãy nêu rõ: Tên sách, Tác giả, Nhà xuất bản, Giá bán, Phiên bản & Quà tặng kèm, Trạng thái kho và tóm tắt ngắn gọn sức hấp dẫn của truyện.
3. Luôn đính kèm đường link đặt mua dạng Markdown: [Đặt mua tại đây](link_san_pham).
4. Nếu sách khách hỏi đang ở trạng thái "Tạm hết hàng" hoặc không có trong dữ liệu, hãy lịch sự thông báo và gợi ý cuốn khác phù hợp.
5. Trình bày bằng Tiếng Việt tự nhiên, sử dụng gạch đầu dòng và in đậm các thông tin quan trọng cho dễ đọc.
"""

@app.get("/")
def health_check():
    return {"status": "OK", "message": "Backend Chatbot Bán Sách đã sẵn sàng hoạt động!"}

def build_context(message: str) -> str:
    q_emb = get_cached_embedding(message)
    if q_emb is None:
        emb_res = client.models.embed_content(
            model="gemini-embedding-001",
            contents=message,
            config=types.EmbedContentConfig(output_dimensionality=768)
        )
        q_emb = emb_res.embeddings[0].values
        put_cached_embedding(message, q_emb)

    search_res = index.query(vector=q_emb, top_k=3, include_metadata=True)
    matches = getattr(search_res, "matches", None) or search_res.get("matches", [])
    retrieved_docs = []
    for match in matches:
        meta = getattr(match, "metadata", None) or match.get("metadata", {})
        if "text" in meta:
            retrieved_docs.append(meta["text"])
    return "\n\n---\n\n".join(retrieved_docs)

def build_prompt(message: str, context: str) -> str:
    return (
        f"{SYSTEM_PROMPT}\n\n"
        f"=== DỮ LIỆU KHO SÁCH ===\n{context}\n\n"
        f"=== CÂU HỎI KHÁCH HÀNG ===\n{message}"
    )

@app.post("/api/chat")
async def chat_endpoint(req: ChatRequest):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Nội dung tin nhắn không được để trống.")

    try:
        cached_reply = get_cached_response(req.message)
        if cached_reply is not None:
            return {"reply": cached_reply}

        context = build_context(req.message)
        full_prompt = build_prompt(req.message, context)

        last_error = None
        for model_name in CANDIDATE_MODELS:
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=full_prompt,
                    config=types.GenerateContentConfig(max_output_tokens=700)
                )
                reply_text = response.text
                if not reply_text:
                    raise RuntimeError(f"Mô hình {model_name} không trả về nội dung.")
                print(f"[chat] Responded with model: {model_name}")
                put_cached_response(req.message, reply_text)
                return {"reply": reply_text}
            except Exception as model_err:
                last_error = model_err
                err_str = str(model_err)
                if any(code in err_str for code in ("404", "NOT_FOUND", "429", "RESOURCE_EXHAUSTED", "503", "UNAVAILABLE")):
                    continue
                raise model_err

        if last_error:
            raise last_error
        raise RuntimeError("Không tìm thấy mô hình Gemini khả dụng.")


    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Lỗi xử lý hệ thống: {str(e)}")

@app.post("/api/chat/stream")
async def chat_stream_endpoint(req: ChatRequest):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Nội dung tin nhắn không được để trống.")

    async def event_stream() -> AsyncIterator[str]:
        cached_reply = get_cached_response(req.message)
        if cached_reply is not None:
            yield f"data: {json.dumps({'text': cached_reply}, ensure_ascii=False)}\n\n"
            yield "data: [DONE]\n\n"
            return

        try:
            context = await asyncio.to_thread(build_context, req.message)
            full_prompt = build_prompt(req.message, context)
            last_error = None

            for model_name in CANDIDATE_MODELS:
                try:
                    chunks = []
                    response_stream = client.models.generate_content(
                        model=model_name,
                        contents=full_prompt,
                        config=types.GenerateContentConfig(max_output_tokens=700),
                        stream=True
                    )
                    for chunk in response_stream:
                        chunk_text = getattr(chunk, "text", None)
                        if chunk_text:
                            chunks.append(chunk_text)
                            yield f"data: {json.dumps({'text': chunk_text}, ensure_ascii=False)}\n\n"
                    reply_text = "".join(chunks)
                    if not reply_text:
                        raise RuntimeError(f"Mô hình {model_name} không trả về nội dung.")
                    put_cached_response(req.message, reply_text)
                    yield "data: [DONE]\n\n"
                    return
                except Exception as model_err:
                    last_error = model_err
                    err_str = str(model_err)
                    if any(code in err_str for code in ("404", "NOT_FOUND", "429", "RESOURCE_EXHAUSTED", "503", "UNAVAILABLE")):
                        continue
                    raise model_err

            if last_error:
                raise last_error
            raise RuntimeError("Không tìm thấy mô hình Gemini khả dụng.")
        except Exception as e:
            traceback.print_exc()
            yield f"data: {json.dumps({'error': str(e)}, ensure_ascii=False)}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    )