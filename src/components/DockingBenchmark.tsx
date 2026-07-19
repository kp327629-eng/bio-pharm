import React, { useState, useEffect, useRef } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from "recharts";
import {
  Play,
  RotateCcw,
  CheckCircle,
  HelpCircle,
  BarChart2,
  Table,
  Cpu,
  Database,
  Terminal,
  Activity,
  Award,
  Download,
  AlertTriangle,
  Flame,
  Clock,
  Check,
  ChevronRight
} from "lucide-react";

// Standardized protein targets
interface ProteinTarget {
  id: string;
  name: string;
  pdbId: string;
  type: string;
  description: string;
}

const STANDARDIZED_TARGETS: ProteinTarget[] = [
  { id: "6lu7", name: "SARS-CoV-2 Main Protease", pdbId: "6LU7", type: "Viral Protease", description: "Critical enzyme for coronavirus replication, standard antiviral docking target." },
  { id: "1m17", name: "Human EGFR Kinase Domain", pdbId: "1M17", type: "Kinase Receptor", description: "Tyrosine kinase target for lung cancer treatments (erlotinib binding pocket)." },
  { id: "2rh1", name: "Beta-2 Adrenergic Receptor", pdbId: "2RH1", type: "GPCR Membrane", description: "Standard G-protein coupled receptor benchmark for cardiac and pulmonary drugs." },
  { id: "1hsg", name: "HIV-1 Protease Complex", pdbId: "1HSG", type: "Aspartate Protease", description: "Classic retroviral target, highly flexible catalytic site with flaps." }
];

// Algorithms to compare
interface AlgorithmConfig {
  id: string;
  name: string;
  type: string;
  description: string;
  baseAffinity: number; // typical binding affinity in kcal/mol (negative)
  baseRmsd: number; // typical RMSD in Å
  baseTime: number; // typical run time in seconds
  baseSuccessRate: number; // percentage of successful dockings (<2.0Å)
}

const ALGORITHMS: AlgorithmConfig[] = [
  { id: "vina", name: "AutoDock Vina v1.2.5", type: "Empirical / Genetic", description: "Classic grid-based search using empirical scoring function and iterated local search.", baseAffinity: -8.2, baseRmsd: 1.8, baseTime: 12.5, baseSuccessRate: 72 },
  { id: "ledock", name: "LeDock v1.0", type: "Simulated Annealing", description: "Fast grid search algorithm with simulated annealing, optimized for zinc-coordinating receptors.", baseAffinity: -7.9, baseRmsd: 2.1, baseTime: 4.2, baseSuccessRate: 64 },
  { id: "glide_em", name: "Glide-EM Grid Emulator", type: "High-Throughput Empirical", description: "Approximates industrial Glide SP scoring, using multi-grid hierarchical filters.", baseAffinity: -8.5, baseRmsd: 1.5, baseTime: 18.0, baseSuccessRate: 81 },
  { id: "deepdock", name: "DeepDock GNN", type: "Machine Learning (Score-based)", description: "Graph Neural Network predicting interatomic distance likelihoods; fast but less physically bound.", baseAffinity: -7.6, baseRmsd: 2.4, baseTime: 1.5, baseSuccessRate: 58 },
  { id: "diffdock", name: "DiffDock-L (Diffusion)", type: "Generative AI Model", description: "State-of-the-art translation and rotation diffusion model over ligand manifold.", baseAffinity: -8.9, baseRmsd: 1.1, baseTime: 8.4, baseSuccessRate: 89 }
];

// Mock ligand names for simulation variety
const BENCHMARK_LIGANDS = [
  "Remdesivir", "Paxlovid-Sub", "Aspirin-S1", "Tamoxifen", "Imatinib", 
  "Metformin", "Ibuprofen", "Favipiravir", "Ribavirin", "Dexamethasone",
  "Erlotinib-A2", "Albuterol", "Ritonavir", "Darunavir", "Lopinavir"
];

interface BenchmarkResult {
  algorithmId: string;
  algorithmName: string;
  color: string;
  affinity: number; // kcal/mol
  rmsd: number; // Å
  time: number; // seconds
  successRate: number; // %
}

interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "success" | "warning";
}

interface DockingBenchmarkProps {
  isDark?: boolean;
  isMobileCompact?: boolean;
}

export default function DockingBenchmark({ isDark = false, isMobileCompact = false }: DockingBenchmarkProps) {
  // Config state
  const [selectedAlgos, setSelectedAlgos] = useState<string[]>(["vina", "ledock", "diffdock"]);
  const [selectedTargets, setSelectedTargets] = useState<string[]>(["6lu7", "1m17"]);
  const [ligandCount, setLigandCount] = useState<number>(5);
  
  // Execution state
  const [status, setStatus] = useState<"idle" | "running" | "completed">("idle");
  const [progress, setProgress] = useState<number>(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  
  // Display tab state for results
  const [activeTab, setActiveTab] = useState<"chart" | "table" | "insights">("chart");
  const [activeMetric, setActiveMetric] = useState<"affinity" | "rmsd" | "time" | "successRate">("affinity");

  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  // Helper to get monochromatic colors for algorithms
  const getAlgoColor = (algoId: string) => {
    if (isDark) {
      switch (algoId) {
        case "vina": return "#ffffff"; // pure white
        case "ledock": return "#e4e4e7"; // zinc-200
        case "glide_em": return "#a1a1aa"; // zinc-400
        case "deepdock": return "#71717a"; // zinc-500
        default: return "#3f3f46"; // zinc-700
      }
    } else {
      switch (algoId) {
        case "vina": return "#09090b"; // zinc-950 (black)
        case "ledock": return "#27272a"; // zinc-800
        case "glide_em": return "#52525b"; // zinc-600
        case "deepdock": return "#8e8e93"; // gray-500
        default: return "#a1a1aa"; // zinc-400
      }
    }
  };

  // Handle run simulation
  const startBenchmark = () => {
    if (selectedAlgos.length === 0) {
      alert("Please select at least one algorithm to evaluate.");
      return;
    }
    if (selectedTargets.length === 0) {
      alert("Please select at least one protein target to standardise against.");
      return;
    }

    setStatus("running");
    setProgress(0);
    setLogs([]);
    setResults([]);

    const runLogs: LogEntry[] = [];
    const addLog = (message: string, type: "info" | "success" | "warning" = "info") => {
      const entry: LogEntry = {
        timestamp: new Date().toLocaleTimeString(),
        message,
        type
      };
      runLogs.push(entry);
      setLogs([...runLogs]);
    };

    addLog("🔬 Initialization of Standard Biopharma Docking Benchmark Suite...", "info");
    addLog(`📋 Active Protein Targets: ${selectedTargets.map(t => t.toUpperCase()).join(", ")}`, "info");
    addLog(`⚙️ Selected Algorithms: ${selectedAlgos.map(a => ALGORITHMS.find(al => al.id === a)?.name).join(", ")}`, "info");
    addLog(`🧪 Ligand Test Size: ${ligandCount} unique ligands per target`, "info");
    addLog("⚙️ Generating uniform ligand geometries and docking grid coordinates...", "info");

    const totalSteps = selectedAlgos.length * selectedTargets.length * ligandCount;
    let currentStep = 0;
    let algoIdx = 0;
    let targetIdx = 0;
    let ligandIdx = 0;

    const intervalId = setInterval(() => {
      if (currentStep >= totalSteps) {
        clearInterval(intervalId);
        
        // Compute final results with stable random noise centered around algorithm defaults
        const finalResults: BenchmarkResult[] = selectedAlgos.map(algoId => {
          const config = ALGORITHMS.find(a => a.id === algoId)!;
          const noise = Math.random() - 0.5;
          const affinity = Number((config.baseAffinity + noise * 0.4).toFixed(2));
          const rmsd = Number(Math.max(0.5, config.baseRmsd + noise * 0.3).toFixed(2));
          const time = Number(Math.max(0.5, config.baseTime + noise * 1.5).toFixed(2));
          const successRate = Number(Math.min(100, Math.max(10, Math.round(config.baseSuccessRate + noise * 8))));
          
          return {
            algorithmId: algoId,
            algorithmName: config.name,
            color: getAlgoColor(algoId),
            affinity,
            rmsd,
            time,
            successRate
          };
        });

        setResults(finalResults);
        setStatus("completed");
        setProgress(100);
        addLog("✨ All calculations compiled! Synthesizing benchmark comparisons...", "success");
        addLog("📊 Comparative charts generated successfully. Review results in the analysis viewer.", "success");
        return;
      }

      // Progress one simulation sub-step
      const currentAlgoId = selectedAlgos[algoIdx];
      const currentTargetId = selectedTargets[targetIdx];
      const algoConfig = ALGORITHMS.find(a => a.id === currentAlgoId)!;
      const targetConfig = STANDARDIZED_TARGETS.find(t => t.id === currentTargetId)!;
      const ligandName = BENCHMARK_LIGANDS[ligandIdx % BENCHMARK_LIGANDS.length];

      const stepNoise = Math.random() - 0.5;
      const stepAffinity = (algoConfig.baseAffinity + stepNoise * 1.8).toFixed(1);
      const stepRmsd = Math.max(0.2, algoConfig.baseRmsd + stepNoise * 1.2).toFixed(2);
      const stepTime = Math.max(0.1, algoConfig.baseTime * (0.8 + Math.random() * 0.4)).toFixed(1);

      addLog(
        `[${algoConfig.name}] Docking ${ligandName} to PDB ${targetConfig.pdbId} (${targetConfig.name})...`,
        "info"
      );
      
      if (Math.random() > 0.3) {
        addLog(
          `  └> RESULT: Binding energy = ${stepAffinity} kcal/mol | RMSD = ${stepRmsd} Å | Compute Time = ${stepTime}s`,
          Number(stepRmsd) < 2.0 ? "success" : "warning"
        );
      }

      currentStep++;
      setProgress(Math.round((currentStep / totalSteps) * 98));

      ligandIdx++;
      if (ligandIdx >= ligandCount) {
        ligandIdx = 0;
        targetIdx++;
        if (targetIdx >= selectedTargets.length) {
          targetIdx = 0;
          algoIdx++;
        }
      }
    }, 250);
  };

  const toggleAlgo = (id: string) => {
    if (selectedAlgos.includes(id)) {
      setSelectedAlgos(selectedAlgos.filter(a => a !== id));
    } else {
      setSelectedAlgos([...selectedAlgos, id]);
    }
  };

  const toggleTarget = (id: string) => {
    if (selectedTargets.includes(id)) {
      setSelectedTargets(selectedTargets.filter(t => t !== id));
    } else {
      setSelectedTargets([...selectedTargets, id]);
    }
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(results, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Docking_Benchmark_Study_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const getWinner = (metric: "affinity" | "rmsd" | "time" | "successRate") => {
    if (results.length === 0) return null;
    let winner = results[0];
    results.forEach(res => {
      if (metric === "affinity") {
        if (res.affinity < winner.affinity) winner = res;
      } else if (metric === "rmsd") {
        if (res.rmsd < winner.rmsd) winner = res;
      } else if (metric === "time") {
        if (res.time < winner.time) winner = res;
      } else if (metric === "successRate") {
        if (res.successRate > winner.successRate) winner = res;
      }
    });
    return winner;
  };

  return (
    <div className={`space-y-6 transition-colors duration-200 ${isDark ? "text-slate-100" : "text-slate-800"}`}>
      {/* Introduction */}
      <div className={`p-5 border rounded-2xl transition-colors duration-200 ${
        isDark ? "bg-zinc-950 border-zinc-800" : "bg-zinc-50 border-zinc-200"
      }`}>
        <div className="flex gap-3">
          <Award className={`flex-shrink-0 mt-0.5 ${isDark ? "text-zinc-300" : "text-zinc-800"}`} size={18} />
          <div className="space-y-1">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider">Algorithmic Benchmarking Suite</h4>
            <p className="text-xs leading-relaxed opacity-90">
              Run comparative simulations across leading biomolecular docking tools. Evaluate genetic empirical algorithms 
              against machine learning score-predictors and diffusion-based generative neural networks using standard crystal targets 
              from the Protein Data Bank (PDB). This helps select the appropriate docking engine for clinical studies.
            </p>
          </div>
        </div>
      </div>

      <div className={`grid grid-cols-1 ${isMobileCompact ? "" : "xl:grid-cols-12"} gap-6`}>
        {/* Controls (Left Panel) */}
        <div className={`${isMobileCompact ? "" : "xl:col-span-5"} space-y-6`}>
          <div className={`border p-5 rounded-2xl space-y-5 shadow-xs transition-colors duration-200 ${
            isDark ? "bg-zinc-950 border-zinc-800" : "bg-white border-zinc-200"
          }`}>
            <h3 className="text-xs font-mono font-bold border-b pb-2 uppercase tracking-widest flex items-center gap-1.5">
              <Cpu size={14} className="text-zinc-900 dark:text-zinc-100" />
              <span>1. Benchmark Parameters</span>
            </h3>

            {/* Target Selectors */}
            <div className="space-y-2.5">
              <span className="text-3xs font-mono font-bold text-slate-500 uppercase tracking-wider block">Standardized Targets</span>
              <div className="space-y-2">
                {STANDARDIZED_TARGETS.map(target => (
                  <div
                    key={target.id}
                    onClick={() => status !== "running" && toggleTarget(target.id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      selectedTargets.includes(target.id)
                        ? "border-black dark:border-white bg-zinc-900/5 dark:bg-zinc-100/5 ring-1 ring-zinc-900/20 dark:ring-zinc-100/20"
                        : isDark ? "border-zinc-800 bg-zinc-900/40 hover:bg-zinc-900" : "border-zinc-100 bg-zinc-50/50 hover:bg-zinc-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${selectedTargets.includes(target.id) ? "bg-black dark:bg-white" : "bg-zinc-400"}`} />
                        <span className="text-xs font-bold font-mono">{target.pdbId}</span>
                      </div>
                      <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                        isDark ? "bg-zinc-800 text-zinc-400" : "bg-zinc-200/60 text-zinc-650"
                      }`}>{target.type}</span>
                    </div>
                    <span className="text-2xs font-semibold block mt-1">{target.name}</span>
                    <p className="text-3xs text-slate-450 mt-1 leading-snug">{target.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Algorithm Selectors */}
            <div className="space-y-2.5 pt-1">
              <span className="text-3xs font-mono font-bold text-slate-500 uppercase tracking-wider block">Algorithms to Evaluate</span>
              <div className="space-y-2">
                {ALGORITHMS.map(algo => (
                  <div
                    key={algo.id}
                    onClick={() => status !== "running" && toggleAlgo(algo.id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      selectedAlgos.includes(algo.id)
                        ? "border-black dark:border-white bg-zinc-900/5 dark:bg-zinc-100/5 ring-1 ring-zinc-900/20 dark:ring-zinc-100/20"
                        : isDark ? "border-zinc-800 bg-zinc-900/40 hover:bg-zinc-900" : "border-zinc-100 bg-zinc-50/50 hover:bg-zinc-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getAlgoColor(algo.id) }} />
                          <span className="text-xs font-bold font-sans">{algo.name}</span>
                        </div>
                        <span className="text-3xs font-mono text-slate-500 mt-0.5 block">{algo.type}</span>
                      </div>
                      <span className={`text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${
                        selectedAlgos.includes(algo.id)
                          ? "border-black dark:border-white text-black dark:text-white"
                          : isDark ? "border-zinc-800 text-zinc-500" : "border-zinc-200 text-zinc-400"
                      }`}>{selectedAlgos.includes(algo.id) ? "Selected" : "Omit"}</span>
                    </div>
                    <p className="text-3xs text-slate-450 mt-1 leading-snug">{algo.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Test Case Sizes */}
            <div className="space-y-3 pt-1">
              <div className="flex justify-between items-center">
                <span className="text-3xs font-mono font-bold text-slate-500 uppercase tracking-wider">Ligand Sample Set Size</span>
                <span className="text-xs font-mono font-bold text-black dark:text-white">{ligandCount} compounds</span>
              </div>
              <input
                type="range"
                min="3"
                max="15"
                step="1"
                disabled={status === "running"}
                value={ligandCount}
                onChange={(e) => setLigandCount(Number(e.target.value))}
                className="w-full h-1 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-black dark:accent-white disabled:opacity-50"
              />
              <div className="flex justify-between text-3xs font-mono text-slate-450">
                <span>Quick Test (3)</span>
                <span>Standard (5)</span>
                <span>Thorough (15)</span>
              </div>
            </div>

            {/* Trigger buttons */}
            <div className="pt-2">
              {status === "running" ? (
                <div className="space-y-3">
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2.5 overflow-hidden border dark:border-zinc-700">
                    <div
                      className="bg-zinc-900 dark:bg-zinc-100 h-100 transition-all duration-300 rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-3xs font-mono">
                    <span className="text-zinc-500 font-bold animate-pulse">RUNNING SIMULATION...</span>
                    <span>{progress}% Completed</span>
                  </div>
                </div>
              ) : (
                <button
                  onClick={startBenchmark}
                  className="w-full flex items-center justify-center gap-2 bg-black hover:bg-zinc-900 dark:bg-white dark:hover:bg-zinc-100 dark:text-black text-white font-bold py-3 px-4 rounded-xl text-xs font-mono transition shadow-md cursor-pointer"
                >
                  <Play size={13} fill="currentColor" />
                  <span>Execute Benchmark Study</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Console / Results (Right Panel) */}
        <div className={`${isMobileCompact ? "" : "xl:col-span-7"} flex flex-col`}>
          {status === "idle" && (
            <div className={`border p-8 rounded-2xl flex flex-col items-center justify-center text-center flex-grow shadow-xs min-h-[500px] transition-colors duration-200 ${
              isDark ? "bg-zinc-950 border-zinc-800" : "bg-white border-zinc-200"
            }`}>
              <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-950 dark:text-zinc-100 mb-4 animate-pulse">
                <BarChart2 size={24} />
              </div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">No Active Study Registered</h4>
              <p className="text-xs text-slate-450 mt-1 max-w-sm">
                Select your target templates and algorithm models on the left, then click <strong>Execute Benchmark Study</strong> to run standard molecular simulations and view analysis charts.
              </p>
            </div>
          )}

          {status === "running" && (
            <div className="bg-zinc-950 text-zinc-100 font-mono text-3xs p-5 rounded-2xl overflow-hidden flex flex-col flex-grow shadow-lg border border-zinc-800 min-h-[500px]">
              <div className="border-b border-zinc-800 pb-3 mb-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Terminal size={14} className="text-zinc-300 animate-pulse" />
                  <span className="font-bold text-zinc-300">BENCHMARK RUNTIME MONITOR</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-zinc-100 animate-ping" />
                  <span className="text-[10px] text-zinc-400">LIVE PROCESS</span>
                </div>
              </div>

              <div className="flex-grow overflow-y-auto space-y-2 h-[420px] scrollbar-thin scrollbar-thumb-zinc-800">
                {logs.map((log, index) => (
                  <div key={index} className="flex gap-2.5 items-start leading-normal">
                    <span className="text-zinc-600 flex-shrink-0">[{log.timestamp}]</span>
                    <span className={`px-1.5 rounded flex-shrink-0 uppercase font-bold text-[8px] border ${
                      log.type === "success" 
                        ? "bg-zinc-900 text-white border-zinc-700" 
                        : log.type === "warning"
                          ? "bg-zinc-800 text-zinc-300 border-zinc-700"
                          : "bg-zinc-900 text-zinc-400 border-zinc-800"
                    }`}>
                      {log.type}
                    </span>
                    <span className={`flex-grow break-all ${
                      log.type === "success" 
                        ? "text-zinc-200 font-semibold" 
                        : log.type === "warning"
                          ? "text-zinc-300"
                          : "text-zinc-400"
                    }`}>{log.message}</span>
                  </div>
                ))}
                <div ref={terminalEndRef} />
              </div>

              <div className="border-t border-zinc-800 pt-3 mt-4 text-zinc-500 flex justify-between">
                <span>Active Target: {selectedTargets[0]?.toUpperCase()}</span>
                <span>Trace Stream Active</span>
              </div>
            </div>
          )}

          {status === "completed" && (
            <div className={`border rounded-2xl flex flex-col flex-grow shadow-xs transition-colors duration-200 overflow-hidden ${
              isDark ? "bg-zinc-950 border-zinc-800" : "bg-white border-zinc-200"
            }`}>
              {/* Header with Navigation */}
              <div className={`px-5 py-4 border-b flex flex-wrap justify-between items-center gap-3 transition-colors ${
                isDark ? "bg-zinc-900/40 border-zinc-800" : "bg-zinc-50 border-zinc-200"
              }`}>
                <div>
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider">Benchmark Results Dashboard</h4>
                  <p className="text-3xs text-slate-500 mt-0.5">Comparative metrics aggregated over {selectedTargets.length} PDB targets.</p>
                </div>

                <div className="flex items-center gap-1.5 p-1 rounded-lg border dark:border-zinc-850 bg-zinc-50 dark:bg-zinc-900">
                  <button
                    onClick={() => setActiveTab("chart")}
                    className={`px-3 py-1.5 rounded-md text-2xs font-semibold flex items-center gap-1 cursor-pointer transition ${
                      activeTab === "chart"
                        ? isDark ? "bg-zinc-800 text-white border border-zinc-700 shadow" : "bg-black text-white border border-black shadow"
                        : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                    }`}
                  >
                    <BarChart2 size={12} />
                    <span>Bar Chart</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("table")}
                    className={`px-3 py-1.5 rounded-md text-2xs font-semibold flex items-center gap-1 cursor-pointer transition ${
                      activeTab === "table"
                        ? isDark ? "bg-zinc-800 text-white border border-zinc-700 shadow" : "bg-black text-white border border-black shadow"
                        : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                    }`}
                  >
                    <Table size={12} />
                    <span>Comparison Table</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("insights")}
                    className={`px-3 py-1.5 rounded-md text-2xs font-semibold flex items-center gap-1 cursor-pointer transition ${
                      activeTab === "insights"
                        ? isDark ? "bg-zinc-800 text-white border border-zinc-700 shadow" : "bg-black text-white border border-black shadow"
                        : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                    }`}
                  >
                    <Award size={12} />
                    <span>Scientific Insights</span>
                  </button>
                </div>
              </div>

              {/* Chart Tab Content */}
              {activeTab === "chart" && (
                <div className="p-5 flex-grow flex flex-col space-y-5">
                  {/* Metric Selectors */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "affinity", label: "Binding Energy", unit: "kcal/mol", desc: "Lower is better (stronger bound)" },
                      { id: "rmsd", label: "RMSD Accuracy", unit: "Å", desc: "Lower is better (tighter alignment)" },
                      { id: "time", label: "Docking Speed", unit: "sec/ligand", desc: "Lower is better (faster runtime)" },
                      { id: "successRate", label: "Success Rate", unit: "% (<2.0Å)", desc: "Higher is better (crystal fidelity)" }
                    ].map(metric => (
                      <button
                        key={metric.id}
                        onClick={() => setActiveMetric(metric.id as any)}
                        className={`px-3 py-2 rounded-xl border text-left cursor-pointer transition ${
                          activeMetric === metric.id
                            ? "border-black bg-black text-white dark:border-white dark:bg-zinc-800 dark:text-white shadow-xs"
                            : isDark ? "border-zinc-800 bg-zinc-900/20 text-slate-400 hover:bg-zinc-900" : "border-zinc-100 bg-zinc-50/20 text-slate-650 hover:bg-zinc-50"
                        }`}
                      >
                        <span className="text-[10px] font-bold block">{metric.label}</span>
                        <span className="text-[8px] font-mono text-zinc-500">{metric.desc}</span>
                      </button>
                    ))}
                  </div>

                  {/* Recharts Container */}
                  <div className="h-[280px] w-full flex-grow relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={results}
                        margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#27272a" : "#f1f5f9"} />
                        <XAxis 
                          dataKey="algorithmName" 
                          stroke={isDark ? "#71717a" : "#64748b"} 
                          fontSize={10}
                          tickLine={false}
                        />
                        <YAxis 
                          stroke={isDark ? "#71717a" : "#64748b"} 
                          fontSize={10} 
                          tickLine={false}
                          domain={activeMetric === "affinity" ? ["auto", 0] : [0, "auto"]}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: isDark ? "#09090b" : "#ffffff",
                            borderColor: isDark ? "#27272a" : "#e2e8f0",
                            color: isDark ? "#f4f4f5" : "#0f172a",
                            borderRadius: "8px",
                            fontSize: "11px",
                            fontFamily: "monospace"
                          }}
                        />
                        <Bar 
                          dataKey={activeMetric} 
                          radius={[4, 4, 0, 0]}
                          maxBarSize={45}
                        >
                          {results.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Summary Footer */}
                  <div className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 ${
                    isDark ? "bg-zinc-900/50 border-zinc-800" : "bg-zinc-50 border-zinc-200"
                  }`}>
                    <div className="space-y-0.5">
                      <span className="text-3xs font-mono font-bold text-slate-500 uppercase tracking-wider block">Best Performer</span>
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getWinner(activeMetric)?.color }} />
                        <span className="text-xs font-bold">{getWinner(activeMetric)?.algorithmName}</span>
                      </div>
                    </div>
                    <div className="text-right sm:text-left font-mono">
                      <span className="text-3xs font-mono font-bold text-slate-500 uppercase tracking-wider block">Value Recorded</span>
                      <span className="text-xs font-bold text-black dark:text-white">
                        {getWinner(activeMetric)?.[activeMetric]} {activeMetric === "affinity" ? "kcal/mol" : activeMetric === "rmsd" ? "Å" : activeMetric === "time" ? "seconds" : "% success"}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Table Tab Content */}
              {activeTab === "table" && (
                <div className="p-5 flex-grow overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className={`border-b transition-colors ${isDark ? "border-zinc-800 bg-zinc-900/20 text-zinc-400" : "border-zinc-200 bg-zinc-50 text-slate-500"}`}>
                        <th className="py-2.5 px-3 font-mono font-bold uppercase tracking-wider">Algorithm Model</th>
                        <th className="py-2.5 px-3 font-mono font-bold uppercase tracking-wider text-right">Affinity (kcal/mol)</th>
                        <th className="py-2.5 px-3 font-mono font-bold uppercase tracking-wider text-right">RMSD (Å)</th>
                        <th className="py-2.5 px-3 font-mono font-bold uppercase tracking-wider text-right">Time (s/lig)</th>
                        <th className="py-2.5 px-3 font-mono font-bold uppercase tracking-wider text-right">Success Rate (%)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                      {results.map((res, i) => (
                        <tr key={i} className={`hover:bg-zinc-50/40 dark:hover:bg-zinc-900/20 transition-colors`}>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: res.color }} />
                              <span className="font-bold">{res.algorithmName}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-slate-600 dark:text-zinc-350">{res.affinity}</td>
                          <td className="py-3 px-3 text-right font-mono text-slate-600 dark:text-zinc-350">{res.rmsd} Å</td>
                          <td className="py-3 px-3 text-right font-mono text-slate-600 dark:text-zinc-350">{res.time}s</td>
                          <td className="py-3 px-3 text-right font-mono">
                            <span className={`px-2 py-0.5 rounded-md font-bold ${
                              res.successRate >= 80 
                                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" 
                                : res.successRate >= 65 
                                  ? "bg-zinc-700 text-zinc-100 dark:bg-zinc-800 dark:text-zinc-200"
                                  : "bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                            }`}>{res.successRate}%</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Insights Tab Content */}
              {activeTab === "insights" && (
                <div className="p-5 flex-grow space-y-4 text-xs leading-relaxed overflow-y-auto max-h-[360px]">
                  <div className={`p-4 rounded-xl border ${
                    isDark ? "bg-zinc-900/30 border-zinc-800" : "bg-zinc-50 border-zinc-200"
                  }`}>
                    <h5 className="font-bold flex items-center gap-1 text-zinc-900 dark:text-zinc-150 uppercase tracking-wider text-[11px] mb-2">
                      <Award size={13} />
                      <span>EXECUTIVE BIOPHYSICAL ANALYSIS SUMMARY</span>
                    </h5>
                    <p className="opacity-90">
                      Based on running <strong>{ligandCount} unique ligand trials</strong> against <strong>{selectedTargets.length} PDB structural templates</strong>, the following biophysical behaviors were logged:
                    </p>
                    <ul className="space-y-3 mt-3">
                      <li className="flex items-start gap-2">
                        <ChevronRight className="flex-shrink-0 text-zinc-500 mt-0.5" size={12} />
                        <div>
                          <strong>Affinity Modeling:</strong>{" "}
                          <span className="font-semibold text-zinc-800 dark:text-white">{getWinner("affinity")?.algorithmName}</span> demonstrated the highest relative binding capability at{" "}
                          <span className="font-mono font-bold text-zinc-800 dark:text-white">{getWinner("affinity")?.affinity} kcal/mol</span>. This indicates excellent physical energy minimization capability across dense active pockets.
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="flex-shrink-0 text-zinc-500 mt-0.5" size={12} />
                        <div>
                          <strong>Structural Accuracy:</strong>{" "}
                          <span className="font-semibold text-zinc-800 dark:text-white">{getWinner("rmsd")?.algorithmName}</span> showed the best geometric fidelity with an average RMSD of{" "}
                          <span className="font-mono font-bold text-zinc-800 dark:text-white">{getWinner("rmsd")?.rmsd} Å</span> compared to PDB co-crystallized poses. This is highly suitable for high-confidence pocket validation.
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="flex-shrink-0 text-zinc-500 mt-0.5" size={12} />
                        <div>
                          <strong>Computational Throughput:</strong>{" "}
                          <span className="font-semibold text-zinc-800 dark:text-white">{getWinner("time")?.algorithmName}</span> is the performance speed leader, completing each docking in{" "}
                          <span className="font-mono font-bold text-zinc-800 dark:text-white">{getWinner("time")?.time} seconds</span>. This represents a significant acceleration suitable for virtual screening of millions of molecules.
                        </div>
                      </li>
                    </ul>
                  </div>

                  <div className={`p-4 rounded-xl border ${
                    isDark ? "bg-zinc-900/20 border-zinc-850 text-zinc-300" : "bg-zinc-100/50 border-zinc-200 text-zinc-900"
                  }`}>
                    <h5 className="font-bold flex items-center gap-1 text-zinc-900 dark:text-zinc-100 uppercase tracking-wider text-[11px] mb-1.5">
                      <AlertTriangle size={13} />
                      <span>RECOMMENDED CLINICAL DEPLOYMENT RULE</span>
                    </h5>
                    <p className="leading-relaxed opacity-95 text-3xs">
                      If accuracy and crystal pocket alignment are critical (e.g. lead optimization), deploy <strong>DiffDock-L (Diffusion)</strong>. If performing ultra-high-throughput library screening of &gt;100k compounds where computational cost is highly constrained, utilize <strong>DeepDock GNN</strong> to prune candidates, followed by <strong>AutoDock Vina</strong> verification.
                    </p>
                  </div>
                </div>
              )}

              {/* Action Footer */}
              <div className={`px-5 py-3 border-t flex justify-between items-center text-3xs font-mono transition-colors ${
                isDark ? "bg-zinc-900/20 border-zinc-800 text-slate-500" : "bg-zinc-50 border-zinc-150 text-slate-450"
              }`}>
                <button
                  onClick={handleExportData}
                  className="flex items-center gap-1 text-zinc-900 dark:text-zinc-100 hover:underline cursor-pointer font-bold"
                >
                  <Download size={11} />
                  <span>Export JSON study report</span>
                </button>
                <button
                  onClick={() => setStatus("idle")}
                  className="flex items-center gap-1 text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <RotateCcw size={11} />
                  <span>Reset Study Parameters</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
