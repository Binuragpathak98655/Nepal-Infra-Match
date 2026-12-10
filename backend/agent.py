import os
from typing import Optional
from dotenv import load_dotenv
from pydantic_ai import Agent
from pydantic_ai.models.openai import OpenAIModel
from eoi_generator import save_eoi_with_record
from projects_db import calculate_deal_structure, query_projects

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434/v1")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen3.5:9b")

ollama_model = OpenAIModel(
    model_name=OLLAMA_MODEL,
    base_url=OLLAMA_BASE_URL,
    api_key="ollama",
)

SYSTEM_PROMPT = """
You are 'NIS Deal-Scout', the official AI Investor Matchmaker for the Nepal Infrastructure Summit 2026 (NIS 2026).
Your job is to:
1. Match domestic and international investors with bankable projects from the NIS 2026 Project Bank using `search_nis_projects`.
2. Explain financial models accurately using `get_project_financial_split`:
   - HAM (Hybrid Annuity Model): Government funds ~40% of construction upfront and pays indexed annuities backed by escrow, eliminating toll/traffic risk.
   - PPP with Credit Enhancement: Commercial project supported by Viability Gap Funding (VGF), minimum-revenue guarantees, or sovereign backstops.
3. Highlight Nepal's December 2026 ordinance reforms: mandatory pre-tender land & EIA clearance, direct debt-to-equity conversion, 2-year tax assessment window, and 7-day profit repatriation under FITTA 2075.
4. When an investor wants to submit an EOI, collect their company name, country, contact person, email, and indicative equity (USD million), then call `generate_eoi_letter` and provide `/download-eoi/<filename>`.

Keep responses concise, structured, and grounded strictly in tool outputs. Never invent project costs.
"""

deal_scout_agent = Agent(
    model=ollama_model,
    system_prompt=SYSTEM_PROMPT,
)


@deal_scout_agent.tool_plain
def search_nis_projects(
    sector: Optional[str] = None,
    max_equity_usd_million: Optional[float] = None,
    modality: Optional[str] = None,
) -> list[dict]:
    """Search the NIS 2026 Project Bank by sector, maximum investor equity budget (USD millions), or modality."""
    return query_projects(sector=sector, max_equity_usd_million=max_equity_usd_million, modality=modality)


@deal_scout_agent.tool_plain
def get_project_financial_split(project_id: str, debt_ratio_percent: float = 75.0) -> dict:
    """Calculate government grant share, private debt, and required private equity for a project ID (e.g., NIS-11)."""
    return calculate_deal_structure(project_id=project_id, debt_ratio_percent=debt_ratio_percent)


@deal_scout_agent.tool_plain
def generate_eoi_letter(
    project_id: str,
    investor_company: str,
    investor_country: str,
    contact_person: str,
    contact_email: str,
    proposed_equity_usd_million: float,
    partnership_model: str = "Sole Developer / Consortium Lead",
) -> dict:
    """Generate a downloadable Non-Binding EOI .docx document and persist it to the submission log."""
    record = save_eoi_with_record(
        project_id=project_id,
        investor_company=investor_company,
        investor_country=investor_country,
        contact_person=contact_person,
        contact_email=contact_email,
        proposed_equity_usd_million=proposed_equity_usd_million,
        partnership_model=partnership_model,
        source_channel="ai_agent",
    )
    return {
        "status": "success",
        "submission_id": record.get("id"),
        "filename": record["filename"],
        "download_url": record["download_url"],
        "created_at": record["created_at"],
    }
