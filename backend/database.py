import os
import logging
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "atsboost_db")

client = AsyncIOMotorClient(MONGO_URI)

db = client[DB_NAME]


def connect_db():
    """
    Initialize database connection.
    """
    logger.info(f"Connecting to MongoDB at {MONGO_URI}")


def close_db():
    """
    Close database connection.
    """
    client.close()
    logger.info("MongoDB connection closed")


def get_db():
    """
    Return database instance.
    """
    return db


async def check_db_connection():
    """
    Ping MongoDB to confirm it is running.
    """
    try:
        await client.admin.command("ping")
        logger.info("MongoDB connection successful")
        return True
    except Exception as e:
        logger.error(f"MongoDB connection failed: {str(e)}")
        return False