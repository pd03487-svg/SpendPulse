from fastapi import APIRouter
from typing import List, Dict, Any

router = APIRouter(prefix="/api/templates", tags=["templates"])

TEMPLATES = [
    {
        "id": "laptop_ml_dev",
        "title": "Laptops for ML & Java Dev",
        "icon": "Laptop",
        "color": "indigo",
        "badge": "Spec & Budget Optimizer",
        "description": "Parse strict RAM requirements (16GB+), dedicated GPUs for CUDA/PyTorch, multi-core compilation speed, and find the best verified deals under ₹70,000.",
        "example_goal": "Find me a laptop under ₹70,000 for Java development and basic machine learning with at least 16 GB RAM",
        "default_safety": "balanced",
        "recommended_steps": 6,
        "category": "laptop"
    },
    {
        "id": "ultrabook_comparison",
        "title": "Ultrabook & MacBook Shootout",
        "icon": "Scale",
        "color": "emerald",
        "badge": "Side-by-Side Matrix",
        "description": "Compare premium thin & light laptops side-by-side on battery life, display color accuracy, thermals, and multi-store pricing.",
        "example_goal": "Compare MacBook Air M3 vs ASUS Zenbook 14 OLED vs Lenovo ThinkPad for programming",
        "default_safety": "balanced",
        "recommended_steps": 6,
        "category": "laptop"
    },
    {
        "id": "anc_headphones",
        "title": "Active Noise Cancelling Audio",
        "icon": "Headphones",
        "color": "cyan",
        "badge": "Audio & ANC Score",
        "description": "Evaluate wireless headphones by noise-cancelling decibel reduction, battery life, mic quality, and verified retailer prices.",
        "example_goal": "Best wireless noise-cancelling headphones under ₹25,000 for work calls and travel",
        "default_safety": "balanced",
        "recommended_steps": 6,
        "category": "headphones"
    },
    {
        "id": "flagship_smartphones",
        "title": "Smartphones & Flagship Deals",
        "icon": "Smartphone",
        "color": "blue",
        "badge": "Camera & Battery Intel",
        "description": "Benchmark camera sensors, battery capacity, fast charging, processor scores, and discover active bank promo codes.",
        "example_goal": "Compare OnePlus 12R vs Samsung Galaxy S23 FE with best camera, display, and battery under ₹45,000",
        "default_safety": "balanced",
        "recommended_steps": 6,
        "category": "smartphone"
    },
    {
        "id": "smart_tv_oled",
        "title": "4K OLED & Gaming TVs",
        "icon": "Tv",
        "color": "purple",
        "badge": "Panel & HDR Benchmarks",
        "description": "Analyze 120Hz refresh rates, HDMI 2.1 ports for PS5/PC gaming, Dolby Vision HDR, and lowest multi-store prices.",
        "example_goal": "Find 55-inch 4K OLED or Mini-LED Smart TVs with 120Hz refresh rate and Dolby Atmos",
        "default_safety": "balanced",
        "recommended_steps": 6,
        "category": "television"
    },
    {
        "id": "ergonomic_workstation",
        "title": "Ergonomic Chairs & Office Gear",
        "icon": "Armchair",
        "color": "amber",
        "badge": "Posture & Comfort",
        "description": "Compare mesh ergonomics, adjustable lumbar support, 3D armrests, and long-session durability under budget.",
        "example_goal": "Best ergonomic high-back full mesh office desk chairs with lumbar support under ₹20,000",
        "default_safety": "balanced",
        "recommended_steps": 6,
        "category": "office_furniture"
    }
]


@router.get("")
async def get_templates():
    return TEMPLATES
