from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import NewsletterSubscriber, SiteSetting, SupportTicket
from ..schemas import NewsletterRequest, SupportTicketRequest

router = APIRouter(prefix="/api", tags=["support"])


@router.get("/site-config")
def get_public_site_config(db: Session = Depends(get_db)):
    rows = db.scalars(select(SiteSetting)).all()
    return {row.key: row.value for row in rows}


@router.post("/support/tickets", status_code=status.HTTP_201_CREATED)
def submit_support_ticket(payload: SupportTicketRequest, db: Session = Depends(get_db)):
    ticket = SupportTicket(
        name=payload.name.strip(),
        email=payload.email.strip().lower(),
        subject=payload.subject.strip(),
        order_number=payload.order_number.strip() if payload.order_number else None,
        message=payload.message.strip(),
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return {
        "ticket_id": ticket.id,
        "status": ticket.status,
        "message": "Your message has been received. Our support team responds within 24 business hours.",
    }


@router.post("/newsletter/subscribe", status_code=status.HTTP_201_CREATED)
def subscribe_newsletter(payload: NewsletterRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    existing = db.scalar(select(NewsletterSubscriber).where(NewsletterSubscriber.email == email))
    if existing is not None:
        return {"subscribed": True, "message": "You are already subscribed to CanvaVault updates."}
    db.add(NewsletterSubscriber(email=email))
    db.commit()
    return {"subscribed": True, "message": "Welcome! Check your inbox for template drops and subscriber discounts."}
