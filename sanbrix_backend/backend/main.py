from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal, User
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Allows your React app (port 3000) to talk to Python (port 8000)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

def get_db():
    db = SessionLocal()
    try: yield db
    finally: db.close()

@app.post("/login")
def login(details: dict, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == details['username']).first()
    if not user or user.password != details['password']: # Use hashing in production!
        raise HTTPException(status_code=401, detail="Invalid login")

    # This returns the role to React so it knows which page to show
    return {"username": user.username, "role": user.role}
from motor.motor_asyncio import AsyncIOMotorClient

client = AsyncIOMotorClient("mongodb://localhost:27017")
mongo_db = client.construction_erp

@app.post("/submit-log")
async def create_log(log: dict):
    # MongoDB doesn't care about structure, perfect for construction notes
    new_log = await mongo_db.logs.insert_one(log)
    return {"id": str(new_log.inserted_id)}