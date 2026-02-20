from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    company_name: Optional[str] = None
    full_name: str
    role: str = "employee"
    language: str = "en"
    skills: List[str] = []
    points: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    company_name: Optional[str] = None
    role: str = "employee"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class OnboardingData(BaseModel):
    language: str
    skills: List[str]

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class Ticket(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    status: str = "open"
    priority: str = "medium"
    difficulty_score: float = 1.0
    assigned_to: Optional[str] = None
    created_by: str
    comments: List[Dict[str, Any]] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    closed_at: Optional[datetime] = None
    duration_minutes: Optional[int] = None
    points_awarded: Optional[int] = None

class TicketCreate(BaseModel):
    title: str
    description: str
    priority: str = "medium"

class TicketUpdate(BaseModel):
    status: Optional[str] = None
    assigned_to: Optional[str] = None
    priority: Optional[str] = None

class CommentCreate(BaseModel):
    text: str

class RewardItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    points_required: int
    category: str
    image_url: str
    available: bool = True

class RewardTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    reward_id: str
    points_spent: int
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RewardRedeem(BaseModel):
    reward_id: str

class AuditLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ticket_id: str
    user_id: str
    action: str
    details: Dict[str, Any]
    ai_score: Optional[float] = None
    manual_override: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return User(**user)
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    password_doc = await db.passwords.find_one({"email": user_data.email}, {"_id": 0})
    if password_doc:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = pwd_context.hash(user_data.password)
    
    user = User(
        email=user_data.email,
        full_name=user_data.full_name,
        company_name=user_data.company_name,
        role=user_data.role
    )
    
    user_dict = user.model_dump()
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    await db.users.insert_one(user_dict)
    
    await db.passwords.insert_one({
        "email": user_data.email,
        "hashed_password": hashed_password
    })
    
    access_token = create_access_token(data={"sub": user.id})
    return Token(access_token=access_token, token_type="bearer", user=user)

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    password_doc = await db.passwords.find_one({"email": credentials.email}, {"_id": 0})
    if not password_doc or not pwd_context.verify(credentials.password, password_doc["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    user_obj = User(**user)
    access_token = create_access_token(data={"sub": user_obj.id})
    return Token(access_token=access_token, token_type="bearer", user=user_obj)

@api_router.post("/auth/onboarding")
async def complete_onboarding(data: OnboardingData, current_user: User = Depends(get_current_user)):
    await db.users.update_one(
        {"id": current_user.id},
        {"$set": {"language": data.language, "skills": data.skills}}
    )
    return {"message": "Onboarding completed"}

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@api_router.post("/tickets", response_model=Ticket)
async def create_ticket(ticket_data: TicketCreate, current_user: User = Depends(get_current_user)):
    ticket = Ticket(
        title=ticket_data.title,
        description=ticket_data.description,
        priority=ticket_data.priority,
        created_by=current_user.id
    )
    
    # TODO: AI Integration - Calculate complexity score
    # from ai_service import calculate_ticket_complexity
    # ticket.difficulty_score = await calculate_ticket_complexity(ticket.title, ticket.description)
    
    ticket_dict = ticket.model_dump()
    ticket_dict['created_at'] = ticket_dict['created_at'].isoformat()
    ticket_dict['updated_at'] = ticket_dict['updated_at'].isoformat()
    await db.tickets.insert_one(ticket_dict)
    
    return ticket

@api_router.get("/tickets", response_model=List[Ticket])
async def get_tickets(status: Optional[str] = None, current_user: User = Depends(get_current_user)):
    query = {}
    if status:
        query["status"] = status
    
    if current_user.role == "employee":
        query["$or"] = [
            {"assigned_to": current_user.id},
            {"assigned_to": None},
            {"created_by": current_user.id}
        ]
    
    tickets = await db.tickets.find(query, {"_id": 0}).to_list(1000)
    for ticket in tickets:
        if isinstance(ticket.get('created_at'), str):
            ticket['created_at'] = datetime.fromisoformat(ticket['created_at'])
        if isinstance(ticket.get('updated_at'), str):
            ticket['updated_at'] = datetime.fromisoformat(ticket['updated_at'])
        if ticket.get('closed_at') and isinstance(ticket['closed_at'], str):
            ticket['closed_at'] = datetime.fromisoformat(ticket['closed_at'])
    
    return tickets

@api_router.get("/tickets/{ticket_id}", response_model=Ticket)
async def get_ticket(ticket_id: str, current_user: User = Depends(get_current_user)):
    ticket = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    if isinstance(ticket.get('created_at'), str):
        ticket['created_at'] = datetime.fromisoformat(ticket['created_at'])
    if isinstance(ticket.get('updated_at'), str):
        ticket['updated_at'] = datetime.fromisoformat(ticket['updated_at'])
    if ticket.get('closed_at') and isinstance(ticket['closed_at'], str):
        ticket['closed_at'] = datetime.fromisoformat(ticket['closed_at'])
    
    return Ticket(**ticket)

@api_router.patch("/tickets/{ticket_id}", response_model=Ticket)
async def update_ticket(ticket_id: str, update_data: TicketUpdate, current_user: User = Depends(get_current_user)):
    ticket = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    update_fields = {k: v for k, v in update_data.model_dump(exclude_unset=True).items() if v is not None}
    update_fields["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    if update_data.status == "closed" and ticket["status"] != "closed":
        created_at = datetime.fromisoformat(ticket['created_at']) if isinstance(ticket['created_at'], str) else ticket['created_at']
        duration = (datetime.now(timezone.utc) - created_at).total_seconds() / 60
        update_fields["closed_at"] = datetime.now(timezone.utc).isoformat()
        update_fields["duration_minutes"] = int(duration)
        
        # TODO: AI Integration - Calculate points based on difficulty and duration
        # from ai_service import calculate_ticket_points
        # points = await calculate_ticket_points(ticket['difficulty_score'], duration)
        points = int(ticket.get('difficulty_score', 1.0) * 10)
        update_fields["points_awarded"] = points
        
        if ticket.get('assigned_to'):
            await db.users.update_one(
                {"id": ticket['assigned_to']},
                {"$inc": {"points": points}}
            )
        
        audit_log = AuditLog(
            ticket_id=ticket_id,
            user_id=ticket.get('assigned_to', current_user.id),
            action="ticket_closed",
            details={"duration_minutes": int(duration), "points": points},
            ai_score=ticket.get('difficulty_score', 1.0)
        )
        audit_dict = audit_log.model_dump()
        audit_dict['created_at'] = audit_dict['created_at'].isoformat()
        await db.audit_logs.insert_one(audit_dict)
    
    await db.tickets.update_one({"id": ticket_id}, {"$set": update_fields})
    
    updated_ticket = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if isinstance(updated_ticket.get('created_at'), str):
        updated_ticket['created_at'] = datetime.fromisoformat(updated_ticket['created_at'])
    if isinstance(updated_ticket.get('updated_at'), str):
        updated_ticket['updated_at'] = datetime.fromisoformat(updated_ticket['updated_at'])
    if updated_ticket.get('closed_at') and isinstance(updated_ticket['closed_at'], str):
        updated_ticket['closed_at'] = datetime.fromisoformat(updated_ticket['closed_at'])
    
    return Ticket(**updated_ticket)

@api_router.post("/tickets/{ticket_id}/comments")
async def add_comment(ticket_id: str, comment_data: CommentCreate, current_user: User = Depends(get_current_user)):
    ticket = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    comment = {
        "id": str(uuid.uuid4()),
        "user_id": current_user.id,
        "user_name": current_user.full_name,
        "text": comment_data.text,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.tickets.update_one(
        {"id": ticket_id},
        {"$push": {"comments": comment}}
    )
    
    return comment

@api_router.get("/rewards/catalog", response_model=List[RewardItem])
async def get_reward_catalog(current_user: User = Depends(get_current_user)):
    rewards = await db.reward_catalog.find({"available": True}, {"_id": 0}).to_list(1000)
    return rewards

@api_router.post("/rewards/redeem")
async def redeem_reward(redeem_data: RewardRedeem, current_user: User = Depends(get_current_user)):
    reward = await db.reward_catalog.find_one({"id": redeem_data.reward_id}, {"_id": 0})
    if not reward:
        raise HTTPException(status_code=404, detail="Reward not found")
    
    user = await db.users.find_one({"id": current_user.id}, {"_id": 0})
    if user['points'] < reward['points_required']:
        raise HTTPException(status_code=400, detail="Insufficient points")
    
    await db.users.update_one(
        {"id": current_user.id},
        {"$inc": {"points": -reward['points_required']}}
    )
    
    transaction = RewardTransaction(
        user_id=current_user.id,
        reward_id=redeem_data.reward_id,
        points_spent=reward['points_required']
    )
    trans_dict = transaction.model_dump()
    trans_dict['created_at'] = trans_dict['created_at'].isoformat()
    await db.reward_transactions.insert_one(trans_dict)
    
    return {"message": "Reward redeemed successfully", "remaining_points": user['points'] - reward['points_required']}

@api_router.get("/rewards/history", response_model=List[RewardTransaction])
async def get_reward_history(current_user: User = Depends(get_current_user)):
    transactions = await db.reward_transactions.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    for trans in transactions:
        if isinstance(trans.get('created_at'), str):
            trans['created_at'] = datetime.fromisoformat(trans['created_at'])
    return transactions

@api_router.get("/performance/stats")
async def get_performance_stats(current_user: User = Depends(get_current_user)):
    tickets_closed = await db.tickets.count_documents({"assigned_to": current_user.id, "status": "closed"})
    tickets_open = await db.tickets.count_documents({"assigned_to": current_user.id, "status": "open"})
    
    pipeline = [
        {"$match": {"assigned_to": current_user.id, "status": "closed"}},
        {"$group": {
            "_id": None,
            "avg_duration": {"$avg": "$duration_minutes"},
            "total_points": {"$sum": "$points_awarded"}
        }}
    ]
    result = await db.tickets.aggregate(pipeline).to_list(1)
    
    stats = {
        "tickets_closed": tickets_closed,
        "tickets_open": tickets_open,
        "avg_duration_minutes": result[0]['avg_duration'] if result else 0,
        "total_points_earned": result[0]['total_points'] if result else 0,
        "current_points": current_user.points
    }
    
    return stats

@api_router.get("/admin/users", response_model=List[User])
async def get_all_users(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    users = await db.users.find({}, {"_id": 0}).to_list(1000)
    for user in users:
        if isinstance(user.get('created_at'), str):
            user['created_at'] = datetime.fromisoformat(user['created_at'])
    return users

@api_router.get("/admin/dashboard/stats")
async def get_admin_stats(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    total_users = await db.users.count_documents({})
    total_tickets = await db.tickets.count_documents({})
    open_tickets = await db.tickets.count_documents({"status": "open"})
    closed_tickets = await db.tickets.count_documents({"status": "closed"})
    
    return {
        "total_users": total_users,
        "total_tickets": total_tickets,
        "open_tickets": open_tickets,
        "closed_tickets": closed_tickets
    }

@api_router.get("/admin/audit-logs", response_model=List[AuditLog])
async def get_audit_logs(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    logs = await db.audit_logs.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for log in logs:
        if isinstance(log.get('created_at'), str):
            log['created_at'] = datetime.fromisoformat(log['created_at'])
    return logs

@api_router.post("/admin/users/{user_id}/role")
async def update_user_role(user_id: str, role: str, current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    await db.users.update_one({"id": user_id}, {"$set": {"role": role}})
    return {"message": "Role updated successfully"}

@api_router.post("/ai/search")
async def ai_search(query: str, current_user: User = Depends(get_current_user)):
    # TODO: AI Integration - Natural language search using vector embeddings
    # from ai_service import vector_search
    # results = await vector_search(query)
    # For now, return simple text search
    
    tickets = await db.tickets.find(
        {"$or": [
            {"title": {"$regex": query, "$options": "i"}},
            {"description": {"$regex": query, "$options": "i"}}
        ]},
        {"_id": 0}
    ).to_list(10)
    
    return {"query": query, "results": tickets}

@api_router.post("/ai/suggest")
async def ai_suggest(ticket_id: str, current_user: User = Depends(get_current_user)):
    # TODO: AI Integration - RAG-based suggestions for similar tickets
    # from ai_service import get_similar_tickets
    # similar = await get_similar_tickets(ticket_id)
    
    ticket = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    return {"message": "AI suggestion placeholder", "suggestions": []}

@api_router.post("/ai/translate")
async def ai_translate(text: str, target_language: str, current_user: User = Depends(get_current_user)):
    # TODO: AI Integration - Translation API
    # from ai_service import translate_text
    # translated = await translate_text(text, target_language)
    
    return {"original": text, "translated": f"[{target_language}] {text}", "target_language": target_language}

@api_router.post("/ai/generate-report")
async def generate_report(report_type: str, timeframe: str, current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # TODO: AI Integration - LLM-based report generation
    # from ai_service import generate_ai_report
    # report = await generate_ai_report(report_type, timeframe)
    
    return {
        "report_type": report_type,
        "timeframe": timeframe,
        "content": "AI-generated report placeholder",
        "generated_at": datetime.now(timezone.utc).isoformat()
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

@app.on_event("startup")
async def startup_seed_data():
    reward_count = await db.reward_catalog.count_documents({})
    if reward_count == 0:
        rewards = [
            {
                "id": str(uuid.uuid4()),
                "name": "Premium Wireless Headphones",
                "description": "High-quality noise-cancelling headphones",
                "points_required": 500,
                "category": "Gadgets",
                "image_url": "https://images.unsplash.com/photo-1585183575469-343460119976?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzl8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBnYWRnZXQlMjB0ZWNoJTIwcmV3YXJkJTIwYmxhY2slMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc3MTU1NDczMXww&ixlib=rb-4.1.0&q=85",
                "available": True
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Smart Watch",
                "description": "Fitness tracking smartwatch",
                "points_required": 800,
                "category": "Gadgets",
                "image_url": "https://images.unsplash.com/photo-1524289286702-f07229da36f5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzl8MHwxfHNlYXJjaHwzfHxtb2Rlcm4lMjBnYWRnZXQlMjB0ZWNoJTIwcmV3YXJkJTIwYmxhY2slMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc3MTU1NDczMXww&ixlib=rb-4.1.0&q=85",
                "available": True
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Gift Card $50",
                "description": "Amazon gift card",
                "points_required": 250,
                "category": "Gift Cards",
                "image_url": "https://images.pexels.com/photos/3981749/pexels-photo-3981749.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
                "available": True
            }
        ]
        await db.reward_catalog.insert_many(rewards)