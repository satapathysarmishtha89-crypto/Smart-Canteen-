from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from typing import List
import os
from dotenv import load_dotenv
import google.generativeai as genai
from pydantic import BaseModel

load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

from . import models
from .database import engine, get_db

# Create the database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart Canteen API")

# Setup CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event to populate some dummy menu data if empty
@app.on_event("startup")
def populate_initial_data():
    db = next(get_db())
    if db.query(models.MenuItem).count() == 0:
        initial_items = [
            models.MenuItem(name="Gourmet Double Burger", category="burger", price=8.99, image="images/burger.jpg", desc="Artisan bun, double beef patty, melting cheddar, and fresh lettuce."),
            models.MenuItem(name="Wood-Fired Margherita", category="pizza", price=12.50, image="images/pizza.jpg", desc="Classic wood-fired pizza with fresh mozzarella and basil leaves."),
            models.MenuItem(name="Icy Mint Lemonade", category="drink", price=4.00, image="images/drink.jpg", desc="Refreshing craft soda with fresh lemon slices and mint."),
            models.MenuItem(name="Classic Cheeseburger", category="burger", price=6.99, image="images/burger.jpg", desc="Single patty with American cheese, pickles and ketchup."),
            models.MenuItem(name="Pepperoni Passion", category="pizza", price=14.50, image="images/pizza.jpg", desc="Loaded with spicy pepperoni and extra cheese."),
            models.MenuItem(name="Caesar Salad", category="salad", price=7.50, image="images/drink.jpg", desc="Crisp romaine, parmesan, croutons and caesar dressing.")
        ]
        db.add_all(initial_items)
        db.commit()

# --- API Endpoints ---

@app.get("/api/menu", response_model=List[models.MenuItemSchema])
def get_menu(db: Session = Depends(get_db)):
    return db.query(models.MenuItem).all()

@app.post("/api/orders", response_model=models.OrderSchema)
def create_order(order: models.OrderCreate, db: Session = Depends(get_db)):
    # Calculate total and verify items
    total_price = 0.0
    db_order = models.Order(status=1, total=0.0)
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    
    for item in order.items:
        menu_item = db.query(models.MenuItem).filter(models.MenuItem.id == item.menu_item_id).first()
        if not menu_item:
            continue
        
        db_order_item = models.OrderItem(
            order_id=db_order.id,
            menu_item_id=menu_item.id,
            qty=item.qty,
            price_at_time=menu_item.price
        )
        db.add(db_order_item)
        total_price += (menu_item.price * item.qty)
        
    db_order.total = total_price + (total_price * 0.05) # Add 5% tax
    db.commit()
    db.refresh(db_order)
    return db_order

@app.get("/api/orders/{order_id}", response_model=models.OrderSchema)
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@app.post("/api/feedback", response_model=models.FeedbackSchema)
def submit_feedback(feedback: models.FeedbackCreate, db: Session = Depends(get_db)):
    db_feedback = models.Feedback(**feedback.model_dump())
    db.add(db_feedback)
    db.commit()
    db.refresh(db_feedback)
    return db_feedback

class ChatRequest(BaseModel):
    message: str

@app.post("/api/chat")
def chat_with_ai(request: ChatRequest):
    if not GEMINI_API_KEY:
        return {"response": "AI is currently sleeping. Please add your GEMINI_API_KEY to the .env file."}
    
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        system_prompt = "You are a helpful, friendly AI assistant for the Smart Canteen. You help customers with their food orders, recommend dishes, and provide a great experience. Keep your answers short, appetizing, and conversational. The menu includes items like Gourmet Double Burger, Wood-Fired Margherita Pizza, and Fresh Fruit Salad in INR currency."
        response = model.generate_content(f"{system_prompt}\n\nCustomer: {request.message}\nAssistant:")
        return {"response": response.text.strip()}
    except Exception as e:
        return {"response": f"Sorry, I had a little hiccup thinking about that! ({str(e)})"}

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "Smart Canteen API"}

# Mount frontend
import os
frontend_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'frontend')
app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")

