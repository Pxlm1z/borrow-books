from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, BeforeValidator
from typing import List, Optional, Annotated
from bson import ObjectId
from database import get_collection
import datetime
from auth_utils import get_password_hash, verify_password, create_access_token, decode_access_token

app = FastAPI(title="Library API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Models & Utilities ---

PyObjectId = Annotated[str, BeforeValidator(str)]

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str
    role: str = "USER"

class UserInDB(UserBase):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    role: str
    password_hash: str
    createdAt: datetime.datetime = Field(default_factory=datetime.datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class BookModel(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    title: str
    author: str
    description: Optional[str] = None
    status: str = "available"  # available, borrowed
    borrowedBy: Optional[str] = None
    borrowDate: Optional[datetime.datetime] = None

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class TransactionModel(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    bookId: str
    userId: str
    userName: str
    bookTitle: str
    bookAuthor: str
    status: str = "borrowed" # borrowed, returned
    borrowDate: datetime.datetime = Field(default_factory=datetime.datetime.utcnow)
    returnDate: Optional[datetime.datetime] = None

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

# --- Dependencies ---

async def get_current_user(authorization: Annotated[Optional[str], Header()] = None):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    token = authorization.split(" ")[1]
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token or expired")
    
    users_collection = get_collection("users")
    user = await users_collection.find_one({"username": payload.get("sub")})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user

# --- Auth Routes ---

@app.post("/api/auth/register")
async def register(user: UserCreate):
    users_collection = get_collection("users")
    existing_user = await users_collection.find_one({"username": user.username})
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    user_dict = {
        "username": user.username,
        "password_hash": get_password_hash(user.password),
        "role": user.role.upper(),
        "createdAt": datetime.datetime.utcnow()
    }
    await users_collection.insert_one(user_dict)
    return {"message": "User registered successfully"}

@app.post("/api/auth/login")
async def login(data: dict):
    username = data.get("username")
    password = data.get("password")
    
    users_collection = get_collection("users")
    user = await users_collection.find_one({"username": username})
    
    if not user or not verify_password(password, user["password_hash"]):
        raise HTTPException(status_code=400, detail="Invalid username or password")
    
    token = create_access_token(data={"sub": user["username"], "role": user["role"]})
    return {"token": token, "role": user["role"]}

@app.get("/api/auth/users")
async def get_users(current_user: Annotated[dict, Depends(get_current_user)]):
    if current_user["role"] != "ADMIN":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    users_collection = get_collection("users")
    users = []
    async for user in users_collection.find():
        users.append({
            "_id": str(user["_id"]),
            "username": user["username"],
            "role": user["role"],
            "createdAt": user.get("createdAt")
        })
    return users

# --- Book Routes ---

@app.get("/api/books", response_model=List[BookModel])
async def get_books():
    books_collection = get_collection("books")
    books = []
    async for book in books_collection.find():
        books.append(book)
    return books

@app.post("/api/books")
async def create_book(book: BookModel, current_user: Annotated[dict, Depends(get_current_user)]):
    if current_user["role"] != "ADMIN":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    books_collection = get_collection("books")
    book_dict = book.dict(by_alias=True, exclude_none=True)
    if "_id" in book_dict: del book_dict["_id"]
    
    await books_collection.insert_one(book_dict)
    return {"message": "Book added successfully"}

@app.put("/api/books/{book_id}")
async def update_book(book_id: str, book: dict, current_user: Annotated[dict, Depends(get_current_user)]):
    if current_user["role"] != "ADMIN":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    books_collection = get_collection("books")
    await books_collection.update_one({"_id": ObjectId(book_id)}, {"$set": book})
    return {"message": "Book updated successfully"}

@app.delete("/api/books/{book_id}")
async def delete_book(book_id: str, current_user: Annotated[dict, Depends(get_current_user)]):
    if current_user["role"] != "ADMIN":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    books_collection = get_collection("books")
    await books_collection.delete_one({"_id": ObjectId(book_id)})
    return {"message": "Book deleted successfully"}

# --- Transaction Routes ---

@app.post("/api/transactions/borrow")
async def borrow_book(data: dict, current_user: Annotated[dict, Depends(get_current_user)]):
    book_id = data.get("bookId")
    books_collection = get_collection("books")
    book = await books_collection.find_one({"_id": ObjectId(book_id)})
    
    if not book or book.get("status") != "available":
        raise HTTPException(status_code=400, detail="Book is not available")
    
    # Update book status
    await books_collection.update_one(
        {"_id": ObjectId(book_id)},
        {"$set": {"status": "borrowed", "borrowedBy": current_user["username"], "borrowDate": datetime.datetime.utcnow()}}
    )
    
    # Create transaction record
    transactions_collection = get_collection("transactions")
    transaction = {
        "bookId": str(book_id),
        "userId": str(current_user["_id"]),
        "userName": current_user["username"],
        "bookTitle": book["title"],
        "bookAuthor": book["author"],
        "status": "borrowed",
        "borrowDate": datetime.datetime.utcnow()
    }
    await transactions_collection.insert_one(transaction)
    
    return {"message": "Book borrowed successfully"}

@app.post("/api/transactions/return")
async def return_book(data: dict, current_user: Annotated[dict, Depends(get_current_user)]):
    transaction_id = data.get("transactionId")
    transactions_collection = get_collection("transactions")
    transaction = await transactions_collection.find_one({"_id": ObjectId(transaction_id)})
    
    if not transaction or transaction.get("status") != "borrowed":
        raise HTTPException(status_code=400, detail="Invalid transaction")
    
    # Update transaction
    await transactions_collection.update_one(
        {"_id": ObjectId(transaction_id)},
        {"$set": {"status": "returned", "returnDate": datetime.datetime.utcnow()}}
    )
    
    # Update book status
    await get_collection("books").update_one(
        {"_id": ObjectId(transaction["bookId"])},
        {"$set": {"status": "available", "borrowedBy": None, "borrowDate": None}}
    )
    
    return {"message": "Book returned successfully"}

@app.get("/api/transactions/history")
async def get_history(current_user: Annotated[dict, Depends(get_current_user)]):
    transactions_collection = get_collection("transactions")
    query = {} if current_user["role"] == "ADMIN" else {"userName": current_user["username"]}
    
    history = []
    async for t in transactions_collection.find(query).sort("borrowDate", -1):
        t["_id"] = str(t["_id"])
        history.append(t)
    return history

@app.get("/api/health")
async def health_check():
    return {"status": "ok"}

@app.get("/")
async def root():
    return {"message": "Welcome to the Library API"}
