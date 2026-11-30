
import os
from pymongo import MongoClient

MONGODB_URI = os.getenv("MONGODB_URI")

if not MONGODB_URI:
    raise ValueError("MONGODB_URI environment variable is missing")

client = MongoClient(MONGODB_URI)

db = client["ai_interview_db"]

users_collection = db["users"]
interviews_collection = db["interviews"]
