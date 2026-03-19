from fastapi import APIRouter, HTTPException, status
from models import UserCreate, UserLogin, Token
from database import get_db
from utils import get_password_hash, verify_password, create_access_token
import logging

router = APIRouter()

logger = logging.getLogger(__name__)


@router.post("/signup", response_model=Token)
async def signup(user: UserCreate):

    user.email = user.email.lower().strip()
    logger.info(f"Signup attempt for: {user.email}")

    db = get_db()
    users_collection = db.get_collection("users")

    email_lower = user.email.lower()
    existing_user = await users_collection.find_one({"email": email_lower})

    if existing_user:
        logger.warning(f"Signup failed - email already exists: {user.email}")

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered. Please login."
        )

    hashed_password = get_password_hash(user.password)

    user_dict = {
        "name": user.name,
        "email": email_lower,
        "hashed_password": hashed_password
    }

    await users_collection.insert_one(user_dict)

    logger.info(f"User created: {user.email}")

    access_token = create_access_token(data={"sub": user.email})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "name": user.name,
            "email": user.email
        }
    }


@router.post("/login", response_model=Token)
async def login(user: UserLogin):

    user.email = user.email.lower().strip()
    logger.info(f"Login attempt: {user.email}")

    db = get_db()
    users_collection = db.get_collection("users")

    email_lower = user.email.lower()
    db_user = await users_collection.find_one({"email": email_lower})

    if not db_user or not verify_password(user.password, db_user["hashed_password"]):

        logger.warning(f"Login failed: {user.email}")

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    logger.info(f"Login success: {user.email}")

    access_token = create_access_token(data={"sub": user.email})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "name": db_user["name"],
            "email": db_user["email"]
        }
    }