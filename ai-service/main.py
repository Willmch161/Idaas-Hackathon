from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import base64, numpy as np, cv2
import face_recognition
import mediapipe as mp

app = FastAPI()

class RegisterRequest(BaseModel):
    face_image: str  # base64 string dari foto wajah

class VerifyRequest(BaseModel):
    stored_embedding: list  # embedding dari database
    face_image: str  # foto wajah live

def decode_image(b64: str):
    data = b64.split(',')[1] if ',' in b64 else b64
    arr = np.frombuffer(base64.b64decode(data), np.uint8)
    return cv2.imdecode(arr, cv2.IMREAD_COLOR)

@app.post("/register")
async def register_face(req: RegisterRequest):
    """Extract face embedding dari foto wajah untuk disimpan ke DB"""
    img = decode_image(req.face_image)
    img_rgb = img[:, :, ::-1]  # Convert BGR ke RGB
    locations = face_recognition.face_locations(img_rgb)
    if not locations:
        raise HTTPException(400, "Wajah tidak terdeteksi")
    encodings = face_recognition.face_encodings(img_rgb, locations)
    return {"embedding": encodings[0].tolist()}

@app.post("/verify")
async def verify_face(req: VerifyRequest):
    """Bandingkan wajah live dengan embedding tersimpan"""
    img = decode_image(req.face_image)
    img_rgb = img[:, :, ::-1]
    locations = face_recognition.face_locations(img_rgb)
    if not locations:
        raise HTTPException(400, "Wajah tidak terdeteksi")
    live_enc = face_recognition.face_encodings(img_rgb, locations)[0]
    stored = np.array(req.stored_embedding)
    distance = np.linalg.norm(stored - live_enc)
    match = bool(distance < 0.6)  # < 0.6 = orang yang sama
    confidence = round(float(max(0, 1 - distance)), 4)
    return {"match": match, "confidence": confidence}
