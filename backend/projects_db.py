from typing import List, Optional
from pydantic import BaseModel
from supabase_client import get_supabase


class NISProject(BaseModel):
    id: str
    sn: int
    name: str
    sector: str
    location: str
    estimated_cost_npr_billion: float
    estimated_cost_usd_million: float
    modality: str
    readiness_stage: str
    approving_authority: str
    traffic_demand_risk: str
    highlights: str


USD_TO_NPR = 152.5

NIS_2026_PROJECTS: List[NISProject] = [
    NISProject(id="NIS-01", sn=1, name="Nijgadh International Airport", sector="Transport", location="Bara (Madhesh Province)", estimated_cost_npr_billion=162.0, estimated_cost_usd_million=1062.3, modality="PPP with Credit Enhancement", readiness_stage="Site & Feasibility Stage", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="High", highlights="Planned second international airport hub with credit-enhancement and multi-agency coordination support."),
    NISProject(id="NIS-02", sn=2, name="Majhimtar–Shaktikhor Tunnel & Mixed City", sector="Mixed", location="Dhading / Chitwan (Central Block C2)", estimated_cost_npr_billion=250.0, estimated_cost_usd_million=1639.3, modality="PPP with Credit Enhancement", readiness_stage="Concept & Corridor Planning", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Medium", highlights="Integrated tunnel and mixed-use urban/transport corridor linking strategic central routes."),
    NISProject(id="NIS-03", sn=3, name="Shaktikhor Industrial Park", sector="Industry", location="Chitwan (Central Block C2)", estimated_cost_npr_billion=40.5, estimated_cost_usd_million=265.6, modality="PPP with Credit Enhancement", readiness_stage="Master Plan & Zoning Stage", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Low", highlights="Industrial estate in Chitwan with credit enhancement and domestic/institutional investor interest."),
    NISProject(id="NIS-04", sn=4, name="Upper Arun Hydroelectric Project", sector="Energy", location="Sankhuwasabha (Koshi Province)", estimated_cost_npr_billion=208.0, estimated_cost_usd_million=1363.9, modality="PPP with Credit Enhancement", readiness_stage="Advanced Pre-Construction", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Low", highlights="1,063 MW flagship hydropower scheme offered with credit-enhancement and off-take structuring."),
    NISProject(id="NIS-05", sn=5, name="Global Convention & Digital Hub, Bhrikutimandap", sector="Urban", location="Kathmandu (Bagmati Province)", estimated_cost_npr_billion=50.0, estimated_cost_usd_million=327.9, modality="PPP with Credit Enhancement", readiness_stage="Re-evaluation / Dropped Pre-Summit", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Medium", highlights="Flagship urban convention and digital complex proposal (pulled from active summit lineup right before launch)."),
    NISProject(id="NIS-06", sn=6, name="Chandragiri–Chitlang–Palung–Chitwan Expressway", sector="Transport", location="Kathmandu – Makwanpur – Chitwan (Central Block)", estimated_cost_npr_billion=221.12, estimated_cost_usd_million=1450.0, modality="HAM", readiness_stage="Feasibility / Alignment Stage", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Low", highlights="Major expressway corridor under Hybrid Annuity Model with state construction share and availability payments."),
    NISProject(id="NIS-07", sn=7, name="Karnali HVAC Transmission Line", sector="Energy", location="Karnali Corridor", estimated_cost_npr_billion=25.0, estimated_cost_usd_million=163.9, modality="PPP with Credit Enhancement", readiness_stage="Grid & Alignment Study", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Low", highlights="400 kV high-voltage alternating current evacuation corridor for Karnali hydropower generation."),
    NISProject(id="NIS-08", sn=8, name="Bheri HVAC Transmission Line", sector="Energy", location="Bheri Corridor", estimated_cost_npr_billion=25.0, estimated_cost_usd_million=163.9, modality="PPP with Credit Enhancement", readiness_stage="Grid & Alignment Study", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Low", highlights="400 kV transmission corridor to evacuate Bheri basin power and strengthen national grid transfer."),
    NISProject(id="NIS-09", sn=9, name="Naubasta Industrial Park", sector="Industry", location="Banke (Western Block W5)", estimated_cost_npr_billion=10.0, estimated_cost_usd_million=65.6, modality="PPP with Credit Enhancement", readiness_stage="Development & Facilitation Stage", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Low", highlights="Western regional industrial park structured with PPP credit enhancement to attract manufacturing."),
    NISProject(id="NIS-10", sn=10, name="Kohalpur–Surkhet Expressway", sector="Transport", location="Banke – Surkhet (Western Block W3)", estimated_cost_npr_billion=67.5, estimated_cost_usd_million=442.6, modality="HAM", readiness_stage="Corridor Preparation", approving_authority="Ministry of Infrastructure Development / OIBN", traffic_demand_risk="Low", highlights="Expressway connecting Terai logistics to Karnali provincial capital under Hybrid Annuity Model."),
    NISProject(id="NIS-11", sn=11, name="Daunne Tunnel Road", sector="Transport", location="Nawalparasi (Central Block C3)", estimated_cost_npr_billion=10.8, estimated_cost_usd_million=70.8, modality="HAM", readiness_stage="Feasibility Ready", approving_authority="Ministry of Infrastructure Development / OIBN", traffic_demand_risk="Low", highlights="Bypasses landslide-prone Daunne stretch on East-West Highway under HAM annuity structure."),
    NISProject(id="NIS-12", sn=12, name="Dudhkoshi Storage Hydro Project", sector="Energy", location="Khotang / Okhaldhunga (Eastern Block E3)", estimated_cost_npr_billion=381.25, estimated_cost_usd_million=2500.0, modality="PPP with Credit Enhancement", readiness_stage="Detailed Design Final", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Low", highlights="Large storage hydropower project supporting dry-season peaking power and cross-border electricity trade."),
    NISProject(id="NIS-13", sn=13, name="Maheshphat Satellite IT City", sector="Urban", location="Dhading (Central Block C1)", estimated_cost_npr_billion=55.0, estimated_cost_usd_million=360.7, modality="PPP with Credit Enhancement", readiness_stage="Urban Master Plan Stage", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Medium", highlights="Satellite IT and technology township near Kathmandu Valley with gigabit connectivity and PPP support."),
    NISProject(id="NIS-14", sn=14, name="Chhahare Satellite Logistics City", sector="Urban", location="Nuwakot / Kathmandu North Corridor", estimated_cost_npr_billion=50.0, estimated_cost_usd_million=327.9, modality="PPP with Credit Enhancement", readiness_stage="Planning & Feasibility Stage", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Medium", highlights="Freight, warehousing, and cross-border logistics hub structured with credit enhancement."),
    NISProject(id="NIS-15", sn=15, name="Tamor Storage Hydroelectric Project", sector="Energy", location="Taplejung / Panchthar (Eastern Block)", estimated_cost_npr_billion=200.0, estimated_cost_usd_million=1311.5, modality="PPP with Credit Enhancement", readiness_stage="Feasibility & Structuring Stage", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Low", highlights="Major eastern storage hydropower project providing dispatchable seasonal energy and grid balancing."),
    NISProject(id="NIS-16", sn=16, name="AI Data Center Project (Rolwaling / Manang)", sector="Tech Infra", location="Dolakha & Manang (Himali Block H7)", estimated_cost_npr_billion=50.0, estimated_cost_usd_million=327.9, modality="PPP with Credit Enhancement", readiness_stage="Dual-Site Feasibility Stage", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Medium", highlights="High-altitude renewable-powered AI data center leveraging cold climate and hydro generation."),
    NISProject(id="NIS-17", sn=17, name="Mustang Integrated Apple Farming & Processing", sector="Agriculture", location="Mustang (Gandaki Province)", estimated_cost_npr_billion=30.0, estimated_cost_usd_million=196.7, modality="PPP", readiness_stage="Provincial Project Proposal", approving_authority="Gandaki Province / OIBN Facilitation", traffic_demand_risk="Medium", highlights="Commercial orchard expansion, cold-chain storage, and value-added apple processing facility."),
    NISProject(id="NIS-18", sn=18, name="Manedovan Eco-Town", sector="Urban", location="Bagmati / Central Corridor", estimated_cost_npr_billion=45.0, estimated_cost_usd_million=295.1, modality="PPP", readiness_stage="Concept & Master Planning", approving_authority="Ministry of Urban Development / OIBN", traffic_demand_risk="Medium", highlights="Planned sustainable eco-township emphasizing green urban planning and integrated services."),
    NISProject(id="NIS-19", sn=19, name="Budhigandaki Multipurpose Project", sector="Multipurpose", location="Gorkha / Dhading", estimated_cost_npr_billion=400.0, estimated_cost_usd_million=2623.0, modality="PPP with Credit Enhancement", readiness_stage="DPR Ready", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Low", highlights="Basin-scale multipurpose storage project combining hydropower, irrigation, flood control, and regional development."),
    NISProject(id="NIS-20", sn=20, name="Dhaubadi Iron Extraction & Factory", sector="Industry", location="Nawalpur (Central Block C3)", estimated_cost_npr_billion=51.25, estimated_cost_usd_million=336.1, modality="PPP", readiness_stage="Exploration & Feasibility Stage", approving_authority="Office of the Investment Board Nepal (OIBN)", traffic_demand_risk="Medium", highlights="Domestic iron ore extraction and processing plant aimed at import substitution in steel/metallurgy."),
    NISProject(id="NIS-21", sn=21, name="Butwal–Pokhara Expressway", sector="Transport", location="Rupandehi – Kaski (Central Block C5)", estimated_cost_npr_billion=80.0, estimated_cost_usd_million=524.6, modality="HAM", readiness_stage="Corridor & Feasibility Stage", approving_authority="Ministry of Infrastructure Development / OIBN", traffic_demand_risk="Low", highlights="High-speed highway linking Terai economic hubs with Pokhara under the Hybrid Annuity Model."),
    NISProject(id="NIS-22", sn=22, name="Dharan–Leuti Tunnel Road", sector="Transport", location="Sunsari – Dhankuta (Eastern Block E2)", estimated_cost_npr_billion=6.75, estimated_cost_usd_million=44.3, modality="HAM", readiness_stage="Feasibility Ready", approving_authority="Ministry of Infrastructure Development / OIBN", traffic_demand_risk="Low", highlights="Strategic hill-road tunnel in Koshi Province structured under HAM with multi-year annuity backing."),
]


def get_all_projects() -> List[NISProject]:
    """Fetch projects from Supabase nis_projects if configured, falling back to local seed list."""
    sb = get_supabase()
    if sb is not None:
        try:
            resp = sb.table("nis_projects").select("*").order("sn").execute()
            if resp.data:
                return [
                    NISProject(
                        id=row["id"],
                        sn=int(row["sn"]),
                        name=row["name"],
                        sector=row["sector"],
                        location=row["location"],
                        estimated_cost_npr_billion=float(row["estimated_cost_npr_billion"]),
                        estimated_cost_usd_million=float(row["estimated_cost_usd_million"]),
                        modality=row["modality"],
                        readiness_stage=row["readiness_stage"],
                        approving_authority=row["approving_authority"],
                        traffic_demand_risk=row["traffic_demand_risk"],
                        highlights=row["highlights"],
                    )
                    for row in resp.data
                ]
        except Exception:
            pass
    return NIS_2026_PROJECTS


def query_projects(
    sector: Optional[str] = None,
    max_equity_usd_million: Optional[float] = None,
    modality: Optional[str] = None,
) -> List[dict]:
    """Filter NIS 2026 core projects based on sector, maximum equity budget (USD M), and modality."""
    projects = get_all_projects()
    results = []
    for p in projects:
        if sector and sector.lower() not in p.sector.lower() and sector.lower() not in p.name.lower():
            continue
        if modality and modality.lower() not in p.modality.lower():
            continue

        equity_ratio = 0.18 if "HAM" in p.modality else 0.25
        est_equity_usd = round(p.estimated_cost_usd_million * equity_ratio, 2)

        if max_equity_usd_million is not None and est_equity_usd > max_equity_usd_million:
            continue

        item = p.model_dump()
        item["estimated_required_equity_usd_million"] = est_equity_usd
        results.append(item)

    return results


def calculate_deal_structure(project_id: str, debt_ratio_percent: float = 75.0) -> dict:
    """Compute indicative capital structure for any of the 22 NIS 2026 projects."""
    projects = get_all_projects()
    project = next((p for p in projects if p.id.upper() == project_id.upper()), None)
    if not project:
        return {"error": f"Project ID '{project_id}' not found."}

    total_npr = project.estimated_cost_npr_billion
    total_usd = project.estimated_cost_usd_million

    if "HAM" in project.modality:
        govt_grant_npr = round(total_npr * 0.40, 2)
        private_capex_npr = round(total_npr - govt_grant_npr, 2)
    else:
        govt_grant_npr = 0.0
        private_capex_npr = total_npr

    private_debt_npr = round(private_capex_npr * (debt_ratio_percent / 100.0), 2)
    private_equity_npr = round(private_capex_npr - private_debt_npr, 2)

    return {
        "project_id": project.id,
        "project_name": project.name,
        "modality": project.modality,
        "total_cost_npr_billion": total_npr,
        "total_cost_usd_million": total_usd,
        "govt_upfront_construction_support_npr_billion": govt_grant_npr,
        "private_debt_npr_billion": private_debt_npr,
        "private_equity_npr_billion": private_equity_npr,
        "private_equity_usd_million": round((private_equity_npr * 1000) / USD_TO_NPR, 2),
        "repatriation_timeline": "7 working days under amended FITTA 2075",
        "approving_authority": project.approving_authority,
    }
