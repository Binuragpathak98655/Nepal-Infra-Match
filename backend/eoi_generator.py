import os
from datetime import datetime
from docx import Document
from docx.shared import Pt
from eoi_db import record_eoi_submission
from projects_db import get_all_projects

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "generated_eois")
os.makedirs(OUTPUT_DIR, exist_ok=True)


def create_eoi_docx(
    project_id: str,
    investor_company: str,
    investor_country: str,
    contact_person: str,
    contact_email: str,
    proposed_equity_usd_million: float,
    partnership_model: str = "Sole Developer / Consortium Lead",
) -> str:
    """Generate a formal Non-Binding EOI .docx document and return its filename."""
    projects = get_all_projects()
    project = next((p for p in projects if p.id.upper() == project_id.upper()), None)
    if not project:
        raise ValueError(f"Unknown project ID: {project_id}")

    doc = Document()
    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(11)

    doc.add_heading("NON-BINDING EXPRESSION OF INTEREST (EOI)", level=1)
    subtitle = doc.add_paragraph(
        "Nepal Infrastructure Summit 2026 (NIS 2026) — Project Bank Submission\n"
        f"Date: {datetime.now().strftime('%B %d, %Y')}"
    )
    subtitle.runs[0].italic = True

    doc.add_paragraph(
        f"To:\nThe Chief Executive Officer / Focal Desk\n{project.approving_authority}\n"
        "C/O Nepal Infrastructure Summit 2026 Secretariat (MoID / CNI / FCAN)\nKathmandu, Nepal"
    )

    doc.add_paragraph(f"Subject: Non-Binding Expression of Interest for {project.name} ({project.id})")

    doc.add_paragraph(
        f"Dear Sir/Madam,\n\n"
        f"Following the showcase of bankable infrastructure opportunities at the Sixth Nepal Infrastructure "
        f"Summit 2026 (NIS 2026), {investor_company} (incorporated in {investor_country}) formally submits "
        f"this Non-Binding Expression of Interest to evaluate, develop, and finance the {project.name} "
        f"located in {project.location}."
    )

    table = doc.add_table(rows=8, cols=2)
    table.style = "Table Grid"
    rows_data = [
        ("Project Name & Code", f"{project.name} ({project.id})"),
        ("Sector & Location", f"{project.sector} — {project.location}"),
        ("Estimated Project Cost", f"NPR {project.estimated_cost_npr_billion} Billion (~USD {project.estimated_cost_usd_million} Million)"),
        ("Proposed Modality", project.modality),
        ("Applicant Entity", f"{investor_company} ({investor_country})"),
        ("Participation Structure", partnership_model),
        ("Indicative Equity Commitment", f"USD {proposed_equity_usd_million} Million"),
        ("Authorized Contact", f"{contact_person} ({contact_email})"),
    ]
    for idx, (label, val) in enumerate(rows_data):
        table.cell(idx, 0).text = label
        table.cell(idx, 1).text = val

    doc.add_paragraph(
        "\nRegulatory & Facilitation Acknowledgment:\n"
        "We note the Government of Nepal's recent legal reforms guaranteeing pre-tender land and EIA clearance, "
        "single-window facilitation, and 7-day dividend/debt-service repatriation under FITTA 2075. "
        "We kindly request access to the Detailed Project Report (DPR) / Feasibility Data Room and a technical "
        "consultation slot with the assigned project focal team.\n\n"
        "This Expression of Interest is non-binding and subject to formal due diligence and board approval.\n\n"
        "Sincerely,\n"
        f"{contact_person}\n"
        f"For and on behalf of {investor_company}"
    )

    safe_company = "".join(c if c.isalnum() else "_" for c in investor_company)[:25]
    filename = f"EOI_{project.id}_{safe_company}.docx"
    filepath = os.path.join(OUTPUT_DIR, filename)
    doc.save(filepath)
    return filename


def save_eoi_with_record(
    project_id: str,
    investor_company: str,
    investor_country: str,
    contact_person: str,
    contact_email: str,
    proposed_equity_usd_million: float,
    partnership_model: str = "Sole Developer / Consortium Lead",
    source_channel: str = "web_modal",
) -> dict:
    """Generate the .docx EOI and record it in Supabase/SQLite."""
    projects = get_all_projects()
    project = next((p for p in projects if p.id.upper() == project_id.upper()), None)
    if not project:
        raise ValueError(f"Unknown project ID: {project_id}")

    filename = create_eoi_docx(
        project_id=project.id,
        investor_company=investor_company,
        investor_country=investor_country,
        contact_person=contact_person,
        contact_email=contact_email,
        proposed_equity_usd_million=proposed_equity_usd_million,
        partnership_model=partnership_model,
    )

    return record_eoi_submission(
        project_id=project.id,
        project_name=project.name,
        modality=project.modality,
        approving_authority=project.approving_authority,
        investor_company=investor_company,
        investor_country=investor_country,
        contact_person=contact_person,
        contact_email=contact_email,
        proposed_equity_usd_million=proposed_equity_usd_million,
        partnership_model=partnership_model,
        filename=filename,
        source_channel=source_channel,
    )
