import asyncio
import os
import sys
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "project_manager_db")

async def list_users():
    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]
    users = await db["users"].find().to_list(100)
    with open("user_credentials.txt", "w") as f:
        f.write("--- User List ---\n")
        for u in users:
            f.write(f"Name: {u.get('full_name')}, Email: {u.get('email')}, Role: {u.get('role')}\n")
    client.close()

if __name__ == "__main__":
    asyncio.run(list_users())
