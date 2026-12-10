import csv
import io
import os
from typing import Optional
from fastapi import FastAPI, HTTPException, Query, Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel
from agent import deal_scout_agent
from eoi_db import get_eoi_summary_stats, init_db, list_eoi_submissions
from eoi_generator import OUTPUT_DIR, save_eoi_with_record
from projects_db import get_all_projects
from supabase_client import get_auth_supabase, get_supabase

app = FastAPI(
    title="NIS Deal-Scout API",
    description="AI Investor Matchmaker, EOI Generator & Supabase/SQLite Submission Log for NIS 2026",
    version="1.2.0",
)
bearer = HTTPBearer(auto_error=False)


def current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer)):
    auth_client = get_auth_supabase()
    if not credentials or not auth_client:
        raise HTTPException(status_code=401, detail="Sign in is required.")
    try:
        response = auth_client.auth.get_user(credentials.credentials)
        return response.user
    except Exception:
        raise HTTPException(status_code=401, detail="Your session is invalid or expired.")


def government_user(user=Depends(current_user)):
    if (user.app_metadata or {}).get("role") != "gov":
        raise HTTPException(status_code=403, detail="Government access is required.")
    return user

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    reply: str


class EOIFormRequest(BaseModel):
    project_id: str
    investor_company: str
    investor_country: str
    contact_person: str
    contact_email: str
    proposed_equity_usd_million: float
    partnership_model: str = "Sole Developer / Consortium Lead"


@app.get("/health")
def health_check():
    projects = get_all_projects()
    return {
        "status": "online",
        "summit": "NIS 2026",
        "projects_loaded": len(projects),
        "supabase_configured": get_supabase() is not None,
    }


@app.get("/projects")
def list_all_projects():
    projects = get_all_projects()
    return {"count": len(projects), "projects": [p.model_dump() for p in projects]}


@app.post("/chat", response_model=ChatResponse)
async def chat_with_deal_scout(req: ChatRequest, user=Depends(current_user)):
    try:
        result = await deal_scout_agent.run(req.message)
        return ChatResponse(reply=result.data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/generate-eoi")
def generate_eoi_direct(req: EOIFormRequest, user=Depends(current_user)):
    try:
        record = save_eoi_with_record(
            project_id=req.project_id,
            investor_company=req.investor_company,
            investor_country=req.investor_country,
            contact_person=req.contact_person,
            contact_email=req.contact_email,
            proposed_equity_usd_million=req.proposed_equity_usd_million,
            partnership_model=req.partnership_model,
            source_channel="web_modal",
        )
        return {
            "status": "success",
            "submission": record,
            "filename": record["filename"],
            "download_url": record["download_url"],
        }
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/eois/export-csv")
def export_eois_csv(
    project_id: Optional[str] = Query(default=None),
    limit: int = Query(default=500, ge=1, le=2000),
    user=Depends(government_user),
):
    submissions = list_eoi_submissions(project_id=project_id, limit=limit)
    buffer = io.StringIO()
    fieldnames = [
        "id",
        "created_at",
        "project_id",
        "project_name",
        "modality",
        "approving_authority",
        "investor_company",
        "investor_country",
        "contact_person",
        "contact_email",
        "proposed_equity_usd_million",
        "partnership_model",
        "source_channel",
        "filename",
    ]
    writer = csv.DictWriter(buffer, fieldnames=fieldnames, extrasaction="ignore")
    writer.writeheader()
    for row in submissions:
        writer.writerow(row)

    csv_bytes = ("\ufeff" + buffer.getvalue()).encode("utf-8")
    filter_suffix = f"_{project_id.strip().upper()}" if project_id and project_id.strip() else "_ALL"
    download_name = f"NIS_2026_EOI_Submissions{filter_suffix}.csv"

    return StreamingResponse(
        io.BytesIO(csv_bytes),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="{download_name}"',
            "Access-Control-Expose-Headers": "Content-Disposition",
        },
    )


@app.get("/eois")
def get_eoi_submission_log(
    project_id: Optional[str] = Query(default=None),
    limit: int = Query(default=100, ge=1, le=500),
    user=Depends(government_user),
):
    submissions = list_eoi_submissions(project_id=project_id, limit=limit)
    stats = get_eoi_summary_stats()
    return {
        "stats": stats,
        "count": len(submissions),
        "submissions": submissions,
    }


@app.get("/download-eoi/{filename}")
def download_eoi(filename: str, user=Depends(current_user)):
    safe_name = os.path.basename(filename)
    filepath = os.path.join(OUTPUT_DIR, safe_name)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="EOI document not found.")
    return FileResponse(
        path=filepath,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        filename=safe_name,
    )
