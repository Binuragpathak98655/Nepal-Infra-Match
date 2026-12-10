import os
import sqlite3
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from supabase_client import get_supabase

SQLITE_DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "nis_deal_scout.db")


def get_sqlite_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(SQLITE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Initialize local SQLite fallback table."""
    with get_sqlite_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS eoi_submissions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id TEXT NOT NULL,
                project_name TEXT NOT NULL,
                modality TEXT NOT NULL,
                approving_authority TEXT NOT NULL,
                investor_company TEXT NOT NULL,
                investor_country TEXT NOT NULL,
                contact_person TEXT NOT NULL,
                contact_email TEXT NOT NULL,
                proposed_equity_usd_million REAL NOT NULL,
                partnership_model TEXT NOT NULL,
                source_channel TEXT NOT NULL DEFAULT 'web_modal',
                filename TEXT NOT NULL,
                download_url TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def record_eoi_submission(
    project_id: str,
    project_name: str,
    modality: str,
    approving_authority: str,
    investor_company: str,
    investor_country: str,
    contact_person: str,
    contact_email: str,
    proposed_equity_usd_million: float,
    partnership_model: str,
    filename: str,
    source_channel: str = "web_modal",
) -> Dict[str, Any]:
    """Persist EOI submission in Supabase (if configured) and SQLite fallback."""
    init_db()
    created_at = datetime.now(timezone.utc).isoformat()
    download_url = f"/download-eoi/{filename}"

    payload = {
        "project_id": project_id.upper(),
        "project_name": project_name,
        "modality": modality,
        "approving_authority": approving_authority,
        "investor_company": investor_company,
        "investor_country": investor_country,
        "contact_person": contact_person,
        "contact_email": contact_email,
        "proposed_equity_usd_million": float(proposed_equity_usd_million),
        "partnership_model": partnership_model,
        "source_channel": source_channel,
        "filename": filename,
        "download_url": download_url,
        "created_at": created_at,
    }

    sb = get_supabase()
    if sb is not None:
        try:
            resp = sb.table("eoi_submissions").insert(payload).execute()
            if resp.data:
                return resp.data[0]
        except Exception:
            pass

    with get_sqlite_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO eoi_submissions (
                project_id, project_name, modality, approving_authority,
                investor_company, investor_country, contact_person, contact_email,
                proposed_equity_usd_million, partnership_model, source_channel,
                filename, download_url, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload["project_id"],
                payload["project_name"],
                payload["modality"],
                payload["approving_authority"],
                payload["investor_company"],
                payload["investor_country"],
                payload["contact_person"],
                payload["contact_email"],
                payload["proposed_equity_usd_million"],
                payload["partnership_model"],
                payload["source_channel"],
                payload["filename"],
                payload["download_url"],
                payload["created_at"],
            ),
        )
        conn.commit()
        payload["id"] = cursor.lastrowid

    return payload


def list_eoi_submissions(
    project_id: Optional[str] = None,
    limit: int = 100,
) -> List[Dict[str, Any]]:
    """Retrieve EOI submissions from Supabase or SQLite fallback."""
    init_db()
    safe_limit = max(1, min(limit, 500))

    sb = get_supabase()
    if sb is not None:
        try:
            query = sb.table("eoi_submissions").select("*").order("id", desc=True).limit(safe_limit)
            if project_id and project_id.strip():
                query = query.eq("project_id", project_id.strip().upper())
            resp = query.execute()
            if resp.data is not None:
                return resp.data
        except Exception:
            pass

    with get_sqlite_connection() as conn:
        if project_id and project_id.strip():
            rows = conn.execute(
                """
                SELECT * FROM eoi_submissions
                WHERE UPPER(project_id) = UPPER(?)
                ORDER BY id DESC
                LIMIT ?
                """,
                (project_id.strip(), safe_limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT * FROM eoi_submissions
                ORDER BY id DESC
                LIMIT ?
                """,
                (safe_limit,),
            ).fetchall()

    return [dict(row) for row in rows]


def get_eoi_summary_stats() -> Dict[str, Any]:
    """Compute summary stats across EOI submissions."""
    rows = list_eoi_submissions(limit=500)
    total_eois = len(rows)
    total_equity = round(sum(float(r.get("proposed_equity_usd_million", 0.0)) for r in rows), 2)
    unique_projects = len({str(r.get("project_id", "")).upper() for r in rows if r.get("project_id")})
    countries = len({str(r.get("investor_country", "")).strip().lower() for r in rows if r.get("investor_country")})

    return {
        "total_eois": total_eois,
        "total_equity_usd_million": total_equity,
        "unique_projects_interested": unique_projects,
        "countries_represented": countries,
    }
