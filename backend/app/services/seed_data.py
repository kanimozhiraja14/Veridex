import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from sqlalchemy.orm import Session
from app.config import settings
from app.models import User, Case, Document, DocumentField, AuditLog, Base
from app.database import engine, SessionLocal
from app.auth import get_password_hash

def draw_passport(output_path: Path, data: dict, has_tamper: bool = False):
    width, height = 900, 600
    img = Image.new("RGB", (width, height), color=(245, 243, 235))
    draw = ImageDraw.Draw(img)
    
    # Top header bar
    header_color = (25, 45, 85) if not has_tamper else (60, 20, 30)
    draw.rectangle([0, 0, width, 85], fill=header_color)
    
    # Try default font or basic
    font_large = ImageFont.load_default()
    font_med = ImageFont.load_default()
    
    # Text headers
    draw.text((30, 20), data.get("country", "UNITED KINGDOM").upper(), fill=(255, 215, 0), font=font_large)
    draw.text((30, 48), "PASSPORT / PASSEPORT / OFFICIAL TRAVEL DOCUMENT", fill=(220, 220, 220), font=font_med)
    draw.text((700, 30), f"TYPE: P  CODE: {data.get('nat_code', 'GBR')}", fill=(255, 255, 255), font=font_med)
    
    # Border & guilloche pattern lines
    for y in range(95, height - 120, 30):
        draw.line([(20, y), (width - 20, y)], fill=(230, 226, 215), width=1)
    
    # Draw photo box
    photo_box = [45, 120, 265, 410]
    draw.rectangle(photo_box, fill=(210, 220, 230), outline=(100, 100, 100), width=2)
    
    # Draw face avatar inside photo box
    avatar_center_x = (photo_box[0] + photo_box[2]) // 2
    avatar_center_y = 220
    # Head
    draw.ellipse([avatar_center_x - 55, avatar_center_y - 65, avatar_center_x + 55, avatar_center_y + 55], fill=(225, 185, 155))
    # Hair
    draw.arc([avatar_center_x - 58, avatar_center_y - 70, avatar_center_x + 58, avatar_center_y], start=180, end=360, fill=(70, 45, 30), width=18)
    # Eyes
    draw.ellipse([avatar_center_x - 25, avatar_center_y - 12, avatar_center_x - 12, avatar_center_y], fill=(40, 40, 40))
    draw.ellipse([avatar_center_x + 12, avatar_center_y - 12, avatar_center_x + 25, avatar_center_y], fill=(40, 40, 40))
    # Mouth
    draw.line([avatar_center_x - 18, avatar_center_y + 25, avatar_center_x + 18, avatar_center_y + 25], fill=(160, 60, 60), width=3)
    # Shoulders
    draw.ellipse([avatar_center_x - 90, avatar_center_y + 60, avatar_center_x + 90, avatar_center_y + 210], fill=(45, 65, 110))
    
    # If tamper requested, introduce a compression / splice anomaly overlay
    if has_tamper:
        # Patchy artifact box over photo corner
        draw.rectangle([photo_box[0]+5, photo_box[1]+5, photo_box[0]+90, photo_box[1]+90], outline=(255, 0, 0), width=2)
        draw.rectangle([photo_box[0]+10, photo_box[1]+10, photo_box[0]+85, photo_box[1]+85], fill=(200, 180, 160))
        draw.text((photo_box[0]+12, photo_box[1]+35), "[RESAVED PATCH]", fill=(180, 0, 0))
    
    # Document fields
    fields = [
        ("Passport No. / No de passeport", data.get("passport_no", "982736412")),
        ("Surname / Nom", data.get("surname", "VANCE")),
        ("Given Names / Prénoms", data.get("given_names", "ALEXANDER MARCUS")),
        ("Nationality / Nationalité", data.get("nationality", "BRITISH CITIZEN")),
        ("Date of Birth / Date de naissance", data.get("dob", "12 AUG 1991")),
        ("Sex / Sexe", data.get("sex", "M")),
        ("Date of Issue / Date de délivrance", data.get("issue_date", "10 JAN 2020")),
        ("Date of Expiry / Date d'expiration", data.get("expiry_date", "09 JAN 2030")),
        ("Authority / Autorité", data.get("authority", "IPS-LONDON")),
    ]
    
    start_x = 300
    curr_y = 115
    for label, val in fields:
        draw.text((start_x, curr_y), label.upper(), fill=(100, 100, 100), font=font_med)
        draw.text((start_x, curr_y + 16), str(val), fill=(20, 20, 20), font=font_large)
        curr_y += 34
        
    # Machine Readable Zone (MRZ)
    mrz_bg = [20, height - 125, width - 20, height - 20]
    draw.rectangle(mrz_bg, fill=(255, 255, 255), outline=(180, 180, 180), width=1)
    
    mrz1 = data.get("mrz_line1", "P<GBRVANCE<<ALEXANDER<MARCUS<<<<<<<<<<<<<<<<<")
    mrz2 = data.get("mrz_line2", "9827364128GBR9108124M3001095<<<<<<<<<<<<<<04")
    
    draw.text((40, height - 110), mrz1, fill=(10, 10, 10), font=font_large)
    draw.text((40, height - 65), mrz2, fill=(10, 10, 10), font=font_large)
    
    output_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(output_path, "JPEG", quality=95)
    return str(output_path)

