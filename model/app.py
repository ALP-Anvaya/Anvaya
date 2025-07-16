#python -m uvicorn model.app:app --reload
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
import numpy as np
import motor.motor_asyncio
from bson import ObjectId
import os
from dotenv import load_dotenv
from pathlib import Path

# ✅ Load environment variables from ../Finalbackend/.env
BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR.parent / "Finalbackend" / ".env"

if not ENV_PATH.exists():
    raise RuntimeError(f"❌ .env file not found at: {ENV_PATH}")

load_dotenv(dotenv_path=ENV_PATH)

MONGO_URI = os.getenv("MONGO_URI")
if not MONGO_URI:
    raise RuntimeError("❌ MONGO_URI not loaded from .env")

# ✅ Load ML model components (ensure model/model.py → model/emotion_model.py)
from model.model import model, scaler, label_encoder

# ✅ Initialize FastAPI app
app = FastAPI()

# ✅ Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 🔒 Consider limiting this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ MongoDB connection
client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI)
db = client.alp_db
emotion_collection = db.emotions
attempt_collection = db.attempts

# ✅ Constants
VALID_EMOTIONS = ['happy', 'sad', 'neutral', 'angry', 'surprised', 'disgusted', 'fearful']
VALID_DIFFICULTIES = ['easy', 'medium', 'hard']

# ✅ Pydantic Schemas
class LandmarkInput(BaseModel):
    landmarks: list[float]

class EmotionSaveRequest(BaseModel):
    emotion: str
    user_id: str | None = None
    question_id: str | None = None
    timestamp: str | None = None

class AttemptInput(BaseModel):
    user_id: str
    is_correct: bool
    response_time: float
    emotion: str
    difficulty: str

# ✅ Root Endpoint
@app.get("/")
async def root():
    return {"message": "🎯 Emotion Detection API is Live!"}

# ✅ Predict Emotion Endpoint
@app.post("/predict")
async def predict(data: LandmarkInput):
    try:
        coords = np.array(data.landmarks).reshape(1, -1)
        print(f"📥 Received landmarks shape: {coords.shape}")

        input_scaled = scaler.transform(coords)
        preds = model.predict(input_scaled)
        pred_class = np.argmax(preds, axis=1)
        emotion = label_encoder.inverse_transform(pred_class)[0]

        print(f"🧠 Predicted emotion: {emotion}")
        return {
            "emotion": emotion,
            "probabilities": preds.tolist()[0]
        }
    except Exception as e:
        print(f"❌ Prediction error: {str(e)}")
        return {"emotion": None, "error": str(e)}

# ✅ Save Detected Emotion
@app.post("/save-emotion")
async def save_emotion(data: EmotionSaveRequest):
    try:
        entry = data.dict()
        entry["timestamp"] = entry["timestamp"] or datetime.now().isoformat()
        result = await emotion_collection.insert_one(entry)
        print(f"✅ Emotion saved with id: {result.inserted_id}")
        return {"message": "Emotion saved successfully", "id": str(result.inserted_id)}
    except Exception as e:
        print(f"❌ Error saving emotion: {str(e)}")
        return {"error": str(e)}

# ✅ Submit Attempt
@app.post("/submit-attempt")
async def submit_attempt(data: AttemptInput):
    try:
        if data.emotion not in VALID_EMOTIONS:
            raise HTTPException(status_code=400, detail=f"Invalid emotion '{data.emotion}'")
        if data.difficulty not in VALID_DIFFICULTIES:
            raise HTTPException(status_code=400, detail=f"Invalid difficulty '{data.difficulty}'")

        try:
            user_obj_id = ObjectId(data.user_id)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid user_id format (must be a valid ObjectId)")

        entry = {
            "user_id": user_obj_id,
            "is_correct": data.is_correct,
            "response_time": data.response_time,
            "emotion": data.emotion,
            "difficulty": data.difficulty
        }

        result = await attempt_collection.insert_one(entry)
        print(f"✅ Attempt saved with id: {result.inserted_id}")
        return {"message": "Attempt saved", "id": str(result.inserted_id)}

    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"❌ Error saving attempt: {str(e)}")
        return {"error": str(e)}
