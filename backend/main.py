from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
import models
from database import engine
from routers import events

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="ChapEvent API")

origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(events.router)

@app.get("/health")
def health_check():
    return {"status": "ok"}
