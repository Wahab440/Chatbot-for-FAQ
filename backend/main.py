from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import logging
import os
from nlp.matcher import FAQMatcher

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="FAQ Chatbot API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load FAQ Matcher
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FAQS_PATH = os.path.join(BASE_DIR, "data", "faqs.json")
matcher = FAQMatcher(FAQS_PATH)

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    reply: str
    score: float

@app.get("/")
async def root():
    return {"message": "FAQ Chatbot API is running"}

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    logger.info(f"Received message: {request.message}")
    
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    match, score = matcher.get_best_match(request.message)
    
    if match:
        return ChatResponse(reply=match['answer'], score=score)
    else:
        return ChatResponse(
            reply="Sorry, I don't understand your question yet.", 
            score=score
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
