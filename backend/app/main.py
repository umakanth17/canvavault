from contextlib import asynccontextmanager
from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select

from .config import get_settings
from .database import Base, SessionLocal, engine
from .models import Product
from .routers import account, admin, auth, catalog, checkout, support
from .seed import seed_database


from contextlib import asynccontextmanager
from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, select, text

from .config import get_settings
from .database import Base, SessionLocal, engine
from .models import Product
from .routers import account, admin, auth, catalog, checkout, support
from .seed import seed_database


def _ensure_schema_columns() -> None:
    inspector = inspect(engine)
    if "products" not in inspector.get_table_names():
        return
    cols = {col["name"] for col in inspector.get_columns("products")}
    with engine.begin() as conn:
        if "whop_checkout_url" not in cols:
            conn.execute(text("ALTER TABLE products ADD COLUMN whop_checkout_url VARCHAR(500)"))
        if "whop_price_cents" not in cols:
            conn.execute(text("ALTER TABLE products ADD COLUMN whop_price_cents INTEGER"))


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    _ensure_schema_columns()
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


settings = get_settings()
app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(catalog.router)
app.include_router(checkout.router)
app.include_router(account.router)
app.include_router(admin.router)
app.include_router(support.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "canvavault-api"}


@app.get("/sitemap.xml")
def sitemap():
    db = SessionLocal()
    try:
        slugs = db.scalars(select(Product.slug).where(Product.is_published.is_(True))).all()
    finally:
        db.close()
    base = settings.frontend_url.rstrip("/")
    urls = [f"<url><loc>{base}/</loc></url>", f"<url><loc>{base}/shop</loc></url>"]
    urls.extend(f"<url><loc>{base}/products/{slug}</loc></url>" for slug in slugs)
    xml = f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{"".join(urls)}</urlset>'
    return Response(content=xml, media_type="application/xml")


@app.get("/robots.txt")
def robots():
    base = settings.frontend_url.rstrip("/")
    body = f"User-agent: *\nAllow: /\nSitemap: {base}/sitemap.xml\n"
    return Response(content=body, media_type="text/plain")
