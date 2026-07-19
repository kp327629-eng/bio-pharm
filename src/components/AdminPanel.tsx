import React, { useEffect, useState } from "react";
import { SystemLog } from "../types";
import { Terminal, Settings, RefreshCw, Cpu, Database } from "lucide-react";
import DockingBenchmark from "./DockingBenchmark";

interface AdminPanelProps {
  isDark?: boolean;
  isMobileCompact?: boolean;
}

export default function AdminPanel({ isDark = false, isMobileCompact = false }: AdminPanelProps) {
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [exhaustiveness, setExhaustiveness] = useState<number>(8);
  const [modelType, setModelType] = useState<string>("gemini-3.5-flash");
  const [updating, setUpdating] = useState<boolean>(false);
  const [logsLoading, setLogsLoading] = useState<boolean>(false);

  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      const res = await fetch("/api/admin/logs");
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (err) {
      console.error("Failed to load logs:", err);
    } finally {
      setLogsLoading(false);
    }
  };

  const handleUpdateDatasets = async () => {
    setUpdating(true);
    try {
      const res = await fetch("/api/admin/datasets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ datasetName: "DrugBank Core Matcher", version: "5.1.9" }),
      });
      if (res.ok) {
        alert("Drug dataset successfully synchronized with online indices!");
        fetchLogs();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8">
      {/* Title bar */}
      <div className={`border-b pb-4 transition-colors duration-200 ${
        isDark ? "border-zinc-800" : "border-slate-100"
      }`}>
        <h3 className={`text-base font-bold transition-colors ${
          isDark ? "text-slate-100" : "text-slate-900"
        }`}>System Administration Panel</h3>
        <p className="text-xs text-slate-500 mt-1">
          Review live container runtime logs, adjust molecular search algorithms, and update local datasets.
        </p>
      </div>

      <div className={`grid grid-cols-1 ${isMobileCompact ? "" : "lg:grid-cols-3"} gap-6`}>
        {/* Controls Column */}
        <div className={`${isMobileCompact ? "" : "lg:col-span-1"} space-y-6`}>
          {/* Configuration Card */}
          <div className={`border p-5 rounded-xl space-y-4 shadow-sm transition-colors duration-200 ${
            isDark ? "bg-[#18181b] border-zinc-800" : "bg-white border-slate-200"
          }`}>
            <div className={`flex items-center gap-2 text-zinc-900 dark:text-zinc-150 border-b pb-3 transition-colors ${
              isDark ? "border-zinc-850" : "border-slate-100"
            }`}>
              <Settings size={16} />
              <span className="text-xs font-mono font-bold uppercase tracking-wider">ALGORITHM SETTINGS</span>
            </div>

            {/* Parameter: Vina Exhaustiveness */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className={`font-mono transition-colors ${isDark ? "text-slate-400" : "text-slate-600"}`}>Vina Exhaustiveness</span>
                <span className="text-zinc-900 dark:text-zinc-100 font-mono font-bold">{exhaustiveness}</span>
              </div>
              <input
                type="range"
                min="1"
                max="32"
                value={exhaustiveness}
                onChange={(e) => setExhaustiveness(Number(e.target.value))}
                className={`w-full accent-black dark:accent-white h-1 rounded-lg cursor-pointer transition-colors ${
                  isDark ? "bg-zinc-800" : "bg-slate-200"
                }`}
              />
              <p className="text-3xs text-slate-550 font-mono leading-relaxed">
                Higher values (e.g. 16-32) increase search exhaustiveness but prolong docking calculations.
              </p>
            </div>

            {/* Model version */}
            <div className="space-y-2 pt-2">
              <label className={`text-xs font-mono block transition-colors ${
                isDark ? "text-slate-400" : "text-slate-600"
              }`}>Active AI Predictor Target</label>
              <select
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
                className={`w-full rounded-lg py-2 px-3 text-xs focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:outline-none transition-colors ${
                  isDark ? "bg-zinc-900 text-slate-200 border-zinc-850" : "bg-slate-50 text-slate-800 border-slate-200"
                }`}
              >
                <option value="gemini-3.5-flash">Gemini 3.5 Flash (Adaptive / Real-time)</option>
                <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Deep Clinical Reasoning)</option>
              </select>
            </div>
          </div>

          {/* Dataset Card */}
          <div className={`border p-5 rounded-xl space-y-4 shadow-sm transition-colors duration-200 ${
            isDark ? "bg-zinc-950 border-zinc-800" : "bg-white border-slate-200"
          }`}>
            <div className={`flex items-center gap-2 text-zinc-900 dark:text-zinc-150 border-b pb-3 transition-colors ${
              isDark ? "border-zinc-850" : "border-slate-100"
            }`}>
              <Database size={16} />
              <span className="text-xs font-mono font-bold uppercase tracking-wider">BIOINFOPROJECT INDEXES</span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className={isDark ? "text-slate-400" : "text-slate-600"}>DrugBank Version</span>
                <span className="font-mono text-slate-500">v5.1.8 (Local Cache)</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className={isDark ? "text-slate-400" : "text-slate-600"}>PDB Indices</span>
                <span className="font-mono text-slate-500">12,400 structures</span>
              </div>
            </div>

            <button
              onClick={handleUpdateDatasets}
              disabled={updating}
              className="w-full flex items-center justify-center gap-2 bg-black hover:bg-zinc-900 dark:bg-white dark:hover:bg-zinc-150 dark:text-black disabled:bg-zinc-100 dark:disabled:bg-zinc-900 disabled:text-zinc-400 text-white font-bold py-2.5 px-4 rounded-lg text-xs transition shadow-sm cursor-pointer"
            >
              <RefreshCw size={14} className={updating ? "animate-spin" : ""} />
              <span>{updating ? "Syncing..." : "Sync Datasets"}</span>
            </button>
          </div>
        </div>

        {/* Live Terminal logs Column */}
        <div className={`${isMobileCompact ? "" : "lg:col-span-2"} flex flex-col`}>
          <div className={`border rounded-xl overflow-hidden flex flex-col flex-grow shadow-sm transition-colors duration-200 ${
            isDark ? "bg-zinc-950 border-zinc-800" : "bg-white border-slate-200"
          }`}>
            {/* Header */}
            <div className={`px-4 py-3 border-b flex justify-between items-center transition-colors ${
              isDark ? "bg-zinc-900/60 border-zinc-850" : "bg-slate-50 border-slate-200"
            }`}>
              <div className="flex items-center gap-2">
                <Terminal size={15} className="text-zinc-900 dark:text-zinc-100" />
                <span className={`text-xs font-mono font-bold transition-colors ${
                  isDark ? "text-slate-300" : "text-slate-800"
                }`}>LIVE SERVER SYSTEM TERMINAL LOGS</span>
              </div>
              <button
                onClick={fetchLogs}
                disabled={logsLoading}
                className={`transition cursor-pointer ${
                  isDark ? "text-slate-400 hover:text-slate-250" : "text-slate-500 hover:text-slate-800"
                }`}
                title="Refresh Logs"
              >
                <RefreshCw size={12} className={logsLoading ? "animate-spin" : ""} />
              </button>
            </div>

            {/* Console body */}
            <div className={`p-4 font-mono text-3xs space-y-2 overflow-y-auto h-[320px] scrollbar-thin transition-colors ${
              isDark ? "bg-zinc-950/40 text-slate-300" : "bg-slate-50/50 text-slate-800"
            }`}>
              {logs.length === 0 ? (
                <div className="text-slate-450 italic">No logs currently logged. Run predictions or docking to output traces.</div>
              ) : (
                logs.map((lg, i) => (
                  <div key={i} className="flex gap-2.5 items-start leading-normal">
                    <span className={`flex-shrink-0 ${isDark ? "text-zinc-600" : "text-slate-400"}`}>[{new Date(lg.timestamp).toLocaleTimeString()}]</span>
                    <span className={`px-1 rounded flex-shrink-0 uppercase font-bold text-[8px] border ${
                      lg.level === "error" 
                        ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/50" 
                        : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50"
                    }`}>
                      {lg.level}
                    </span>
                    <span className={`flex-grow break-all transition-colors ${
                      isDark ? "text-zinc-400" : "text-slate-750"
                    }`}>{lg.message}</span>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className={`px-4 py-2 border-t text-3xs font-mono text-slate-500 flex justify-between transition-colors ${
              isDark ? "bg-zinc-900/40 border-zinc-850" : "bg-slate-50 border-slate-200"
            }`}>
              <span>Status: Online</span>
              <span>Buffer: {logs.length}/100 lines</span>
            </div>
          </div>
        </div>
      </div>

      {/* Docking Algorithm Benchmark Suite Section */}
      <div className={`pt-6 border-t space-y-4 transition-colors ${
        isDark ? "border-zinc-800" : "border-slate-200"
      }`}>
        <div className="space-y-1">
          <h3 className={`text-base font-bold transition-colors ${
            isDark ? "text-slate-100" : "text-slate-900"
          }`}>Docking Algorithm Benchmark Workspace</h3>
          <p className="text-xs text-slate-500">
            Configure docking engines, select target proteins from active libraries, and evaluate overall docking accuracy, speed, and binding affinity metrics in an interactive dashboard.
          </p>
        </div>
        <DockingBenchmark isDark={isDark} isMobileCompact={isMobileCompact} />
      </div>
    </div>
  );
}
