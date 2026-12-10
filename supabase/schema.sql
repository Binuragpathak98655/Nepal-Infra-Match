-- NIS Deal-Scout Supabase PostgreSQL Schema & Seed Data (NIS 2026)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.nis_projects (
    id TEXT PRIMARY KEY,
    sn INTEGER NOT NULL UNIQUE,
    name TEXT NOT NULL,
    sector TEXT NOT NULL,
    location TEXT NOT NULL,
    estimated_cost_npr_billion NUMERIC(12, 2) NOT NULL,
    estimated_cost_usd_million NUMERIC(12, 2) NOT NULL,
    modality TEXT NOT NULL CHECK (modality IN ('PPP with Credit Enhancement', 'HAM', 'PPP')),
    readiness_stage TEXT NOT NULL,
    approving_authority TEXT NOT NULL,
    traffic_demand_risk TEXT NOT NULL CHECK (traffic_demand_risk IN ('Low', 'Medium', 'High')),
    highlights TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.eoi_submissions (
    id BIGSERIAL PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES public.nis_projects(id) ON DELETE RESTRICT,
    project_name TEXT NOT NULL,
    modality TEXT NOT NULL,
    approving_authority TEXT NOT NULL,
    investor_company TEXT NOT NULL,
    investor_country TEXT NOT NULL,
    contact_person TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    proposed_equity_usd_million NUMERIC(12, 2) NOT NULL CHECK (proposed_equity_usd_million > 0),
    partnership_model TEXT NOT NULL,
    source_channel TEXT NOT NULL DEFAULT 'web_modal' CHECK (source_channel IN ('web_modal', 'ai_agent')),
    filename TEXT NOT NULL,
    download_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_eoi_submissions_project_id ON public.eoi_submissions(project_id);
CREATE INDEX IF NOT EXISTS idx_eoi_submissions_created_at ON public.eoi_submissions(created_at DESC);

CREATE OR REPLACE VIEW public.eoi_summary_stats WITH (security_invoker = true) AS
SELECT
    COUNT(*)::INTEGER AS total_eois,
    COALESCE(ROUND(SUM(proposed_equity_usd_million)::NUMERIC, 2), 0.0)::NUMERIC(14, 2) AS total_equity_usd_million,
    COUNT(DISTINCT project_id)::INTEGER AS unique_projects_interested,
    COUNT(DISTINCT investor_country)::INTEGER AS countries_represented
FROM public.eoi_submissions;

ALTER TABLE public.nis_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eoi_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read access to NIS projects" ON public.nis_projects;
CREATE POLICY "Public read access to NIS projects"
    ON public.nis_projects FOR SELECT TO anon, authenticated
    USING (true);
GRANT SELECT ON public.nis_projects TO anon, authenticated;

-- No direct client policies on EOI data. The server uses its service key after
-- validating the caller and applying the user/government API authorization.

INSERT INTO public.nis_projects (
    id, sn, name, sector, location,
    estimated_cost_npr_billion, estimated_cost_usd_million,
    modality, readiness_stage, approving_authority,
    traffic_demand_risk, highlights
) VALUES
('NIS-01', 1, 'Nijgadh International Airport', 'Transport', 'Bara (Madhesh Province)', 162.00, 1062.30, 'PPP with Credit Enhancement', 'Site & Feasibility Stage', 'Office of the Investment Board Nepal (OIBN)', 'High', 'Planned second international airport hub with credit-enhancement and multi-agency coordination support.'),
('NIS-02', 2, 'Majhimtar–Shaktikhor Tunnel & Mixed City', 'Mixed', 'Dhading / Chitwan (Central Block C2)', 250.00, 1639.30, 'PPP with Credit Enhancement', 'Concept & Corridor Planning', 'Office of the Investment Board Nepal (OIBN)', 'Medium', 'Integrated tunnel and mixed-use urban/transport corridor linking strategic central routes.'),
('NIS-03', 3, 'Shaktikhor Industrial Park', 'Industry', 'Chitwan (Central Block C2)', 40.50, 265.60, 'PPP with Credit Enhancement', 'Master Plan & Zoning Stage', 'Office of the Investment Board Nepal (OIBN)', 'Low', 'Industrial estate in Chitwan with credit enhancement and domestic/institutional investor interest.'),
('NIS-04', 4, 'Upper Arun Hydroelectric Project', 'Energy', 'Sankhuwasabha (Koshi Province)', 208.00, 1363.90, 'PPP with Credit Enhancement', 'Advanced Pre-Construction', 'Office of the Investment Board Nepal (OIBN)', 'Low', '1,063 MW flagship hydropower scheme offered with credit-enhancement and off-take structuring.'),
('NIS-05', 5, 'Global Convention & Digital Hub, Bhrikutimandap', 'Urban', 'Kathmandu (Bagmati Province)', 50.00, 327.90, 'PPP with Credit Enhancement', 'Re-evaluation / Dropped Pre-Summit', 'Office of the Investment Board Nepal (OIBN)', 'Medium', 'Flagship urban convention and digital complex proposal (pulled from active summit lineup right before launch).'),
('NIS-06', 6, 'Chandragiri–Chitlang–Palung–Chitwan Expressway', 'Transport', 'Kathmandu – Makwanpur – Chitwan (Central Block)', 221.12, 1450.00, 'HAM', 'Feasibility / Alignment Stage', 'Office of the Investment Board Nepal (OIBN)', 'Low', 'Major expressway corridor under Hybrid Annuity Model with state construction share and availability payments.'),
('NIS-07', 7, 'Karnali HVAC Transmission Line', 'Energy', 'Karnali Corridor', 25.00, 163.90, 'PPP with Credit Enhancement', 'Grid & Alignment Study', 'Office of the Investment Board Nepal (OIBN)', 'Low', '400 kV high-voltage alternating current evacuation corridor for Karnali hydropower generation.'),
('NIS-08', 8, 'Bheri HVAC Transmission Line', 'Energy', 'Bheri Corridor', 25.00, 163.90, 'PPP with Credit Enhancement', 'Grid & Alignment Study', 'Office of the Investment Board Nepal (OIBN)', 'Low', '400 kV transmission corridor to evacuate Bheri basin power and strengthen national grid transfer.'),
('NIS-09', 9, 'Naubasta Industrial Park', 'Industry', 'Banke (Western Block W5)', 10.00, 65.60, 'PPP with Credit Enhancement', 'Development & Facilitation Stage', 'Office of the Investment Board Nepal (OIBN)', 'Low', 'Western regional industrial park structured with PPP credit enhancement to attract manufacturing.'),
('NIS-10', 10, 'Kohalpur–Surkhet Expressway', 'Transport', 'Banke – Surkhet (Western Block W3)', 67.50, 442.60, 'HAM', 'Corridor Preparation', 'Ministry of Infrastructure Development / OIBN', 'Low', 'Expressway connecting Terai logistics to Karnali provincial capital under Hybrid Annuity Model.'),
('NIS-11', 11, 'Daunne Tunnel Road', 'Transport', 'Nawalparasi (Central Block C3)', 10.80, 70.80, 'HAM', 'Feasibility Ready', 'Ministry of Infrastructure Development / OIBN', 'Low', 'Bypasses landslide-prone Daunne stretch on East-West Highway under HAM annuity structure.'),
('NIS-12', 12, 'Dudhkoshi Storage Hydro Project', 'Energy', 'Khotang / Okhaldhunga (Eastern Block E3)', 381.25, 2500.00, 'PPP with Credit Enhancement', 'Detailed Design Final', 'Office of the Investment Board Nepal (OIBN)', 'Low', 'Large storage hydropower project supporting dry-season peaking power and cross-border electricity trade.'),
('NIS-13', 13, 'Maheshphat Satellite IT City', 'Urban', 'Dhading (Central Block C1)', 55.00, 360.70, 'PPP with Credit Enhancement', 'Urban Master Plan Stage', 'Office of the Investment Board Nepal (OIBN)', 'Medium', 'Satellite IT and technology township near Kathmandu Valley with gigabit connectivity and PPP support.'),
('NIS-14', 14, 'Chhahare Satellite Logistics City', 'Urban', 'Nuwakot / Kathmandu North Corridor', 50.00, 327.90, 'PPP with Credit Enhancement', 'Planning & Feasibility Stage', 'Office of the Investment Board Nepal (OIBN)', 'Medium', 'Freight, warehousing, and cross-border logistics hub structured with credit enhancement.'),
('NIS-15', 15, 'Tamor Storage Hydroelectric Project', 'Energy', 'Taplejung / Panchthar (Eastern Block)', 200.00, 1311.50, 'PPP with Credit Enhancement', 'Feasibility & Structuring Stage', 'Office of the Investment Board Nepal (OIBN)', 'Low', 'Major eastern storage hydropower project providing dispatchable seasonal energy and grid balancing.'),
('NIS-16', 16, 'AI Data Center Project (Rolwaling / Manang)', 'Tech Infra', 'Dolakha & Manang (Himali Block H7)', 50.00, 327.90, 'PPP with Credit Enhancement', 'Dual-Site Feasibility Stage', 'Office of the Investment Board Nepal (OIBN)', 'Medium', 'High-altitude renewable-powered AI data center leveraging cold climate and hydro generation.'),
('NIS-17', 17, 'Mustang Integrated Apple Farming & Processing', 'Agriculture', 'Mustang (Gandaki Province)', 30.00, 196.70, 'PPP', 'Provincial Project Proposal', 'Gandaki Province / OIBN Facilitation', 'Medium', 'Commercial orchard expansion, cold-chain storage, and value-added apple processing facility.'),
('NIS-18', 18, 'Manedovan Eco-Town', 'Urban', 'Bagmati / Central Corridor', 45.00, 295.10, 'PPP', 'Concept & Master Planning', 'Ministry of Urban Development / OIBN', 'Medium', 'Planned sustainable eco-township emphasizing green urban planning and integrated services.'),
('NIS-19', 19, 'Budhigandaki Multipurpose Project', 'Multipurpose', 'Gorkha / Dhading', 400.00, 2623.00, 'PPP with Credit Enhancement', 'DPR Ready', 'Office of the Investment Board Nepal (OIBN)', 'Low', 'Basin-scale multipurpose storage project combining hydropower, irrigation, flood control, and regional development.'),
('NIS-20', 20, 'Dhaubadi Iron Extraction & Factory', 'Industry', 'Nawalpur (Central Block C3)', 51.25, 336.10, 'PPP', 'Exploration & Feasibility Stage', 'Office of the Investment Board Nepal (OIBN)', 'Medium', 'Domestic iron ore extraction and processing plant aimed at import substitution in steel/metallurgy.'),
('NIS-21', 21, 'Butwal–Pokhara Expressway', 'Transport', 'Rupandehi – Kaski (Central Block C5)', 80.00, 524.60, 'HAM', 'Corridor & Feasibility Stage', 'Ministry of Infrastructure Development / OIBN', 'Low', 'High-speed highway linking Terai economic hubs with Pokhara under the Hybrid Annuity Model.'),
('NIS-22', 22, 'Dharan–Leuti Tunnel Road', 'Transport', 'Sunsari – Dhankuta (Eastern Block E2)', 6.75, 44.30, 'HAM', 'Feasibility Ready', 'Ministry of Infrastructure Development / OIBN', 'Low', 'Strategic hill-road tunnel in Koshi Province structured under HAM with multi-year annuity backing.')
ON CONFLICT (id) DO NOTHING;