def draw_visa(output_path: Path, data: dict):
    width, height = 800, 520
    img = Image.new("RGB", (width, height), color=(240, 248, 255))
    draw = ImageDraw.Draw(img)
    
    # Header
    draw.rectangle([0, 0, width, 70], fill=(40, 80, 120))
    draw.text((30, 15), "ELECTRONIC TRAVEL AUTHORIZATION / ENTRY VISA", fill=(255, 255, 255))
    draw.text((30, 42), f"VALID FOR: MULTIPLE ENTRIES | STATUS: ISSUED", fill=(190, 230, 255))
    
    # Watermark box
    draw.rectangle([30, 90, width - 30, height - 30], outline=(170, 200, 230), width=2)
    
    fields = [
        ("Full Name", data.get("name", "ALEXANDER MARCUS VANCE")),
        ("Passport Number", data.get("passport_no", "982736412")),
        ("Nationality", data.get("nationality", "GBR")),
        ("Date of Birth", data.get("dob", "12 AUG 1991")),
        ("Visa Category", "BUSINESS / TOURISM (B1/B2)"),
        ("Issue Date", data.get("issue_date", "15 JAN 2020")),
        ("Expiry Date", data.get("expiry_date", "09 JAN 2030")),
        ("Control Number", "V-994827103-X"),
    ]
    
    y = 110
    for label, val in fields:
        draw.text((60, y), label.upper(), fill=(90, 110, 130))
        draw.text((280, y), str(val), fill=(20, 30, 45))
        draw.line([(60, y + 26), (width - 60, y + 26)], fill=(225, 235, 245), width=1)
        y += 42
        
    output_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(output_path, "JPEG", quality=95)
    return str(output_path)

