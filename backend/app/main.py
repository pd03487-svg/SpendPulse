import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from app.database import engine, Base
from app.routers import (
    transactions_router,
    categories_router,
    analytics_router,
    reports_router
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SpendPulse API",
    version="1.0.0",
    description="SpendPulse: Personal & Monthly Expense Tracker REST API"
)

# CORS middleware for seamless frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register SpendPulse API routers
app.include_router(transactions_router)
app.include_router(categories_router)
app.include_router(analytics_router)
app.include_router(reports_router)


@app.get("/api/health")
async def health():
    return {"status": "healthy", "service": "SpendPulse Backend"}


# Serve built React Frontend if available
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../frontend/dist"))
if not os.path.exists(frontend_dist):
    frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "../frontend/dist"))

if os.path.exists(frontend_dist):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        file_path = os.path.join(frontend_dist, full_path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(frontend_dist, "index.html"))
else:
    @app.get("/")
    async def root():
        return {
            "app": "SpendPulse API",
            "version": "1.0.0",
            "status": "online",
            "docs": "/docs",
            "description": "Monthly Expense & Income Tracking REST API"
        }


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=True)


