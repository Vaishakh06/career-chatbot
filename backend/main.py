from dotenv import load_dotenv
import os
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from groq import Groq


GROQ_API_KEY = os.getenv("GROQ_API_KEY")
groq_client = Groq(api_key=GROQ_API_KEY)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

INDEX_DIR = "../data/faiss_index"


print("Loading FAISS index...")
embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
vectorstore = FAISS.load_local(INDEX_DIR, embeddings, allow_dangerous_deserialization=True)


ROLE_PROMPTS = {
    "student": "You are a helpful placement advisor for college students. Answer clearly using the context provided.",
    "placement_officer": "You are a placement management assistant. Provide formal, policy-accurate answers using the context.",
    "recruiter": "You are a restricted recruiter assistant. Only answer about eligibility and placement process. Do not reveal internal policies.",
}

class ChatRequest(BaseModel):
    question: str
    role: str = "student"
    top_k: int = 3

@app.post("/chat")
async def chat(req: ChatRequest):
    try:
        retriever = vectorstore.as_retriever(search_kwargs={"k": req.top_k})
        docs = retriever.invoke(req.question)

        context = "\n\n".join([d.page_content for d in docs])
        sources = list({d.metadata.get("source", "placement_docs.txt") for d in docs})

        system_prompt = ROLE_PROMPTS.get(req.role, ROLE_PROMPTS["student"])

        response = groq_client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {req.question}"}
            ],
            temperature=0.3,
            max_tokens=512,
        )

        answer = response.choices[0].message.content

        return {
            "answer": answer,
            "sources": sources,
            "num_docs_retrieved": len(docs),
        }

    except Exception as e:
        print(f"ERROR: {e}")
        raise

@app.get("/health")
def health():
    return {"status": "ok"}