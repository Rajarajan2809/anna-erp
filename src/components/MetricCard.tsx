import { useEffect, useState } from "react";
import { ServerStats } from "../types";
import { Server, Database, Key, Cpu, RefreshCw, Layers } from "lucide-react";

interface MetricCardProps {
  stats: ServerStats | null;
  loading: boolean;
  onRefresh: () => void;
}

export default function MetricCard({ stats, loading, onRefresh }: MetricCardProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold tracking-wider text-slate-400 flex items-center gap-2 uppercase">
          <Server className="w-4 h-4 text-emerald-400" />
          Active Backend Environment
        </h2>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="p-1 px-3 text-xs bg-slate-800 hover:bg-slate-700 active:bg-slate-600 rounded-lg text-slate-300 flex items-center gap-1 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.h-3 ${loading ? 'animate-spin' : ''}`} />
          {loading ? "querying..." : "Refresh"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Memory Usage Dial */}
        <div className="bg-slate-950/60 p-4 border border-slate-900 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-slate-800 pointer-events-none">
            <Cpu className="w-12 h-12" />
          </div>
          <div className="text-xs text-slate-500 font-medium font-mono uppercase tracking-wider">RAM Usage</div>
          <div className="text-2xl font-bold tracking-tight text-white mt-1 font-mono">
            {stats ? `${stats.memory.usedMB} MB` : "—"}
          </div>
          <div className="text-xs text-slate-400 mt-2 flex items-center justify-between">
            <span>Total: {stats ? `${stats.memory.totalMB} MB` : "—"}</span>
            <span className="text-emerald-400 font-bold font-mono">
              {stats ? `${stats.memory.percentUsed}%` : "—"}
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${stats ? stats.memory.percentUsed : 0}%` }}
            ></div>
          </div>
        </div>

        {/* Server Uptime Info */}
        <div className="bg-slate-950/60 p-4 border border-slate-900 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-slate-800 pointer-events-none">
            <Server className="w-12 h-12" />
          </div>
          <div className="text-xs text-slate-500 font-medium font-mono uppercase tracking-wider">Host Uptime</div>
          <div className="text-2xl font-bold text-white mt-1 font-mono tracking-tight">
            {stats ? stats.uptime : "—"}
          </div>
          <div className="text-xs text-slate-400 mt-2 truncate">
            {stats ? stats.platform : "Checking hardware..."}
          </div>
        </div>

        {/* Database Persistence Stats (representing MongoDB in JSON) */}
        <div className="bg-slate-950/60 p-4 border border-slate-900 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-slate-800 pointer-events-none">
            <Database className="w-12 h-12" />
          </div>
          <div className="text-xs text-slate-500 font-medium font-mono uppercase tracking-wider">Document DB State</div>
          <div className="text-2xl font-bold text-white mt-1 font-mono tracking-tight">
            {stats ? `${stats.databaseState.totalProjects} Collection Items` : "—"}
          </div>
          <div className="text-xs text-slate-400 mt-2 flex justify-between">
            <span>Schemas: {stats ? stats.databaseState.totalSchemas : "—"}</span>
            <span>Size: {stats ? `${stats.databaseState.dbSize} bytes` : "—"}</span>
          </div>
        </div>

        {/* Environments Configurations Checklist */}
        <div className="bg-slate-950/60 p-4 border border-slate-900 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 text-slate-800 pointer-events-none">
            <Key className="w-12 h-12" />
          </div>
          <div className="text-xs text-slate-500 font-medium font-mono uppercase tracking-wider">MERN Integrations</div>
          <div className="mt-2 space-y-1 text-xs">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${stats?.envCheck.hasGeminiKey ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
              <span className="text-slate-300">Gemini SDK Service</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-slate-300">Express Routing Engine</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-slate-300">Vite Hot HMR Ingress</span>
            </div>
          </div>
        </div>
      </div>

      {stats && (
        <div className="mt-4 flex flex-wrap items-center justify-between text-xs text-slate-500 border-t border-slate-800 pt-3">
          <div className="flex items-center gap-1 truncate">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            <span>Process: </span>
            <span className="font-mono text-slate-400">{stats.cpuModel} ({stats.cpuCount} Cores)</span>
          </div>
          <div className="font-mono text-slate-500 flex items-center gap-2">
            <span>Node Runtime: {stats.nodeVersion}</span>
            <span>•</span>
            <span className="text-slate-500">MERN Stack Active</span>
          </div>
        </div>
      )}
    </div>
  );
}
