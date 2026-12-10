import React, { useState, useEffect, useRef } from 'react';
import {
  Building2,
  Send,
  FileDown,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
  MapPin,
  Landmark,
  CheckCircle2,
  Loader2,
  AlertCircle,
  X,
  ClipboardList,
  RefreshCw,
  Globe2,
  DollarSign,
  FolderCheck,
} from 'lucide-react';
import { authConfigured, signIn, signOut, signUp, supabase } from './supabaseAuth';

const API_BASE = 'http://localhost:8000';
const apiFetch = (session, input, init = {}) => fetch(input, {
  ...init,
  headers: { ...(init.headers || {}), ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}) },
});

function DealScoutApp({ session, onSignOut, isGovernment }) {
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [selectedSector, setSelectedSector] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [backendError, setBackendError] = useState(null);

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Welcome to **NIS Deal-Scout** for the Nepal Infrastructure Summit 2026. Browse all 22 core projects on the left, click **Draft EOI** on any card to generate an official submission form, or inspect all recorded submissions in the **EOI Admin Log**.',
      eoiFile: null,
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const [eoiModalProject, setEoiModalProject] = useState(null);
  const [eoiForm, setEoiForm] = useState({
    investor_company: '',
    investor_country: '',
    contact_person: '',
    contact_email: '',
    proposed_equity_usd_million: '',
    partnership_model: 'Sole Developer / Consortium Lead',
  });
  const [isGeneratingEoi, setIsGeneratingEoi] = useState(false);
  const [eoiModalError, setEoiModalError] = useState(null);

  const [isAdminLogOpen, setIsAdminLogOpen] = useState(isGovernment && window.location.pathname === '/admin');
  const [eoiLogs, setEoiLogs] = useState([]);
  const [eoiStats, setEoiStats] = useState({
    total_eois: 0,
    total_equity_usd_million: 0,
    unique_projects_interested: 0,
    countries_represented: 0,
  });
  const [adminProjectFilter, setAdminProjectFilter] = useState('');
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [isExportingCsv, setIsExportingCsv] = useState(false);
  const [adminLogError, setAdminLogError] = useState(null);

  const chatEndRef = useRef(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetch(`${API_BASE}/projects`);
        if (!res.ok) throw new Error('Failed to fetch NIS 2026 Project Bank');
        const data = await res.json();
        setProjects(data.projects || []);
        setFilteredProjects(data.projects || []);
      } catch (err) {
        setBackendError(
          'Cannot reach NIS Deal-Scout FastAPI server at http://localhost:8000. Ensure uvicorn is running.'
        );
      } finally {
        setLoadingProjects(false);
      }
    };
    fetchProjects();
  }, []);

  useEffect(() => {
    let list = projects;
    if (selectedSector !== 'All') {
      list = list.filter((p) =>
        p.sector.toLowerCase().includes(selectedSector.toLowerCase())
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.modality.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q)
      );
    }
    setFilteredProjects(list);
  }, [selectedSector, searchQuery, projects]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const fetchEoiLogs = async (projectFilter = adminProjectFilter) => {
    setLoadingLogs(true);
    setAdminLogError(null);
    try {
      const url = new URL(`${API_BASE}/eois`);
      if (projectFilter.trim()) {
        url.searchParams.set('project_id', projectFilter.trim());
      }
      const res = await apiFetch(session, url.toString());
      if (!res.ok) throw new Error(`Failed to load EOI logs (${res.status})`);
      const data = await res.json();
      setEoiLogs(data.submissions || []);
      if (data.stats) setEoiStats(data.stats);
    } catch (err) {
      setAdminLogError(err.message);
    } finally {
      setLoadingLogs(false);
    }
  };

  const downloadDocument = async (path, filename) => {
    const response = await apiFetch(session, `${API_BASE}${path}`);
    if (!response.ok) throw new Error('Could not download this EOI document.');
    const objectUrl = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = objectUrl; link.download = filename;
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(objectUrl);
  };

  const handleExportCsv = async () => {
    if (isExportingCsv) return;
    setIsExportingCsv(true);
    setAdminLogError(null);
    try {
      const url = new URL(`${API_BASE}/eois/export-csv`);
      if (adminProjectFilter.trim()) {
        url.searchParams.set('project_id', adminProjectFilter.trim());
      }
      const res = await apiFetch(session, url.toString());
      if (!res.ok) throw new Error(`CSV export failed (${res.status})`);
      const blob = await res.blob();
      const suffix = adminProjectFilter.trim()
        ? `_${adminProjectFilter.trim().toUpperCase()}`
        : '_ALL';
      const fallbackName = `NIS_2026_EOI_Submissions${suffix}.csv`;
      const disposition = res.headers.get('Content-Disposition') || '';
      const nameMatch = disposition.match(/filename="?([^";]+)"?/i);
      const filename = nameMatch ? nameMatch[1] : fallbackName;

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      setAdminLogError(err.message);
    } finally {
      setIsExportingCsv(false);
    }
  };

  const openAdminLog = () => {
    if (!isGovernment) return;
    window.history.pushState({}, '', '/admin');
    setIsAdminLogOpen(true);
    fetchEoiLogs(adminProjectFilter);
  };

  const extractEoiFilename = (text) => {
    const match = text.match(/\/download-eoi\/([A-Za-z0-9_.-]+\.docx)/);
    return match ? match[1] : null;
  };

  const sendMessage = async (customText = null) => {
    const textToSend = (customText ?? inputMessage).trim();
    if (!textToSend || isSending) return;

    const userMsg = { role: 'user', content: textToSend, eoiFile: null };
    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInputMessage('');
    setIsSending(true);

    try {
      const response = await apiFetch(session, `${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend }),
      });
      if (!response.ok) throw new Error(`Server error (${response.status})`);
      const data = await response.json();
      const eoiFile = extractEoiFilename(data.reply);

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply, eoiFile },
      ]);

      if (eoiFile && isAdminLogOpen) {
        fetchEoiLogs(adminProjectFilter);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Connection error: ${err.message}. Please check that FastAPI and Ollama are running.`,
          eoiFile: null,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleInspectProject = (project) => {
    sendMessage(
      `Analyze ${project.name} (${project.id}) under ${project.modality}. Show the government vs. private equity/debt split and key regulatory incentives.`
    );
  };

  const openEoiModal = (project) => {
    const equityRatio = project.modality.includes('HAM') ? 0.18 : 0.25;
    const suggestedEquity = (project.estimated_cost_usd_million * equityRatio).toFixed(1);
    setEoiModalProject(project);
    setEoiModalError(null);
    setEoiForm((prev) => ({ ...prev, proposed_equity_usd_million: suggestedEquity }));
  };

  const closeEoiModal = () => {
    setEoiModalProject(null);
    setEoiModalError(null);
  };

  const handleEoiSubmit = async (e) => {
    e.preventDefault();
    if (!eoiModalProject || isGeneratingEoi) return;
    setIsGeneratingEoi(true);
    setEoiModalError(null);

    try {
      const payload = {
        project_id: eoiModalProject.id,
        investor_company: eoiForm.investor_company.trim(),
        investor_country: eoiForm.investor_country.trim(),
        contact_person: eoiForm.contact_person.trim(),
        contact_email: eoiForm.contact_email.trim(),
        proposed_equity_usd_million: parseFloat(eoiForm.proposed_equity_usd_million),
        partnership_model: eoiForm.partnership_model,
      };

      const res = await apiFetch(session, `${API_BASE}/generate-eoi`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || `Failed to generate EOI (${res.status})`);
      }

      const data = await res.json();
      await downloadDocument(data.download_url, data.filename);

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Generated and logged Non-Binding Expression of Interest for **${eoiModalProject.name} (${eoiModalProject.id})** on behalf of **${payload.investor_company}** (${payload.investor_country}) with an indicative equity commitment of **USD ${payload.proposed_equity_usd_million}M**.`,
          eoiFile: data.filename,
        },
      ]);

      if (isAdminLogOpen) {
        fetchEoiLogs(adminProjectFilter);
      }
      closeEoiModal();
    } catch (err) {
      setEoiModalError(err.message);
    } finally {
      setIsGeneratingEoi(false);
    }
  };

  const sectors = [
    'All',
    'Energy',
    'Transport',
    'Urban',
    'Industry',
    'Tech Infra',
    'Multipurpose',
    'Agriculture',
    'Mixed',
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/15 border border-emerald-500/30 p-2.5 rounded-xl text-emerald-400">
            <Landmark className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white">NIS Deal-Scout</h1>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                NIS 2026 Project Bank ({projects.length})
              </span>
            <button onClick={onSignOut} className="text-xs text-slate-400 hover:text-white">Sign out</button>
            </div>
            <p className="text-xs text-slate-400">
              Nepal Infrastructure Summit 2026 • Investor Matchmaker & EOI Generator
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-300">
          <span className="hidden md:flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            7-Day FITTA Repatriation
          </span>
          <span className="hidden xl:flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
            <CheckCircle2 className="w-4 h-4 text-sky-400" />
            Pre-Tender Land & EIA Mandate
          </span>
          {isGovernment && <button
            onClick={openAdminLog}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 px-3.5 py-2 rounded-xl font-semibold transition shadow-sm"
          >
            <ClipboardList className="w-4 h-4 text-emerald-400" />
            EOI Admin Log
          </button>}
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        <section className="lg:col-span-7 border-r border-slate-800 flex flex-col h-[calc(100vh-76px)]">
          <div className="p-4 border-b border-slate-800 bg-slate-900/40 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search 22 core projects by name, code (NIS-01), location, or HAM / PPP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {sectors.map((sec) => (
                <button
                  key={sec}
                  onClick={() => setSelectedSector(sec)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                    selectedSector === sec
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {backendError && (
              <div className="bg-amber-500/10 border border-amber-500/30 text-amber-200 p-4 rounded-xl flex items-start gap-3 text-sm">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Backend Connection Required</p>
                  <p className="text-xs text-amber-300/90 mt-1">{backendError}</p>
                </div>
              </div>
            )}

            {loadingProjects ? (
              <div className="flex items-center justify-center h-48 text-slate-400 gap-2 text-sm">
                <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
                Loading NIS 2026 Project Bank...
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredProjects.map((project) => {
                  const isHam = project.modality.includes('HAM');
                  return (
                    <div
                      key={project.id}
                      className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 flex flex-col justify-between transition shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-mono text-slate-400">
                            {project.id} • {project.sector}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                              isHam
                                ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                                : 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                            }`}
                          >
                            {project.modality}
                          </span>
                        </div>

                        <h2 className="font-semibold text-slate-100 text-base leading-snug">
                          {project.name}
                        </h2>

                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-500" />
                          {project.location}
                        </p>

                        <p className="text-xs text-slate-300 mt-3 line-clamp-2 leading-relaxed">
                          {project.highlights}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] text-slate-400">Est. CAPEX</p>
                          <p className="text-sm font-bold text-emerald-400">
                            Rs {project.estimated_cost_npr_billion}B{' '}
                            <span className="text-xs font-normal text-slate-400">
                              (~${project.estimated_cost_usd_million}M)
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleInspectProject(project)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition flex items-center gap-1"
                          >
                            <Building2 className="w-3.5 h-3.5 text-sky-400" />
                            Analyze
                          </button>

                          <button
                            onClick={() => openEoiModal(project)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition flex items-center gap-1 shadow-sm"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Draft EOI
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-5 flex flex-col h-[calc(100vh-76px)] bg-slate-900/30">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-semibold text-slate-200">
                Investor Matchmaker & EOI Assistant
              </span>
            </div>
            <span className="text-[11px] text-slate-400">Ollama + PydanticAI</span>
          </div>

          <div className="px-4 py-2.5 border-b border-slate-800/80 flex gap-2 overflow-x-auto">
            <button
              onClick={() =>
                sendMessage('Show low-traffic-risk HAM tunnel projects under $25M equity.')
              }
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap transition"
            >
              HAM Tunnels (less than $25M Equity)
            </button>
            <button
              onClick={() =>
                sendMessage(
                  'Compare Rolwaling/Manang AI Data Center (NIS-16) and Maheshphat Satellite IT City (NIS-13).'
                )
              }
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap transition"
            >
              AI Data Center & IT City
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-br-sm'
                      : 'bg-slate-800/90 text-slate-200 border border-slate-700/80 rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                  {msg.eoiFile && (
                    <div className="mt-3 pt-3 border-t border-slate-700">
                      <a
                        href="#download"
                        onClick={async (event) => { event.preventDefault(); try { await downloadDocument(`/download-eoi/${msg.eoiFile}`, msg.eoiFile); } catch (error) { setBackendError(error.message); } }}
                        className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs px-3.5 py-2 rounded-lg transition shadow"
                      >
                        <FileDown className="w-4 h-4" />
                        Download {msg.eoiFile}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-800/50 border border-slate-800 w-fit px-3.5 py-2.5 rounded-xl">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                Evaluating NIS 2026 Project Bank & financial splits...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-slate-800 bg-slate-900/80 flex gap-2"
          >
            <input
              type="text"
              placeholder="Ask about projects, HAM/PPP splits, or regulations..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={isSending}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isSending || !inputMessage.trim()}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white px-4 py-2.5 rounded-xl transition flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </main>

      {eoiModalProject && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-start justify-between gap-4 bg-slate-900/90">
              <div>
                <span className="text-xs font-mono text-emerald-400">
                  {eoiModalProject.id} • {eoiModalProject.modality}
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">Draft Non-Binding EOI</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {eoiModalProject.name} (Est. CAPEX: Rs {eoiModalProject.estimated_cost_npr_billion}B)
                </p>
              </div>
              <button
                onClick={closeEoiModal}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEoiSubmit} className="p-6 space-y-4">
              {eoiModalError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs p-3 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  {eoiModalError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Company / Fund Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Himalayan Infra Pte Ltd"
                    value={eoiForm.investor_company}
                    onChange={(e) => setEoiForm({ ...eoiForm, investor_company: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Country of Incorporation *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Singapore / Nepal / UAE"
                    value={eoiForm.investor_country}
                    onChange={(e) => setEoiForm({ ...eoiForm, investor_country: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Authorized Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Maya Gurung"
                    value={eoiForm.contact_person}
                    onChange={(e) => setEoiForm({ ...eoiForm, contact_person: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Corporate Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="maya@company.com"
                    value={eoiForm.contact_email}
                    onChange={(e) => setEoiForm({ ...eoiForm, contact_email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Indicative Equity (USD Million) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={eoiForm.proposed_equity_usd_million}
                    onChange={(e) =>
                      setEoiForm({ ...eoiForm, proposed_equity_usd_million: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-emerald-400 font-semibold focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Participation Structure
                  </label>
                  <select
                    value={eoiForm.partnership_model}
                    onChange={(e) => setEoiForm({ ...eoiForm, partnership_model: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Sole Developer / Consortium Lead">
                      Sole Developer / Consortium Lead
                    </option>
                    <option value="Joint Venture with Nepali Partner">
                      Joint Venture with Nepali Partner
                    </option>
                    <option value="Institutional Equity Co-Investor">
                      Institutional Equity Co-Investor
                    </option>
                    <option value="Debt / Mezzanine Financier">
                      Debt / Mezzanine Financier
                    </option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeEoiModal}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGeneratingEoi}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-2 transition shadow-lg"
                >
                  {isGeneratingEoi ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating .DOCX...
                    </>
                  ) : (
                    <>
                      <FileDown className="w-4 h-4" />
                      Generate & Download EOI (.docx)
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAdminLogOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex justify-end">
          <div className="bg-slate-900 border-l border-slate-700 w-full max-w-4xl h-full flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500/15 border border-emerald-500/30 p-2 rounded-xl text-emerald-400">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">NIS 2026 Admin EOI Submission Log</h2>
                  <p className="text-xs text-slate-400">
                    Supabase / SQLite ledger of Non-Binding Expressions of Interest
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCsv}
                  disabled={isExportingCsv || loadingLogs}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white flex items-center gap-1.5 transition shadow-sm"
                >
                  {isExportingCsv ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileDown className="w-3.5 h-3.5" />
                  )}
                  Export CSV
                </button>
                <button
                  onClick={() => fetchEoiLogs(adminProjectFilter)}
                  disabled={loadingLogs}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1.5 transition"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loadingLogs ? 'animate-spin text-emerald-400' : ''}`}
                  />
                  Refresh
                </button>
                <button
                  onClick={() => { setIsAdminLogOpen(false); window.history.pushState({}, '', '/'); }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 border-b border-slate-800 bg-slate-950/40 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span>Total EOIs</span>
                  <FileText className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-2xl font-bold text-white mt-1">{eoiStats.total_eois}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span>Committed Equity</span>
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-2xl font-bold text-emerald-400 mt-1">
                  ${eoiStats.total_equity_usd_million}M
                </p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span>Projects Targeted</span>
                  <FolderCheck className="w-4 h-4 text-sky-400" />
                </div>
                <p className="text-2xl font-bold text-white mt-1">
                  {eoiStats.unique_projects_interested}
                </p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span>Countries</span>
                  <Globe2 className="w-4 h-4 text-purple-400" />
                </div>
                <p className="text-2xl font-bold text-white mt-1">
                  {eoiStats.countries_represented}
                </p>
              </div>
            </div>

            <div className="px-6 py-3 border-b border-slate-800 flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-900/60">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={adminProjectFilter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAdminProjectFilter(val);
                    fetchEoiLogs(val);
                  }}
                  className="w-full sm:w-80 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value="">All NIS 2026 Projects (22 Core)</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} — {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <span className="text-xs text-slate-400">
                Showing {eoiLogs.length} submission{eoiLogs.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {adminLogError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs p-3.5 rounded-xl mb-4 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  {adminLogError}
                </div>
              )}

              {loadingLogs ? (
                <div className="flex items-center justify-center h-40 text-slate-400 gap-2 text-sm">
                  <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
                  Loading EOI records...
                </div>
              ) : eoiLogs.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl">
                  <FileText className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-300">No EOI submissions recorded yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-800 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[11px]">
                        <th className="py-3 px-3.5">ID / Date</th>
                        <th className="py-3 px-3.5">Project</th>
                        <th className="py-3 px-3.5">Investor & Contact</th>
                        <th className="py-3 px-3.5">Equity</th>
                        <th className="py-3 px-3.5">Channel</th>
                        <th className="py-3 px-3.5 text-right">Document</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {eoiLogs.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-800/40 transition">
                          <td className="py-3 px-3.5 align-top whitespace-nowrap">
                            <span className="font-mono font-semibold text-slate-200">#{row.id}</span>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {new Date(row.created_at).toLocaleDateString()}
                            </p>
                          </td>
                          <td className="py-3 px-3.5 align-top">
                            <span className="font-mono text-[11px] text-emerald-400">
                              {row.project_id}
                            </span>
                            <p className="font-semibold text-slate-100">{row.project_name}</p>
                            <span className="text-[11px] text-slate-400">{row.modality}</span>
                          </td>
                          <td className="py-3 px-3.5 align-top">
                            <p className="font-semibold text-slate-100">
                              {row.investor_company}{' '}
                              <span className="text-slate-400 font-normal">
                                ({row.investor_country})
                              </span>
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {row.contact_person} • {row.contact_email}
                            </p>
                            <p className="text-[11px] text-slate-500">{row.partnership_model}</p>
                          </td>
                          <td className="py-3 px-3.5 align-top whitespace-nowrap font-bold text-emerald-400">
                            ${row.proposed_equity_usd_million}M
                          </td>
                          <td className="py-3 px-3.5 align-top whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                                row.source_channel === 'ai_agent'
                                  ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                                  : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                              }`}
                            >
                              {row.source_channel === 'ai_agent' ? 'AI Agent' : 'Web Form'}
                            </span>
                          </td>
                          <td className="py-3 px-3.5 align-top text-right whitespace-nowrap">
                            <a
                              href="#download"
                              onClick={async (event) => { event.preventDefault(); try { await downloadDocument(row.download_url, row.filename); } catch (error) { setAdminLogError(error.message); } }}
                              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white px-2.5 py-1.5 rounded-lg font-medium transition"
                            >
                              <FileDown className="w-3.5 h-3.5" />
                              .DOCX
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [route, setRoute] = useState(window.location.pathname);
  const [mode, setMode] = useState('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) setError(sessionError.message);
      setSession(data.session);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    const onPop = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => { active = false; subscription.unsubscribe(); window.removeEventListener('popstate', onPop); };
  }, []);

  const navigate = (path) => { window.history.pushState({}, '', path); setRoute(path); };
  const isGovernment = session?.user?.app_metadata?.role === 'gov';
  useEffect(() => {
    if (session && route === '/admin' && !isGovernment) navigate('/');
    if (!session && route !== '/login') navigate('/login');
  }, [session, route, isGovernment]);

  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      if (mode === 'sign-in') { setSession(await signIn(email, password)); navigate('/'); }
      else {
        const result = await signUp(email, password, fullName);
        if (result.session) { setSession(result.session); navigate('/'); }
        else setNotice('Check your email to confirm your account, then sign in.');
      }
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  if (!authConfigured) return <main className="min-h-screen bg-slate-950 text-slate-100 grid place-items-center p-6"><section className="max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-8"><h1 className="text-xl font-bold">Connect Supabase Auth</h1><p className="mt-3 text-sm text-slate-300">Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in <code>frontend/.env.local</code> for the NIS Deal-Scout project.</p></section></main>;

  if (!session) return <main className="min-h-screen bg-slate-950 text-slate-100 grid place-items-center p-6"><form onSubmit={submit} className="w-full max-w-md space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-8"><div><p className="text-sm font-semibold text-emerald-400">NIS 2026</p><h1 className="mt-1 text-2xl font-bold">{mode === 'sign-in' ? 'Sign in to Deal-Scout' : 'Create your investor account'}</h1></div>{mode === 'sign-up' && <input required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Full name" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2" />}<input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2" /><input required minLength={8} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password (at least 8 characters)" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2" />{error && <p role="alert" className="text-sm text-rose-300">{error}</p>}{notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}<button disabled={busy} className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 font-semibold disabled:opacity-50">{busy ? 'Please wait…' : mode === 'sign-in' ? 'Sign in' : 'Create account'}</button><button type="button" onClick={() => { setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in'); setError(''); }} className="w-full text-sm text-slate-300">{mode === 'sign-in' ? 'Create an account' : 'Already have an account? Sign in'}</button></form></main>;

  return <DealScoutApp session={session} isGovernment={isGovernment} onSignOut={async () => { await signOut(); setSession(null); navigate('/login'); }} />;
}