def draw_id_card(output_path: Path, data: dict, has_tamper: bool = False):
    width, height = 800, 500
    img = Image.new("RGB", (width, height), color=(250, 250, 252))
    draw = ImageDraw.Draw(img)
    
    # Header
    card_header = (30, 60, 90) if not has_tamper else (70, 30, 40)
    draw.rectangle([0, 0, width, 65], fill=card_header)
    draw.text((30, 15), data.get("country", "NATIONAL IDENTITY CARD").upper(), fill=(255, 255, 255))
    draw.text((30, 38), "CITIZEN REGISTRATION SYSTEM", fill=(210, 220, 230))
    
    # Photo box
    photo_box = [45, 95, 240, 360]
    draw.rectangle(photo_box, fill=(215, 225, 235), outline=(120, 130, 140), width=2)
    
    avatar_center_x = (photo_box[0] + photo_box[2]) // 2
    avatar_center_y = 190
    draw.ellipse([avatar_center_x - 50, avatar_center_y - 60, avatar_center_x + 50, avatar_center_y + 50], fill=(220, 180, 150))
    draw.ellipse([avatar_center_x - 22, avatar_center_y - 10, avatar_center_x - 10, avatar_center_y + 2], fill=(40, 40, 40))
    draw.ellipse([avatar_center_x + 10, avatar_center_y - 10, avatar_center_x + 22, avatar_center_y + 2], fill=(40, 40, 40))
    draw.line([avatar_center_x - 15, avatar_center_y + 22, avatar_center_x + 15, avatar_center_y + 22], fill=(160, 60, 60), width=3)
    draw.ellipse([avatar_center_x - 80, avatar_center_y + 55, avatar_center_x + 80, avatar_center_y + 190], fill=(50, 70, 100))
    
    if has_tamper:
        # Visibly spliced / noise box
        draw.rectangle([photo_box[0]+15, photo_box[1]+20, photo_box[0]+100, photo_box[1]+80], outline=(255, 80, 80), width=2)
        draw.text((photo_box[0]+20, photo_box[1]+40), "SPLICED", fill=(255, 0, 0))
    
    fields = [
        ("National ID", data.get("id_no", "GBR-99210-4")),
        ("Full Name", data.get("name", "ALEXANDER MARCUS VANCE")),
        ("Date of Birth", data.get("dob", "12 AUG 1991")),
        ("Nationality", data.get("nationality", "GBR")),
        ("Sex", data.get("sex", "M")),
        ("Expiry Date", data.get("expiry_date", "09 JAN 2030")),
    ]
    
    y = 100
    for label, val in fields:
        draw.text((280, y), label.upper(), fill=(120, 130, 140))
        # If this is suspicious case and field is DOB, highlight subtle discrepancy
        color = (20, 25, 35)
        if has_tamper and label == "Date of Birth":
            color = (180, 20, 20)
        draw.text((280, y + 16), str(val), fill=color)
        y += 45
        
    output_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(output_path, "JPEG", quality=95)
    return str(output_path)

def draw_live_face(output_path: Path, is_suspicious: bool = False):
    width, height = 500, 500
    img = Image.new("RGB", (width, height), color=(230, 235, 240))
    draw = ImageDraw.Draw(img)
    
    center_x = width // 2
    center_y = height // 2 - 20
    
    # Head
    draw.ellipse([center_x - 110, center_y - 140, center_x + 110, center_y + 110], fill=(225, 185, 155))
    # Hair
    draw.arc([center_x - 115, center_y - 150, center_x + 115, center_y], start=180, end=360, fill=(60, 40, 25), width=35)
    # Eyes
    draw.ellipse([center_x - 50, center_y - 25, center_x - 20, center_y], fill=(30, 30, 30))
    draw.ellipse([center_x + 20, center_y - 25, center_x + 50, center_y], fill=(30, 30, 30))
    # Smile or flat expression
    if not is_suspicious:
        draw.arc([center_x - 40, center_y + 20, center_x + 40, center_y + 60], start=0, end=180, fill=(150, 50, 50), width=4)
    else:
        draw.line([center_x - 35, center_y + 45, center_x + 35, center_y + 45], fill=(150, 50, 50), width=4)
        
    # Torso
    draw.ellipse([center_x - 180, center_y + 120, center_x + 180, center_y + 350], fill=(40, 60, 95))
    
    # Watermark timestamp / camera overlay
    draw.text((20, 20), "VERIDEX LIVE BOOTH FEED [REC: 1080P]", fill=(0, 200, 100))
    draw.text((20, height - 30), "BIOMETRIC ISOLATION MATRIX: ACTIVE", fill=(100, 120, 140))
    
    output_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(output_path, "JPEG", quality=95)
    return str(output_path)

