from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import uuid
import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr

# --------------------------------------------------------------------------- #
# Setup
# --------------------------------------------------------------------------- #
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_ALGO = "HS256"
JWT_SECRET = os.environ["JWT_SECRET"]
ADMIN_USERNAME = os.environ.get("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "admin")

app = FastAPI(title="Diwans Wrapping Studio API")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# --------------------------------------------------------------------------- #
# Helpers
# --------------------------------------------------------------------------- #
def hash_pw(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_pw(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def make_token(username: str) -> str:
    payload = {
        "sub": username,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


async def get_current_admin(request: Request) -> dict:
    auth = request.headers.get("Authorization", "")
    token = None
    if auth.startswith("Bearer "):
        token = auth[7:]
    if not token:
        token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token")
    user = await db.users.find_one({"username": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(401, "User not found")
    return user


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


# --- simple in-memory per-IP rate limiter for public POST endpoints --------- #
_RATE_BUCKET: Dict[str, List[float]] = {}


def public_rate_limit(request: Request, max_per_minute: int = 8) -> None:
    """Allow at most `max_per_minute` POSTs per IP per 60s window."""
    import time
    ip = request.client.host if request.client else "anon"
    now = time.time()
    # Periodic cleanup of inactive IPs to prevent unbounded growth
    if len(_RATE_BUCKET) > 1000:
        for k in list(_RATE_BUCKET.keys()):
            if not any(now - t < 60 for t in _RATE_BUCKET[k]):
                _RATE_BUCKET.pop(k, None)
    bucket = [t for t in _RATE_BUCKET.get(ip, []) if now - t < 60]
    if len(bucket) >= max_per_minute:
        raise HTTPException(429, "Too many requests — please try again in a minute.")
    bucket.append(now)
    _RATE_BUCKET[ip] = bucket


# --------------------------------------------------------------------------- #
# Models
# --------------------------------------------------------------------------- #
class LoginIn(BaseModel):
    username: str
    password: str


class I18n(BaseModel):
    nl: str = ""
    en: str = ""
    fr: str = ""


class ContactInfo(BaseModel):
    address: str = "Brugsesteenweg 387, 8520 Kuurne"
    email: str = "diwancreations786@gmail.com"
    phone: str = "+32 484 65 49 20"
    whatsapp: str = "+32484654920"
    hours_nl: str = "Ma - Za: 09:00 - 18:00"
    hours_en: str = "Mon - Sat: 09:00 - 18:00"
    hours_fr: str = "Lun - Sam: 09:00 - 18:00"


class Analytics(BaseModel):
    ga_measurement_id: str = ""   # e.g. G-XXXXXXXXXX
    meta_pixel_id: str = ""       # e.g. 1234567890
    custom_head_html: str = ""    # any extra <script>/<meta>/<link> for <head>
    custom_body_html: str = ""    # any extra HTML at end of <body>


class SiteContent(BaseModel):
    logo_url: str = ""
    hero_image_url: str = ""
    hero_title: I18n = I18n(
        nl="UNIEK. STOER. ONGEËVENAARD.",
        en="UNIQUE. BOLD. UNMATCHED.",
        fr="UNIQUE. AUDACIEUX. INÉGALÉ.",
    )
    hero_subtitle: I18n = I18n(
        nl="Premium car wrapping & detailing in het hart van Kuurne. Van full wraps tot chrome delete — wij maken jouw wagen één van een soort.",
        en="Premium car wrapping & detailing in the heart of Kuurne. From full wraps to chrome delete — we make your car one of a kind.",
        fr="Car wrapping et detailing premium au cœur de Kuurne. Du wrap intégral au chrome delete — nous rendons votre voiture unique.",
    )
    about_title: I18n = I18n(
        nl="DE STUDIO ACHTER DE WRAP",
        en="THE STUDIO BEHIND THE WRAP",
        fr="LE STUDIO DERRIÈRE LE WRAP",
    )
    about_text: I18n = I18n(
        nl="Diwans Wrapping Studio is jouw partner voor hoogwaardige car wrapping in België. Met oog voor detail, premium materialen en jaren ervaring transformeren we elk voertuig — van dagelijkse wagen tot exotische bolide.",
        en="Diwans Wrapping Studio is your partner for high-end car wrapping in Belgium. With an eye for detail, premium materials and years of experience, we transform every vehicle — from daily driver to exotic supercar.",
        fr="Diwans Wrapping Studio est votre partenaire pour le wrap automobile haut de gamme en Belgique. Avec un souci du détail, des matériaux premium et des années d'expérience, nous transformons chaque véhicule.",
    )
    contact: ContactInfo = ContactInfo()
    analytics: Analytics = Analytics()


class ServiceModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    image_url: str = ""
    title: I18n
    description: I18n
    order: int = 0


class ServiceUpsert(BaseModel):
    slug: str
    image_url: str = ""
    title: I18n
    description: I18n
    order: int = 0


class PricingCell(BaseModel):
    basic: str
    premium: str
    specialty: str


class PricingMatrix(BaseModel):
    small: PricingCell
    medium: PricingCell
    large: PricingCell
    label_size: I18n = I18n(nl="Voertuig grootte", en="Vehicle size", fr="Taille du véhicule")
    label_basic: I18n = I18n(nl="Basic afwerking", en="Basic finish", fr="Finition basique")
    label_premium: I18n = I18n(nl="Premium afwerking", en="Premium finish", fr="Finition premium")
    label_specialty: I18n = I18n(nl="Specialty afwerking", en="Specialty finish", fr="Finition spécialisée")
    note_basic: I18n = I18n(nl="Standaard kleur, vlakke oppervlakken", en="Standard colour, flat surfaces", fr="Couleur standard, surfaces planes")
    note_premium: I18n = I18n(nl="Mat, glans + enkele rondingen", en="Matte, gloss + some curves", fr="Mat, brillant + quelques courbes")
    note_specialty: I18n = I18n(nl="Carbon, geborsteld, color-shift, complexe rondingen", en="Carbon, brushed, color-shift, complex curves", fr="Carbone, brossé, color-shift, courbes complexes")
    label_small: I18n = I18n(nl="Kleine wagen / stadswagen", en="Small car / city car", fr="Petite voiture / citadine")
    label_medium: I18n = I18n(nl="Middelgrote wagen / sedan", en="Medium car / sedan", fr="Voiture moyenne / berline")
    label_large: I18n = I18n(nl="Grote wagen / SUV", en="Large vehicle / SUV", fr="Grand véhicule / SUV")


class GalleryItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    image_url: str
    caption: str = ""
    order: int = 0
    created_at: str = Field(default_factory=now_iso)


class GalleryUpsert(BaseModel):
    image_url: str
    caption: str = ""
    order: int = 0


class VideoItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    youtube_url: str
    title: str = ""
    order: int = 0


class VideoUpsert(BaseModel):
    youtube_url: str
    title: str = ""
    order: int = 0


class Block(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str = "paragraph"  # heading | paragraph | columns | table | image
    heading: I18n = I18n()
    text: I18n = I18n()
    text_right: I18n = I18n()
    image_url: str = ""
    table_rows: I18n = I18n()  # rows separated by newlines, cells by |


class PageModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    title: I18n
    show_in_nav: bool = True
    order: int = 0
    seo_description: I18n = I18n()
    blocks: List[Block] = []


class PageUpsert(BaseModel):
    slug: str
    title: I18n
    show_in_nav: bool = True
    order: int = 0
    seo_description: I18n = I18n()
    blocks: List[Block] = []


class ChangeCredentialsIn(BaseModel):
    current_password: str
    new_username: Optional[str] = None
    new_password: Optional[str] = None


class ContactIn(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = ""
    message: str


class QuoteIn(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = ""
    vehicle_size: str = "medium"
    finish: str = "premium"
    extras: List[str] = []
    indicative_price: str = ""
    message: str = ""


class Testimonial(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    car: str = ""
    content: str
    rating: int = Field(default=5, ge=1, le=5)
    image_url: str = ""
    order: int = 0
    created_at: str = Field(default_factory=now_iso)


class TestimonialUpsert(BaseModel):
    name: str
    car: str = ""
    content: str
    rating: int = Field(default=5, ge=1, le=5)
    image_url: str = ""
    order: int = 0


class SubscriberIn(BaseModel):
    email: EmailStr
    first_name: Optional[str] = ""



class MessageOut(BaseModel):
    id: str
    name: str
    email: str
    phone: str = ""
    message: str
    created_at: str
    read: bool = False


# --------------------------------------------------------------------------- #
# Auth routes
# --------------------------------------------------------------------------- #
@api.post("/auth/login")
async def login(payload: LoginIn, response: Response):
    user = await db.users.find_one({"username": payload.username})
    if not user or not verify_pw(payload.password, user["password_hash"]):
        raise HTTPException(401, "Invalid credentials")
    token = make_token(payload.username)
    response.set_cookie(
        key="access_token", value=token, httponly=True,
        secure=False, samesite="lax", max_age=7 * 24 * 3600, path="/",
    )
    return {"token": token, "username": payload.username}


@api.post("/auth/logout")
async def logout(response: Response, _admin: dict = Depends(get_current_admin)):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}


@api.get("/auth/me")
async def me(admin: dict = Depends(get_current_admin)):
    return admin


@api.post("/auth/change-credentials")
async def change_credentials(payload: ChangeCredentialsIn, admin: dict = Depends(get_current_admin)):
    user = await db.users.find_one({"username": admin["username"]})
    if not user or not verify_pw(payload.current_password, user["password_hash"]):
        raise HTTPException(401, "Current password incorrect")
    update = {}
    if payload.new_username and payload.new_username.strip() and payload.new_username != admin["username"]:
        update["username"] = payload.new_username.strip()
    if payload.new_password and payload.new_password.strip():
        update["password_hash"] = hash_pw(payload.new_password)
    if not update:
        return {"ok": True, "username": admin["username"]}
    await db.users.update_one({"username": admin["username"]}, {"$set": update})
    new_username = update.get("username", admin["username"])
    token = make_token(new_username)
    return {"ok": True, "username": new_username, "token": token}


# --------------------------------------------------------------------------- #
# Site content
# --------------------------------------------------------------------------- #
async def _get_content_doc() -> dict:
    doc = await db.site_content.find_one({"_id": "singleton"})
    if not doc:
        default = SiteContent().model_dump()
        await db.site_content.insert_one({"_id": "singleton", **default})
        doc = await db.site_content.find_one({"_id": "singleton"})
    doc.pop("_id", None)
    return doc


@api.get("/content")
async def get_content():
    return await _get_content_doc()


@api.put("/content")
async def update_content(payload: SiteContent, _admin: dict = Depends(get_current_admin)):
    data = payload.model_dump()
    await db.site_content.update_one({"_id": "singleton"}, {"$set": data}, upsert=True)
    return data


# --------------------------------------------------------------------------- #
# Services
# --------------------------------------------------------------------------- #
@api.get("/services")
async def list_services():
    cursor = db.services.find({}, {"_id": 0}).sort("order", 1)
    return await cursor.to_list(100)


@api.post("/services")
async def create_service(payload: ServiceUpsert, _admin: dict = Depends(get_current_admin)):
    item = ServiceModel(**payload.model_dump())
    await db.services.insert_one(item.model_dump())
    return item.model_dump()


@api.put("/services/{sid}")
async def update_service(sid: str, payload: ServiceUpsert, _admin: dict = Depends(get_current_admin)):
    res = await db.services.update_one({"id": sid}, {"$set": payload.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    doc = await db.services.find_one({"id": sid}, {"_id": 0})
    return doc


@api.delete("/services/{sid}")
async def delete_service(sid: str, _admin: dict = Depends(get_current_admin)):
    await db.services.delete_one({"id": sid})
    return {"ok": True}


# --------------------------------------------------------------------------- #
# Pricing
# --------------------------------------------------------------------------- #
async def _get_pricing_doc() -> dict:
    doc = await db.pricing.find_one({"_id": "singleton"})
    if not doc:
        default = PricingMatrix(
            small=PricingCell(basic="€1500 - €2000", premium="€2000 - €2500", specialty="€2500 - €3000+"),
            medium=PricingCell(basic="€1800 - €2500", premium="€2500 - €3000", specialty="€3000 - €4000+"),
            large=PricingCell(basic="€2200 - €3000", premium="€3000 - €4000", specialty="€4000 - €5500+"),
        ).model_dump()
        await db.pricing.insert_one({"_id": "singleton", **default})
        doc = await db.pricing.find_one({"_id": "singleton"})
    doc.pop("_id", None)
    return doc


@api.get("/pricing")
async def get_pricing():
    return await _get_pricing_doc()


@api.put("/pricing")
async def update_pricing(payload: PricingMatrix, _admin: dict = Depends(get_current_admin)):
    data = payload.model_dump()
    await db.pricing.update_one({"_id": "singleton"}, {"$set": data}, upsert=True)
    return data


# --------------------------------------------------------------------------- #
# Gallery
# --------------------------------------------------------------------------- #
@api.get("/gallery")
async def list_gallery():
    cursor = db.gallery.find({}, {"_id": 0}).sort("created_at", -1)
    return await cursor.to_list(500)


@api.post("/gallery")
async def add_gallery(payload: GalleryUpsert, _admin: dict = Depends(get_current_admin)):
    item = GalleryItem(**payload.model_dump())
    await db.gallery.insert_one(item.model_dump())
    return item.model_dump()


@api.put("/gallery/{gid}")
async def update_gallery(gid: str, payload: GalleryUpsert, _admin: dict = Depends(get_current_admin)):
    res = await db.gallery.update_one({"id": gid}, {"$set": payload.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return await db.gallery.find_one({"id": gid}, {"_id": 0})


@api.delete("/gallery/{gid}")
async def delete_gallery(gid: str, _admin: dict = Depends(get_current_admin)):
    await db.gallery.delete_one({"id": gid})
    return {"ok": True}


# --------------------------------------------------------------------------- #
# Pages (custom CMS pages)
# --------------------------------------------------------------------------- #
@api.get("/pages")
async def list_pages():
    cursor = db.pages.find({}, {"_id": 0}).sort("order", 1)
    return await cursor.to_list(200)


@api.get("/pages/{slug}")
async def get_page(slug: str):
    doc = await db.pages.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Page not found")
    return doc


@api.post("/pages")
async def create_page(payload: PageUpsert, _admin: dict = Depends(get_current_admin)):
    if await db.pages.find_one({"slug": payload.slug}):
        raise HTTPException(400, "Slug already exists")
    item = PageModel(**payload.model_dump())
    await db.pages.insert_one(item.model_dump())
    return item.model_dump()


@api.put("/pages/{pid}")
async def update_page(pid: str, payload: PageUpsert, _admin: dict = Depends(get_current_admin)):
    res = await db.pages.update_one({"id": pid}, {"$set": payload.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return await db.pages.find_one({"id": pid}, {"_id": 0})


@api.delete("/pages/{pid}")
async def delete_page(pid: str, _admin: dict = Depends(get_current_admin)):
    await db.pages.delete_one({"id": pid})
    return {"ok": True}


# --------------------------------------------------------------------------- #
# Videos
# --------------------------------------------------------------------------- #
@api.get("/videos")
async def list_videos():
    cursor = db.videos.find({}, {"_id": 0}).sort("order", 1)
    return await cursor.to_list(100)


@api.post("/videos")
async def add_video(payload: VideoUpsert, _admin: dict = Depends(get_current_admin)):
    item = VideoItem(**payload.model_dump())
    await db.videos.insert_one(item.model_dump())
    return item.model_dump()


@api.put("/videos/{vid}")
async def update_video(vid: str, payload: VideoUpsert, _admin: dict = Depends(get_current_admin)):
    res = await db.videos.update_one({"id": vid}, {"$set": payload.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return await db.videos.find_one({"id": vid}, {"_id": 0})


@api.delete("/videos/{vid}")
async def delete_video(vid: str, _admin: dict = Depends(get_current_admin)):
    await db.videos.delete_one({"id": vid})
    return {"ok": True}


# --------------------------------------------------------------------------- #
# Contact / Messages
# --------------------------------------------------------------------------- #
@api.post("/contact")
async def submit_contact(payload: ContactIn, request: Request):
    public_rate_limit(request)
    msg = {
        "id": str(uuid.uuid4()),
        "name": payload.name,
        "email": payload.email,
        "phone": payload.phone or "",
        "message": payload.message,
        "created_at": now_iso(),
        "read": False,
    }
    await db.messages.insert_one(msg)
    return {"ok": True, "id": msg["id"]}


@api.get("/messages")
async def list_messages(_admin: dict = Depends(get_current_admin)):
    cursor = db.messages.find({}, {"_id": 0}).sort("created_at", -1)
    return await cursor.to_list(500)


@api.patch("/messages/{mid}")
async def mark_message(mid: str, body: Dict[str, Any], _admin: dict = Depends(get_current_admin)):
    await db.messages.update_one({"id": mid}, {"$set": {"read": bool(body.get("read", True))}})
    return {"ok": True}


@api.delete("/messages/{mid}")
async def delete_message(mid: str, _admin: dict = Depends(get_current_admin)):
    await db.messages.delete_one({"id": mid})
    return {"ok": True}


@api.get("/messages/unread-count")
async def unread_count(_admin: dict = Depends(get_current_admin)):
    count = await db.messages.count_documents({"read": False})
    return {"count": count}


# --------------------------------------------------------------------------- #
# Quotes
# --------------------------------------------------------------------------- #
@api.post("/quotes")
async def submit_quote(payload: QuoteIn, request: Request):
    public_rate_limit(request)
    doc = {
        "id": str(uuid.uuid4()),
        "name": payload.name,
        "email": payload.email,
        "phone": payload.phone or "",
        "vehicle_size": payload.vehicle_size,
        "finish": payload.finish,
        "extras": payload.extras,
        "indicative_price": payload.indicative_price,
        "message": payload.message,
        "status": "new",
        "created_at": now_iso(),
    }
    await db.quotes.insert_one(doc)
    return {"ok": True, "id": doc["id"]}


@api.get("/quotes")
async def list_quotes(_admin: dict = Depends(get_current_admin)):
    cursor = db.quotes.find({}, {"_id": 0}).sort("created_at", -1)
    return await cursor.to_list(500)


@api.patch("/quotes/{qid}")
async def update_quote(qid: str, body: Dict[str, Any], _admin: dict = Depends(get_current_admin)):
    allowed = {k: v for k, v in body.items() if k in {"status"}}
    if allowed:
        await db.quotes.update_one({"id": qid}, {"$set": allowed})
    return {"ok": True}


@api.delete("/quotes/{qid}")
async def delete_quote(qid: str, _admin: dict = Depends(get_current_admin)):
    await db.quotes.delete_one({"id": qid})
    return {"ok": True}


@api.get("/quotes/unread-count")
async def quotes_unread(_admin: dict = Depends(get_current_admin)):
    count = await db.quotes.count_documents({"status": "new"})
    return {"count": count}


# --------------------------------------------------------------------------- #
# Testimonials
# --------------------------------------------------------------------------- #
@api.get("/testimonials")
async def list_testimonials():
    cursor = db.testimonials.find({}, {"_id": 0}).sort("order", 1)
    return await cursor.to_list(200)


@api.post("/testimonials")
async def add_testimonial(payload: TestimonialUpsert, _admin: dict = Depends(get_current_admin)):
    item = Testimonial(**payload.model_dump())
    await db.testimonials.insert_one(item.model_dump())
    return item.model_dump()


@api.put("/testimonials/{tid}")
async def update_testimonial(tid: str, payload: TestimonialUpsert, _admin: dict = Depends(get_current_admin)):
    res = await db.testimonials.update_one({"id": tid}, {"$set": payload.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return await db.testimonials.find_one({"id": tid}, {"_id": 0})


@api.delete("/testimonials/{tid}")
async def delete_testimonial(tid: str, _admin: dict = Depends(get_current_admin)):
    await db.testimonials.delete_one({"id": tid})
    return {"ok": True}


# --------------------------------------------------------------------------- #
# Newsletter subscribers
# --------------------------------------------------------------------------- #
@api.post("/subscribe")
async def subscribe(payload: SubscriberIn, request: Request):
    public_rate_limit(request)
    existing = await db.subscribers.find_one({"email": payload.email.lower()})
    if existing:
        return {"ok": True, "already": True}
    await db.subscribers.insert_one({
        "id": str(uuid.uuid4()),
        "email": payload.email.lower(),
        "first_name": (payload.first_name or "").strip(),
        "created_at": now_iso(),
    })
    return {"ok": True}


@api.get("/subscribers")
async def list_subscribers(_admin: dict = Depends(get_current_admin)):
    cursor = db.subscribers.find({}, {"_id": 0}).sort("created_at", -1)
    return await cursor.to_list(2000)


@api.delete("/subscribers/{sid}")
async def delete_subscriber(sid: str, _admin: dict = Depends(get_current_admin)):
    await db.subscribers.delete_one({"id": sid})
    return {"ok": True}


@api.get("/subscribers.csv")
async def subscribers_csv(_admin: dict = Depends(get_current_admin)):
    from fastapi.responses import PlainTextResponse
    cursor = db.subscribers.find({}, {"_id": 0}).sort("created_at", -1)
    rows = await cursor.to_list(5000)
    lines = ["email,first_name,created_at"]
    for r in rows:
        # Escape CSV-formula-injection: prefix risky leading chars with apostrophe
        def _safe(v):
            v = (v or "").replace(",", " ").replace("\n", " ").replace("\r", " ")
            if v and v[0] in ("=", "+", "-", "@"):
                v = "'" + v
            return v
        email = _safe(r.get("email"))
        first = _safe(r.get("first_name"))
        created = r.get("created_at", "")
        lines.append(f"{email},{first},{created}")
    return PlainTextResponse(
        "\n".join(lines),
        headers={"Content-Disposition": 'attachment; filename="diwans-subscribers.csv"'},
        media_type="text/csv",
    )


# --------------------------------------------------------------------------- #
# Health
# --------------------------------------------------------------------------- #
@api.get("/")
async def root():
    return {"service": "Diwans Wrapping Studio API", "status": "ok"}


# --------------------------------------------------------------------------- #
# Seeding
# --------------------------------------------------------------------------- #
DEFAULT_SERVICES = [
    {
        "slug": "full-wraps",
        "image_url": "https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&q=80",
        "title": {
            "nl": "Full Vehicle Wraps",
            "en": "Full Vehicle Wraps",
            "fr": "Wrap Intégral",
        },
        "description": {
            "nl": "Transformeer je voertuig volledig met een full wrap die de complete kleur of het ontwerp verandert. Een full wrap bedekt elk gelakt oppervlak en geeft je auto een gloednieuwe look zonder permanente lakwerk. Of je nu kiest voor een sleek matte finish, een stoere glanskleur of een custom ontwerp — full wraps beschermen je originele lak en draaien hoofden waar je gaat.",
            "en": "Transform your vehicle completely with a full wrap that changes its entire color or design. A full wrap covers every painted surface, giving your car a brand-new look without the need for a permanent paint job. Whether you prefer a sleek matte finish, a bold gloss color, or a custom-printed design, full wraps protect your original paint while turning heads wherever you go.",
            "fr": "Transformez complètement votre véhicule avec un wrap intégral qui change toute sa couleur ou son design. Un wrap intégral couvre chaque surface peinte, donnant à votre voiture un tout nouveau look sans peinture permanente. Que vous préfériez une finition mate, une couleur brillante audacieuse ou un design personnalisé, les wraps intégraux protègent votre peinture d'origine.",
        },
        "order": 1,
    },
    {
        "slug": "partial-wraps",
        "image_url": "https://images.unsplash.com/photo-1611016186353-9af58c69a533?auto=format&fit=crop&q=80",
        "title": {
            "nl": "Partial Wraps",
            "en": "Partial Wraps",
            "fr": "Wrap Partiel",
        },
        "description": {
            "nl": "Een partial wrap geeft dezelfde impact als een full wrap — maar met een gerichte aanpak. Je kunt specifieke delen wrappen zoals de motorkap, het dak, de kofferbak of de zijkanten. Deze optie is kosteneffectief en zeer aanpasbaar — je behoudt de fabriekskleur terwijl je het uiterlijk verbetert met gedurfde graphics, logo's of accentkleuren.",
            "en": "A partial wrap offers the same impact as a full wrap—but with a more targeted approach. You can wrap specific sections like the hood, roof, trunk, or sides to add unique flair or highlight your brand. This option is cost-effective yet highly customizable, allowing you to maintain your car's factory color while enhancing its overall appearance with bold graphics, logos, or accent colors.",
            "fr": "Un wrap partiel offre le même impact qu'un wrap intégral — avec une approche plus ciblée. Vous pouvez wrapper des sections spécifiques comme le capot, le toit, le coffre ou les côtés pour ajouter du style ou mettre en valeur votre marque.",
        },
        "order": 2,
    },
    {
        "slug": "tinting",
        "image_url": "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80",
        "title": {
            "nl": "Window Tinting & Light Tinting",
            "en": "Window Tinting & Light Tinting",
            "fr": "Vitres Teintées & Phares Teintés",
        },
        "description": {
            "nl": "Verhoog privacy, comfort en stijl met professionele raam- en koplamptinting. Onze premium folies verminderen verblinding, blokkeren schadelijke UV-stralen en houden je voertuig koeler. Voor koplampen en achterlichten biedt tinting een sleek, modern uiterlijk zonder de zichtbaarheid of veiligheid in gevaar te brengen. Alle tints worden met precisie aangebracht volgens de lokale wetgeving.",
            "en": "Enhance privacy, comfort, and style with professional window and headlight tinting. Our premium films reduce glare, block harmful UV rays, and keep your vehicle cooler inside. For headlights and taillights, tinting offers a sleek, modern look without compromising visibility or safety. All tints are applied with precision to meet local regulations and deliver a flawless finish.",
            "fr": "Améliorez la confidentialité, le confort et le style avec un teintage professionnel des vitres et des phares. Nos films premium réduisent l'éblouissement, bloquent les rayons UV nocifs et gardent votre véhicule plus frais.",
        },
        "order": 3,
    },
    {
        "slug": "dechroming",
        "image_url": "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&q=80",
        "title": {
            "nl": "Dechroming / Chrome Delete",
            "en": "Dechroming / Chrome Delete",
            "fr": "Dechromage / Chrome Delete",
        },
        "description": {
            "nl": "Voor een clean, stealthy look vervangt onze dechroming-service (of chrome delete) glanzende chromen accenten door matte, satijnen of glanzend zwarte afwerkingen. Van raamomlijstingen en grilles tot badges en sierlijsten — wij geven je voertuig een uniform, verfijnd uiterlijk dat moderne designtrends complementeert.",
            "en": "If you prefer a clean, stealthy look, our dechroming (or chrome delete) service replaces shiny chrome trims with matte, satin, or gloss black finishes. From window surrounds and grilles to badges and trims, we give your vehicle a uniform, sophisticated appearance that complements modern design trends.",
            "fr": "Si vous préférez un look propre et discret, notre service de dechromage remplace les garnitures chromées brillantes par des finitions noires mates, satinées ou brillantes. Des contours de fenêtres aux grilles, badges et garnitures.",
        },
        "order": 4,
    },
    {
        "slug": "wrap-removal",
        "image_url": "https://images.unsplash.com/photo-1600705722908-bab1e61c0b4d?auto=format&fit=crop&q=80",
        "title": {
            "nl": "Wrap Removal & Onderhoud",
            "en": "Wrap Removal & Maintenance",
            "fr": "Retrait & Entretien de Wrap",
        },
        "description": {
            "nl": "Wanneer het tijd is voor verandering kunnen onze experten je bestaande wrap veilig verwijderen zonder de originele lak te beschadigen. We bieden ook professionele reinigings- en onderhoudsdiensten om je wrap fris en levendig te houden. Goede zorg zorgt voor een langere levensduur en een optimaal uiterlijk — een investering die we beschermen.",
            "en": "When it's time for a change, our expert technicians can safely remove your existing wrap without damaging the original paint. We also offer professional cleaning and maintenance services to keep your wrap looking fresh and vibrant. Proper care ensures longer lifespan and optimal appearance—protecting your investment over time.",
            "fr": "Quand il est temps de changer, nos techniciens experts peuvent retirer votre wrap existant en toute sécurité sans endommager la peinture d'origine. Nous offrons également des services de nettoyage et d'entretien professionnels.",
        },
        "order": 5,
    },
]

DEFAULT_GALLERY = [
    "https://images.unsplash.com/photo-1503376760366-5a413e837923?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1600705722908-bab1e61c0b4d?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1611016186353-9af58c69a533?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80",
]

DEFAULT_LOGO_URL = "https://customer-assets.emergentagent.com/job_33403132-691c-4d7d-bbc0-afdeddaec5ec/artifacts/kzmv25ls_480197426_9833158876703591_2662934454290454722_n-Photoroom.png"
DEFAULT_HERO_IMAGE = "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&q=80"


DEFAULT_TESTIMONIALS = [
    {
        "name": "Jeroen V.",
        "car": "BMW M4 Competition · Satin Gold Wrap",
        "content": "Topservice van A tot Z. De wrap is millimeter-precies aangebracht en de details rond de wielkasten zijn meesterlijk. Mijn M4 staat eruit alsof hij zo uit de fabriek komt.",
        "rating": 5,
        "image_url": "",
        "order": 1,
    },
    {
        "name": "Stéphanie L.",
        "car": "Audi RS3 · Matte Black",
        "content": "Communicatie was tip-top, de wagen werd binnen de afgesproken termijn opgeleverd en de finish is bezopen scherp. Ik raad Diwans absoluut aan.",
        "rating": 5,
        "image_url": "",
        "order": 2,
    },
    {
        "name": "Karim D.",
        "car": "Tesla Model 3 · Color-shift purple/blue",
        "content": "De color-shift wrap trekt overal de aandacht. Het team heeft elke twijfel mee uitgewerkt en uiteindelijk durfde ik te kiezen voor de gewaagde combinatie — geen seconde spijt.",
        "rating": 5,
        "image_url": "",
        "order": 3,
    },
]


@app.on_event("startup")
async def on_startup():
    # Seed admin ONLY if no admin exists yet. We do NOT override an existing
    # admin's password — that would silently revert any password the owner has
    # changed via the admin panel.
    admin_count = await db.users.count_documents({"role": "admin"})
    if admin_count == 0:
        await db.users.insert_one({
            "username": ADMIN_USERNAME,
            "password_hash": hash_pw(ADMIN_PASSWORD),
            "role": "admin",
            "created_at": now_iso(),
        })
        logger.info(f"Seeded initial admin user: {ADMIN_USERNAME}")

    # Seed site content
    content_doc = await db.site_content.find_one({"_id": "singleton"})
    if not content_doc:
        default = SiteContent(logo_url=DEFAULT_LOGO_URL, hero_image_url=DEFAULT_HERO_IMAGE).model_dump()
        await db.site_content.insert_one({"_id": "singleton", **default})
        logger.info("Seeded site content")
    else:
        # Ensure logo + hero set if empty
        update = {}
        if not content_doc.get("logo_url"):
            update["logo_url"] = DEFAULT_LOGO_URL
        if not content_doc.get("hero_image_url"):
            update["hero_image_url"] = DEFAULT_HERO_IMAGE
        if update:
            await db.site_content.update_one({"_id": "singleton"}, {"$set": update})

    # Seed pricing
    if not await db.pricing.find_one({"_id": "singleton"}):
        await _get_pricing_doc()
        logger.info("Seeded pricing matrix")

    # Seed services
    if await db.services.count_documents({}) == 0:
        for svc in DEFAULT_SERVICES:
            item = ServiceModel(**svc)
            await db.services.insert_one(item.model_dump())
        logger.info("Seeded default services")

    # Seed gallery
    if await db.gallery.count_documents({}) == 0:
        for idx, url in enumerate(DEFAULT_GALLERY):
            item = GalleryItem(image_url=url, caption="", order=idx)
            await db.gallery.insert_one(item.model_dump())
        logger.info("Seeded default gallery")

    # Seed testimonials
    if await db.testimonials.count_documents({}) == 0:
        for t in DEFAULT_TESTIMONIALS:
            item = Testimonial(**t)
            await db.testimonials.insert_one(item.model_dump())
        logger.info("Seeded default testimonials")

    # Backfill created_at for legacy gallery items (MongoDB 3.6 compatible — no pipeline)
    await db.gallery.update_many(
        {"created_at": {"$exists": False}},
        {"$set": {"created_at": now_iso()}},
    )

    # Backfill analytics block on legacy site_content singleton
    await db.site_content.update_one(
        {"_id": "singleton", "analytics": {"$exists": False}},
        {"$set": {"analytics": Analytics().model_dump()}},
    )


    # Seed videos
    if await db.videos.count_documents({}) == 0:
        defaults = [
            {"youtube_url": "https://www.youtube.com/watch?v=zIdgmAjaKbU", "title": "Showcase 1", "order": 1},
            {"youtube_url": "https://www.youtube.com/watch?v=eLcqhEO4vyU", "title": "Showcase 2", "order": 2},
        ]
        for v in defaults:
            await db.videos.insert_one(VideoItem(**v).model_dump())
        logger.info("Seeded default videos")


@app.on_event("shutdown")
async def shutdown():
    client.close()


# Mount router & CORS
app.include_router(api)
_cors = os.environ.get("CORS_ORIGINS", "*")
_origins = [o.strip() for o in _cors.split(",")] if "," in _cors else [_cors]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
