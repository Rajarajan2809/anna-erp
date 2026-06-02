import { useEffect, useState, FormEvent } from "react";
import { Project, DatabaseSchema, ServerStats, SchemaField, MernUser, ContributionRecord } from "./types";
import MetricCard from "./components/MetricCard";
import ContributionDashboard from "./components/ContributionDashboard";
import { Hammer, Terminal, CheckCircle2, ServerCrash, Code, Sparkles, BookOpen, Lock, User, LogIn, Eye, EyeOff, LogOut } from "lucide-react";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem("studio_logged_in") === "true";
  });
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [schemas, setSchemas] = useState<DatabaseSchema[]>([]);
  const [stats, setStats] = useState<ServerStats | null>(null);
  const [users, setUsers] = useState<MernUser[]>([]);
  const [records, setRecords] = useState<ContributionRecord[]>([]);

  // States
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [loadingSchemas, setLoadingSchemas] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Router sandbox state
  const [sandboxRoute, setSandboxRoute] = useState("GET /api/projects");
  const [sandboxResult, setSandboxResult] = useState<any>(null);
  const [sandboxLoading, setSandboxLoading] = useState(false);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (loginUsername === "annadurai" && loginPassword === "anna@2205") {
      setIsLoggedIn(true);
      localStorage.setItem("studio_logged_in", "true");
      setLoginError("");
    } else {
      setLoginError("Invalid credentials. Try username: 'annadurai' & your secret key.");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem("studio_logged_in");
    setLoginUsername("");
    setLoginPassword("");
  };

  // Load initial datasets from our running sandbox server
  const loadStats = async () => {
    try {
      setLoadingStats(true);
      const res = await fetch("/api/server-stats");
      if (!res.ok) throw new Error("Failed to load server telemetry");
      const data = await res.json();
      setStats(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingStats(false);
    }
  };

  const loadProjects = async () => {
    try {
      setLoadingProjects(true);
      const res = await fetch("/api/projects");
      if (!res.ok) throw new Error("Failed to load database documents");
      const data = await res.json();
      setProjects(data);
    } catch (err: any) {
      setErrorMessage("Could not load mock MongoDB project data indices.");
    } finally {
      setLoadingProjects(false);
    }
  };

  const loadSchemas = async () => {
    try {
      setLoadingSchemas(true);
      const res = await fetch("/api/schemas");
      if (!res.ok) throw new Error("Failed to load visual schemas");
      const data = await res.json();
      setSchemas(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingSchemas(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoadingUsers(true);
      const res = await fetch("/api/users");
      if (!res.ok) throw new Error("Failed to load developers directory");
      const data = await res.json();
      setUsers(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadRecords = async () => {
    try {
      setLoadingRecords(true);
      const res = await fetch("/api/records");
      if (!res.ok) throw new Error("Failed to load credit/debit records");
      const data = await res.json();
      setRecords(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingRecords(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadStats();
      loadProjects();
      loadSchemas();
      loadUsers();
      loadRecords();
    }
  }, [isLoggedIn]);

  // CRUD Actions
  const handleAddProject = async (projectData: Partial<Project>) => {
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(projectData),
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || "Failed to insert record");
    }
    await loadProjects();
    await loadStats(); // Update database state size
  };

  const handleUpdateProject = async (id: string, projectData: Partial<Project>) => {
    const res = await fetch(`/api/projects/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(projectData),
    });
    if (!res.ok) throw new Error("Failed to update project status");
    await loadProjects();
  };

  const handleDeleteProject = async (id: string) => {
    const res = await fetch(`/api/projects/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to remove project database row");
    await loadProjects();
    await loadStats();
  };

  const handleAddSchema = async (name: string, fields: SchemaField[]) => {
    const res = await fetch("/api/schemas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, fields }),
    });
    if (!res.ok) throw new Error("Failed to persist model schema layout");
    await loadSchemas();
    await loadStats();
  };

  const handleDeleteSchema = async (id: string) => {
    const res = await fetch(`/api/schemas/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to discard model representation");
    await loadSchemas();
    await loadStats();
  };

  const handleAskGemini = async (prompt: string, contextType: string): Promise<string> => {
    const res = await fetch("/api/gemini/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, contextType }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "AI generation stream broken");
    }
    const data = await res.json();
    return data.text;
  };

  const handleAddUser = async (name: string, email: string, role: string, avatar: string) => {
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, role, avatar }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to save user");
    }
    await loadUsers();
    await loadStats();
  };

  const handleAddRecord = async (userId: string, type: "credit" | "debit", amount: number, description: string) => {
    const res = await fetch("/api/records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, type, amount, description }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to register credit/debit record");
    }
    await loadRecords();
    await loadStats();
  };

  // Live route sandbox trigger
  const handleTriggerSandbox = async () => {
    setSandboxLoading(true);
    setSandboxResult(null);
    try {
      if (sandboxRoute === "GET /api/projects") {
        const res = await fetch("/api/projects");
        setSandboxResult(await res.json());
      } else if (sandboxRoute === "GET /api/schemas") {
        const res = await fetch("/api/schemas");
        setSandboxResult(await res.json());
      } else if (sandboxRoute === "GET /api/server-stats") {
        const res = await fetch("/api/server-stats");
        setSandboxResult(await res.json());
      } else if (sandboxRoute === "GET /api/users") {
        const res = await fetch("/api/users");
        setSandboxResult(await res.json());
      } else if (sandboxRoute === "GET /api/records") {
        const res = await fetch("/api/records");
        setSandboxResult(await res.json());
      } else {
        setSandboxResult({ error: "Unknown route parameters entered" });
      }
    } catch (err: any) {
      setSandboxResult({ error: err.message });
    } finally {
      setSandboxLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 selection:bg-indigo-500/35 text-slate-100">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl relative overflow-hidden">
          {/* Accent light source effects */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Logo elements */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-emerald-500/10 mb-3">
              <Hammer className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white font-sans">
              Daily thanthi Annadurai ERP
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Secure Sandbox Enterprise Authentication
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">
                Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="e.g. annadurai"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg pl-10 pr-3 py-2 text-sm text-slate-100 transition-all placeholder:text-slate-700"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg pl-10 pr-10 py-2 text-sm text-slate-100 transition-all placeholder:text-slate-700"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-2xs rounded-lg flex items-center gap-2">
                <ServerCrash className="w-4 h-4 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-xs py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Authenticate Gateway</span>
            </button>
          </form>

          <div className="mt-6 border-t border-slate-800/80 pt-4 text-center">
            <span className="text-[10px] text-slate-500 font-mono">
              System Gate URI: localhost:3000
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col selection:bg-indigo-500/35 text-slate-100">
      {/* Head Panel */}
      <header id="header-section" className="border-b border-slate-900 bg-slate-950/80 backdrop-blur sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <Hammer className="w-5.h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2 font-sans">
                Daily thanthi Annadurai ERP
                <span className="text-2xs bg-emerald-500/15 text-emerald-400 font-mono font-bold px-2 py-0.5 rounded-full border border-emerald-500/10 uppercase tracking-widest animate-pulse">
                  v3.5 Live
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                A sandbox architecture studio combining Express REST routes, Mongoose schemas, hardware stats, and Gemini AI optimization.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="bg-slate-900 text-slate-400 border border-slate-800 px-3 py-1.5 rounded-xl flex items-center gap-2">
              <span className="w-2" />
              <span className="text-slate-300 font-semibold uppercase tracking-wider text-[10px]">
                MongoDB URI: <span className="text-indigo-400 font-mono">localhost:27017/mern_studio</span>
              </span>
            </div>
            <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Full-Stack Proxy: Connected</span>
            </div>
            <button
              onClick={handleLogout}
              className="bg-slate-900 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-500/20 px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        {/* Global Error message */}
        {errorMessage && (
          <div className="p-4 bg-rose-500/15 border border-rose-500/15 text-rose-300 rounded-xl flex items-center gap-2 text-xs">
            <ServerCrash className="w-5 h-5 flex-shrink-0" />
            <div>
              <span className="font-bold">Database Synchronizer warning:</span> {errorMessage}
            </div>
          </div>
        )}

        {/* Server Telemetry Metrics Component */}
        <section id="metrics-panel">
          <MetricCard stats={stats} loading={loadingStats} onRefresh={loadStats} />
        </section>

        {/* User Contributions Dashboard & Analytical Graph */}
        <section id="contributions-panel">
          <ContributionDashboard
            users={users}
            records={records}
            loading={loadingUsers || loadingRecords}
            onAddUser={handleAddUser}
            onAddRecord={handleAddRecord}
          />
        </section>

        {/* Extra Value-Add segment: Live Endpoint REST Sandbox Console */}
        <section id="console-sandbox" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-800 pb-4 mb-5 gap-3">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Terminal className="w-4 h-4 text-slate-400" />
                Live Express Endpoint Terminal
              </h2>
              <p className="text-xs text-slate-400">
                Trigger and test real active REST endpoints on the Express proxy server directly from the browser context.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={sandboxRoute}
                onChange={(e) => {
                  setSandboxRoute(e.target.value);
                  setSandboxResult(null);
                }}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 outline-none focus:border-slate-700"
              >
                <option value="GET /api/projects">GET /api/projects</option>
                <option value="GET /api/schemas">GET /api/schemas</option>
                <option value="GET /api/server-stats">GET /api/server-stats</option>
                <option value="GET /api/users">GET /api/users</option>
                <option value="GET /api/records">GET /api/records</option>
              </select>
              <button
                onClick={handleTriggerSandbox}
                disabled={sandboxLoading}
                className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-xs py-2 px-4 rounded-lg transition-all disabled:opacity-50"
              >
                {sandboxLoading ? "Invoking route..." : "Run Api Query"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4 bg-slate-950/40 p-4 border border-slate-850/80 rounded-xl space-y-3">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">MERN Stack Explanation</span>
              <p className="text-2xs text-slate-400 leading-relaxed">
                Your browser SPA dispatches async requests to the Node/Express process listening on <span className="text-indigo-400 font-mono">PORT 3000</span>.
              </p>
              <p className="text-2xs text-slate-400 leading-relaxed">
                The sever parses request headers, loads/updates schemas or registers document entries in <span className="text-indigo-400 font-mono">server-data/db.json</span> which emulates database persistence, while interacting with Gemini capabilities directly.
              </p>
              <div className="bg-slate-900 border border-slate-850 p-2.5 rounded text-stretch font-mono text-[10px] text-indigo-300">
                <span className="text-slate-500">const</span> app = express();<br />
                app.use(express.json());<br />
                app.get(<span className="text-emerald-400">"/api/projects"</span>, ...);
              </div>
            </div>

            <div className="md:col-span-8 bg-slate-950 p-4 border border-slate-850 rounded-xl flex flex-col h-[200px] overflow-hidden">
              <span className="text-2xs font-semibold text-slate-400 mb-2 font-mono flex items-center justify-between">
                <span>Response Output</span>
                {sandboxLoading && <span className="text-indigo-400 animate-pulse text-[10px]">Calling...</span>}
              </span>
              <pre className="flex-1 bg-slate-900/60 border border-slate-900 rounded font-mono text-[11px] text-slate-300 overflow-auto p-3 whitespace-pre">
                {sandboxResult ? JSON.stringify(sandboxResult, null, 2) : "Click 'Run Api Query' to dispatch route payload and print server response stream..."}
              </pre>
            </div>
          </div>
        </section>
      </main>

      {/* Foot banner */}
      <footer className="border-t border-slate-900/90 py-6 mt-12 bg-slate-950 text-slate-600 text-xs">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-slate-600" />
            <span>Daily thanthi Annadurai ERP. Full Stack Platform.</span>
          </div>
          <div>
            <span>Google AI Studio Environment • Powered by Gemini AI Models</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
