from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from .database import Base
from pydantic import BaseModel
from typing import List, Optional
import datetime

# --- SQLAlchemy Models (Database) ---

class MenuItem(Base):
    __tablename__ = "menu_items"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    category = Column(String, index=True)
    price = Column(Float)
    image = Column(String)
    desc = Column(String)

class Order(Base):
    __tablename__ = "orders"
    
    id = Column(Integer, primary_key=True, index=True)
    status = Column(Integer, default=1) # 1: Placed, 2: Preparing, 3: Ready, 4: Delivered
    time = Column(DateTime, default=datetime.datetime.utcnow)
    total = Column(Float, default=0.0)
    
    items = relationship("OrderItem", back_populates="order")

class OrderItem(Base):
    __tablename__ = "order_items"
    
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    menu_item_id = Column(Integer, ForeignKey("menu_items.id"))
    qty = Column(Integer)
    price_at_time = Column(Float)
    
    order = relationship("Order", back_populates="items")

class Feedback(Base):
    __tablename__ = "feedback"
    
    id = Column(Integer, primary_key=True, index=True)
    rating = Column(Integer)
    name = Column(String, nullable=True)
    comment = Column(String)

# --- Pydantic Schemas (API validation) ---

class MenuItemBase(BaseModel):
    name: str
    category: str
    price: float
    image: str
    desc: str

class MenuItemSchema(MenuItemBase):
    id: int
    class Config:
        from_attributes = True

class OrderItemCreate(BaseModel):
    menu_item_id: int
    qty: int

class OrderCreate(BaseModel):
    items: List[OrderItemCreate]

class OrderItemSchema(BaseModel):
    id: int
    menu_item_id: int
    qty: int
    price_at_time: float
    class Config:
        from_attributes = True

class OrderSchema(BaseModel):
    id: int
    status: int
    time: datetime.datetime
    total: float
    items: List[OrderItemSchema]
    class Config:
        from_attributes = True

class FeedbackCreate(BaseModel):
    rating: int
    name: Optional[str] = None
    comment: str

class FeedbackSchema(FeedbackCreate):
    id: int
    class Config:
        from_attributes = True
