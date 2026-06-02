import { useState, FormEvent } from "react";
import { Project } from "../types";
import { Plus, Trash2, Edit2, Calendar, HardDrive, CheckCircle2, Clock, AlertCircle } from "lucide-react";

interface ProjectTrackerProps {
  projects: Project[];
  loading: boolean;
  onAddProject: (projectData: Partial<Project>) => Promise<void>;
  onUpdateProject: (id: string, projectData: Partial<Project>) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
}

export default function ProjectTracker({
  projects,
  loading,
  onAddProject,
  onUpdateProject,
  onDeleteProject
}: ProjectTrackerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState("MongoDB, Express, React, Node");
  const [status, setStatus] = useState<"Planning" | "In Progress" | "Completed">("Planning");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Project name is required.");
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg("");
      await onAddProject({
        name: name.trim(),
        description: description.trim(),
        techStack: techStack.trim(),
        status
      });
      // Reset
      setName("");
      setDescription("");
      setTechStack("MongoDB, Express, React, Node");
      setStatus("Planning");
      setShowAddForm(false);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to add project.");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (s: Project["status"]) => {
    switch (s) {
      case "Completed":
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/10">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Completed
          </span>
        );
      case "In Progress":
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/10">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
            In Progress
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-500/10 text-slate-400 border border-slate-500/10">
            <Calendar className="w-3.5 h-3.5" />
            Planning
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl h-full flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-indigo-400" />
            Project Tracker (Local DB Collection)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Persisting and editing dynamic project records inside server-data/db.json file system.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1 text-xs bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold py-2 px-3.5 rounded-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? "Collapse Tracker" : "Add Project"}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
            <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">New Database Project Record</h3>
            {errorMsg && (
              <span className="text-2xs text-rose-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errorMsg}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Project Name</label>
              <input
                type="text"
                placeholder="e.g. AI Content Planner"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-sm text-slate-100 transition-all placeholder:text-slate-600"
              />
            </div>
            <div>
              <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Tech Identifier</label>
              <input
                type="text"
                placeholder="MongoDB, Express, React, Node"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-sm text-slate-100 transition-all placeholder:text-slate-600"
              />
            </div>
          </div>
          <div>
            <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Brief Metadata Description</label>
            <textarea
              placeholder="What core systems, APIs or routes this project consists of..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-sm text-slate-100 transition-all placeholder:text-slate-600"
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {(["Planning", "In Progress", "Completed"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`px-3 py-1 text-2xs font-semibold rounded-lg border transition-all ${status === s ? 'bg-indigo-600/20 text-indigo-400 border-indigo-500' : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'}`}
                >
                  {s}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-lg transition-all disabled:opacity-50"
            >
              {submitting ? "Inserting item..." : "Insert Record"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-10 text-slate-500">
          <HardDrive className="w-8 h-8 animate-bounce mb-2 text-indigo-500" />
          <span className="text-sm font-medium">Syncing database documents...</span>
        </div>
      ) : projects.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-10 border-2 border-dashed border-slate-800 rounded-xl">
          <HardDrive className="w-10 h-10 text-slate-700 mb-2" />
          <span className="text-slate-500 font-medium text-sm">No Projects inside collection</span>
          <p className="text-2xs text-slate-600 text-center px-4 mt-1">Click "Add Project" to insert a new document record.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 overflow-y-auto max-h-[460px] pr-1">
          {projects.map((project) => (
            <div
              key={project.id}
              className="p-4 bg-slate-950/40 border border-slate-850 hover:border-slate-800 rounded-xl flex flex-col justify-between transition-all group hover:bg-slate-950/80"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-100 group-hover:text-indigo-400 transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                    {project.description || "No project description provided."}
                  </p>
                </div>
                {getStatusBadge(project.status)}
              </div>

              <div className="flex flex-wrap items-center justify-between border-t border-slate-900/60 mt-4 pt-3 gap-2">
                <div className="flex items-center gap-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 font-mono">Stack:</span>
                  <span className="text-2xs text-slate-300 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800 font-mono">
                    {project.techStack}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {/* Quick status rotate */}
                  <select
                    value={project.status}
                    onChange={(e) => onUpdateProject(project.id, { status: e.target.value as any })}
                    className="bg-slate-900 border border-slate-800 outline-none text-2xs text-slate-400 py-1 px-1.5 rounded transition-all focus:border-slate-700 font-medium"
                  >
                    <option value="Planning">Set Planning</option>
                    <option value="In Progress">Set In Progress</option>
                    <option value="Completed">Set Completed</option>
                  </select>

                  <button
                    onClick={() => onDeleteProject(project.id)}
                    className="p-1 px-1.5 text-slate-500 hover:text-rose-400 bg-slate-900 hover:bg-rose-500/10 border border-slate-800 rounded transition-all"
                    title="Delete project from db"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