def generate_all_seed_assets():
    assets_dir = settings.DEMO_ASSETS_DIR
    assets_dir.mkdir(parents=True, exist_ok=True)
    
    # 1. VERIFIED CASE (Alexander Marcus Vance)
    vance_passport_data = {
        "country": "UNITED KINGDOM",
        "nat_code": "GBR",
        "passport_no": "982736412",
        "surname": "VANCE",
        "given_names": "ALEXANDER MARCUS",
        "nationality": "BRITISH CITIZEN",
        "dob": "12 AUG 1991",
        "sex": "M",
        "issue_date": "10 JAN 2020",
        "expiry_date": "09 JAN 2030",
        "authority": "IPS-LONDON",
        "mrz_line1": "P<GBRVANCE<<ALEXANDER<MARCUS<<<<<<<<<<<<<<<<<",
        "mrz_line2": "9827364128GBR9108124M3001095<<<<<<<<<<<<<<04"
    }
    vance_visa_data = {
        "name": "ALEXANDER MARCUS VANCE",
        "passport_no": "982736412",
        "nationality": "GBR",
        "dob": "12 AUG 1991",
        "issue_date": "15 JAN 2020",
        "expiry_date": "09 JAN 2030"
    }
    vance_id_data = {
        "country": "UNITED KINGDOM CITIZEN CARD",
        "id_no": "GBR-99210-4",
        "name": "ALEXANDER MARCUS VANCE",
        "dob": "12 AUG 1991",
        "nationality": "GBR",
        "sex": "M",
        "expiry_date": "09 JAN 2030"
    }
    
    draw_passport(assets_dir / "case1_passport.jpg", vance_passport_data, has_tamper=False)
    draw_visa(assets_dir / "case1_visa.jpg", vance_visa_data)
    draw_id_card(assets_dir / "case1_id.jpg", vance_id_data, has_tamper=False)
    draw_live_face(assets_dir / "case1_live_face.jpg", is_suspicious=False)
    
    # 2. SUSPICIOUS CASE (Viktor Konstantin Petrov)
    petrov_passport_data = {
        "country": "REPUBLIC OF ELBONIA",
        "nat_code": "ELB",
        "passport_no": "774192834",
        "surname": "PETROV",
        "given_names": "VIKTOR KONSTANTIN",
        "nationality": "ELBONIAN",
        "dob": "14 MAY 2007",
        "sex": "M",
        "issue_date": "01 MAR 2022",
        "expiry_date": "28 FEB 2032",
        "authority": "MFA-CAPITAL",
        "mrz_line1": "P<ELBPETROV<<VIKTOR<KONSTANTIN<<<<<<<<<<<<<<<",
        "mrz_line2": "7741928343ELB0705141M3202288<<<<<<<<<<<<<<86"
    }
    petrov_visa_data = {
        "name": "VIKTOR KONSTANTIN PETROV",
        "passport_no": "774192834",
        "nationality": "ELB",
        "dob": "14 MAY 2007",
        "issue_date": "05 MAR 2022",
        "expiry_date": "28 FEB 2032"
    }
    # NOTE: ID CARD HAS ALTERED DOB: 14 MAY 2008 (MISMATCH!) and TAMPERED PHOTO
    petrov_id_data = {
        "country": "NATIONAL REGISTRY CARD",
        "id_no": "ELB-44102-9",
        "name": "VIKTOR KONSTANTIN PETROV",
        "dob": "14 MAY 2008",  # MISMATCH!
        "nationality": "ELB",
        "sex": "M",
        "expiry_date": "28 FEB 2032"
    }
    
    draw_passport(assets_dir / "case2_passport.jpg", petrov_passport_data, has_tamper=True)
    draw_visa(assets_dir / "case2_visa.jpg", petrov_visa_data)
    draw_id_card(assets_dir / "case2_id.jpg", petrov_id_data, has_tamper=True)
    draw_live_face(assets_dir / "case2_live_face.jpg", is_suspicious=True)

def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Check if demo officer exists
        officer = db.query(User).filter(User.username == settings.DEMO_OFFICER_USERNAME).first()
        if not officer:
            officer = User(
                username=settings.DEMO_OFFICER_USERNAME,
                hashed_password=get_password_hash(settings.DEMO_OFFICER_PASSWORD),
                full_name=settings.DEMO_OFFICER_NAME,
                role=settings.DEMO_OFFICER_ROLE,
                badge_number="VX-8842"
            )
            db.add(officer)
            db.commit()
            
        # Generate demo assets on disk
        generate_all_seed_assets()
    finally:
        db.close()
