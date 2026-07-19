import React from "react";
import { Prediction, ShapleyFeature } from "../types";
import { ShieldAlert, Activity, CheckCircle, Info, BookOpen } from "lucide-react";

interface ExplainableAIDashboardProps {
  prediction: Prediction;
  isDark?: boolean;
  isMobileCompact?: boolean;
}

export default function ExplainableAIDashboard({ prediction, isDark = false, isMobileCompact = false }: ExplainableAIDashboardProps) {
  const getSeverityStyles = (sev: Prediction["severity"]) => {
    switch (sev) {
      case "Contraindicated":
        return {
          bg: isDark ? "bg-red-950/20 border-red-900/60 text-red-200" : "bg-red-50/80 border-red-100 text-red-950",
          badge: isDark ? "bg-red-950/40 text-red-400 border border-red-900/50" : "bg-red-100 text-red-700 border border-red-200",
          dot: "bg-red-600",
          text: isDark ? "text-red-400" : "text-red-700",
        };
      case "Major":
        return {
          bg: isDark ? "bg-orange-950/20 border-orange-900/60 text-orange-200" : "bg-orange-50/80 border-orange-100 text-orange-950",
          badge: isDark ? "bg-orange-950/40 text-orange-400 border border-orange-900/50 font-semibold" : "bg-orange-100 text-orange-700 border border-orange-200 font-semibold",
          dot: "bg-orange-600",
          text: isDark ? "text-orange-400" : "text-orange-700",
        };
      case "Moderate":
        return {
          bg: isDark ? "bg-[#2e2316]/60 border-amber-900/60 text-amber-200" : "bg-amber-50/80 border-amber-100 text-amber-950",
          badge: isDark ? "bg-amber-950/40 text-amber-400 border border-amber-900/50 font-semibold" : "bg-amber-100 text-amber-700 border border-amber-200 font-semibold",
          dot: "bg-amber-600",
          text: isDark ? "text-amber-400" : "text-amber-700",
        };
      case "Minor":
        return {
          bg: isDark ? "bg-zinc-900/60 border-zinc-800 text-zinc-200" : "bg-zinc-50 border-zinc-200 text-zinc-850",
          badge: isDark ? "bg-zinc-800 text-zinc-300 border border-zinc-700" : "bg-zinc-100 text-zinc-800 border border-zinc-200",
          dot: "bg-zinc-600",
          text: isDark ? "text-zinc-400" : "text-zinc-650",
        };
      default:
        return {
          bg: isDark ? "bg-emerald-950/20 border-emerald-900/60 text-emerald-200" : "bg-emerald-50/80 border-emerald-100 text-emerald-950",
          badge: isDark ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/50" : "bg-emerald-100 text-emerald-700 border border-emerald-200",
          dot: "bg-emerald-600",
          text: isDark ? "text-emerald-400" : "text-emerald-700",
        };
    }
  };

  const style = getSeverityStyles(prediction.severity);

  return (
    <div className="space-y-6">
      {/* I. DRUG PROFILE METADATA */}
      <div className={`grid grid-cols-1 ${isMobileCompact ? "" : "md:grid-cols-2"} gap-4 border p-5 rounded-xl shadow-xs transition-colors duration-200 ${
        isDark ? "bg-[#18181b] border-zinc-800" : "bg-white border-slate-200"
      }`}>
        {/* Drug A profile */}
        <div className={`space-y-3 border-b pb-4 ${isMobileCompact ? "" : "md:pb-0 md:border-b-0 md:border-r pr-0 md:pr-4"} border-slate-200 dark:border-zinc-800`}>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-900 dark:bg-zinc-100" />
            <h4 className={`text-sm font-bold tracking-tight uppercase ${isDark ? "text-slate-100" : "text-slate-900"}`}>
              {prediction.drugA} Profile
            </h4>
          </div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-2 text-xs font-mono">
            <div className={isDark ? "text-slate-500" : "text-slate-400"}>GENERIC NAME</div>
            <div className={`font-sans font-medium break-words ${isDark ? "text-slate-300" : "text-slate-700"}`}>
              {prediction.drugAGenericName || "Not Available"}
            </div>
            <div className={isDark ? "text-slate-500" : "text-slate-400"}>BRAND NAME</div>
            <div className={`font-sans font-medium break-words ${isDark ? "text-slate-300" : "text-slate-700"}`}>
              {prediction.drugABrandName || "Not Available"}
            </div>
            <div className={isDark ? "text-slate-500" : "text-slate-400"}>DRUG CLASS</div>
            <div className={`font-sans font-medium break-words ${isDark ? "text-slate-300" : "text-slate-700"}`}>
              {prediction.drugADrugClass || "Not Available"}
            </div>
          </div>
        </div>

        {/* Drug B profile */}
        <div className={`space-y-3 ${isMobileCompact ? "pl-0" : "pl-0 md:pl-4"}`}>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 dark:bg-zinc-500" />
            <h4 className={`text-sm font-bold tracking-tight uppercase ${isDark ? "text-slate-100" : "text-slate-900"}`}>
              {prediction.drugB} Profile
            </h4>
          </div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-2 text-xs font-mono">
            <div className={isDark ? "text-slate-500" : "text-slate-400"}>GENERIC NAME</div>
            <div className={`font-sans font-medium break-words ${isDark ? "text-slate-300" : "text-slate-700"}`}>
              {prediction.drugBGenericName || "Not Available"}
            </div>
            <div className={isDark ? "text-slate-500" : "text-slate-400"}>BRAND NAME</div>
            <div className={`font-sans font-medium break-words ${isDark ? "text-slate-300" : "text-slate-700"}`}>
              {prediction.drugBBrandName || "Not Available"}
            </div>
            <div className={isDark ? "text-slate-500" : "text-slate-400"}>DRUG CLASS</div>
            <div className={`font-sans font-medium break-words ${isDark ? "text-slate-300" : "text-slate-700"}`}>
              {prediction.drugBDrugClass || "Not Available"}
            </div>
          </div>
        </div>
      </div>

      {/* II. CLINICAL RISK EVALUATION PARAMETERS (BENTO-STYLE) */}
      <div className={`grid grid-cols-1 ${isMobileCompact ? "" : "md:grid-cols-3"} gap-6 border p-5 rounded-xl shadow-xs transition-colors duration-200 ${
        isDark ? "bg-[#18181b] border-zinc-800" : "bg-white border-slate-200"
      }`}>
        <div className={`${isMobileCompact ? "" : "md:col-span-3"} pb-3 border-b border-slate-200 dark:border-zinc-850 flex items-center gap-2`}>
          <ShieldAlert size={16} className="text-red-500" />
          <h4 className={`text-xs font-mono font-semibold tracking-wider uppercase ${isDark ? "text-slate-200" : "text-slate-850"}`}>
            CLINICAL RISK EVALUATION PARAMETERS
          </h4>
        </div>

        {/* Column 1: Interaction Detected & Probabilities */}
        <div className="space-y-4 text-xs">
          <div>
            <span className={`block text-3xs font-mono ${isDark ? "text-slate-500" : "text-slate-400"}`}>INTERACTION DETECTED</span>
            <span className={`text-sm font-semibold transition-colors ${isDark ? "text-slate-200" : "text-slate-800"}`}>
              {prediction.interactionDetected || "Yes"}
            </span>
          </div>
          <div>
            <span className={`block text-3xs font-mono ${isDark ? "text-slate-500" : "text-slate-400"}`}>PREDICTION PROBABILITY</span>
            <span className={`text-sm font-mono font-bold transition-colors ${isDark ? "text-slate-200" : "text-slate-800"}`}>
              {prediction.predictionProbability !== undefined ? `${prediction.predictionProbability}%` : "Not Available"}
            </span>
          </div>
          <div>
            <span className={`block text-3xs font-mono ${isDark ? "text-slate-500" : "text-slate-400"}`}>INTERACTION TYPE</span>
            <span className={`text-sm font-semibold transition-colors ${isDark ? "text-slate-200" : "text-slate-800"}`}>
              {prediction.interactionType || "Not Available"}
            </span>
          </div>
        </div>

        {/* Column 2: Severity, Risk Level & Evidence Level */}
        <div className="space-y-4 text-xs">
          <div>
            <span className={`block text-3xs font-mono ${isDark ? "text-slate-500" : "text-slate-400"}`}>SEVERITY ASSIGNMENT</span>
            <div className="mt-1">
              <span className={`px-2.5 py-0.5 rounded text-2xs font-bold tracking-wide ${style.badge}`}>
                {prediction.severity}
              </span>
            </div>
          </div>
          <div>
            <span className={`block text-3xs font-mono ${isDark ? "text-slate-500" : "text-slate-400"}`}>RISK LEVEL</span>
            <div className="mt-1">
              <span className={`px-2.5 py-0.5 rounded text-2xs font-bold tracking-wide ${
                prediction.riskLevel === "Severe" ? "bg-red-950/40 text-red-400 border border-red-900/50" :
                prediction.riskLevel === "High" ? "bg-orange-950/40 text-orange-400 border border-orange-900/50" :
                prediction.riskLevel === "Medium" ? "bg-amber-950/40 text-amber-400 border border-amber-900/50" :
                "bg-zinc-850 text-zinc-300 border border-zinc-750"
              }`}>
                {prediction.riskLevel || "Not Available"}
              </span>
            </div>
          </div>
          <div>
            <span className={`block text-3xs font-mono ${isDark ? "text-slate-500" : "text-slate-400"}`}>EVIDENCE LEVEL</span>
            <div className="mt-1">
              <span className={`px-2.5 py-0.5 rounded text-2xs font-bold tracking-wide ${
                prediction.evidenceLevel === "High" ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/50" :
                prediction.evidenceLevel === "Moderate" ? "bg-zinc-800 text-zinc-300 border border-zinc-700" :
                "bg-zinc-850 text-zinc-300 border border-zinc-750"
              }`}>
                {prediction.evidenceLevel || "Not Available"}
              </span>
            </div>
          </div>
        </div>

        {/* Column 3: Clinical Recommendation & Progress Confidence */}
        <div className="space-y-4 text-xs flex flex-col justify-between">
          <div>
            <span className={`block text-3xs font-mono ${isDark ? "text-slate-500" : "text-slate-400"}`}>CLINICAL RECOMMENDATION</span>
            <div className="mt-1">
              <span className={`inline-block px-2.5 py-1 rounded text-xs font-bold ${
                prediction.recommendation === "Contraindicated" ? "bg-red-600 text-white" :
                prediction.recommendation === "Avoid Combination" ? "bg-orange-500 text-white" :
                prediction.recommendation === "Dose Adjustment" ? "bg-amber-500 text-slate-950" :
                prediction.recommendation === "Monitor" ? "bg-black text-white dark:bg-white dark:text-black" :
                "bg-zinc-800 text-white dark:bg-zinc-200 dark:text-black"
              }`}>
                {prediction.recommendation || "Not Available"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  className={isDark ? "stroke-slate-800" : "stroke-slate-200"}
                  strokeWidth="4"
                  fill="transparent"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  className={prediction.severity === "Contraindicated" || prediction.severity === "Major" ? "stroke-red-600" : "stroke-zinc-900 dark:stroke-zinc-100"}
                  strokeWidth="4"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 20}
                  strokeDashoffset={2 * Math.PI * 20 * (1 - prediction.confidence / 100)}
                />
              </svg>
              <span className={`text-2xs font-mono font-bold transition-colors ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                {prediction.confidence}%
              </span>
            </div>
            <div className="text-left font-mono">
              <div className={`text-3xs ${isDark ? "text-slate-500" : "text-slate-400"}`}>GNN ENGINE</div>
              <div className={`text-3xs font-semibold transition-colors ${isDark ? "text-slate-400" : "text-slate-600"}`}>CONFIDENCE</div>
            </div>
          </div>
        </div>

        {/* Row for Specific Mechanisms, Clinical Effects and Monitoring Advice */}
        <div className={`${isMobileCompact ? "" : "md:col-span-3"} pt-4 border-t grid grid-cols-1 ${isMobileCompact ? "" : "md:grid-cols-3"} gap-6 text-xs ${isDark ? "border-zinc-800" : "border-slate-100"}`}>
          <div>
            <span className={`block text-3xs font-mono uppercase tracking-wider mb-2 ${isDark ? "text-slate-500" : "text-slate-400"}`}>Mechanisms Checklist</span>
            {prediction.mechanismsList && prediction.mechanismsList.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {prediction.mechanismsList.map((m, idx) => (
                  <span key={idx} className={`px-2 py-0.5 rounded-full text-3xs border font-mono ${
                    isDark ? "bg-zinc-900 border-zinc-800 text-zinc-300" : "bg-slate-50 border-slate-200 text-slate-750"
                  }`}>
                    {m}
                  </span>
                ))}
              </div>
            ) : (
              <span className={`text-xs font-sans italic ${isDark ? "text-slate-500" : "text-slate-400"}`}>Insufficient Scientific Evidence</span>
            )}
          </div>

          <div>
            <span className={`block text-3xs font-mono uppercase tracking-wider mb-2 ${isDark ? "text-slate-500" : "text-slate-400"}`}>Expected Clinical Effects</span>
            {prediction.clinicalEffects && prediction.clinicalEffects.length > 0 ? (
              <ul className="list-disc pl-4 space-y-1 text-xs leading-relaxed">
                {prediction.clinicalEffects.map((effect, idx) => (
                  <li key={idx} className={isDark ? "text-slate-300" : "text-slate-700"}>{effect}</li>
                ))}
              </ul>
            ) : (
              <span className={`text-xs font-sans italic ${isDark ? "text-slate-500" : "text-slate-400"}`}>Insufficient Scientific Evidence</span>
            )}
          </div>

          <div>
            <span className={`block text-3xs font-mono uppercase tracking-wider mb-2 ${isDark ? "text-slate-500" : "text-slate-400"}`}>Monitoring & Mitigation Advice</span>
            {prediction.monitoringAdvice && prediction.monitoringAdvice.length > 0 ? (
              <ul className="list-disc pl-4 space-y-1 text-xs leading-relaxed">
                {prediction.monitoringAdvice.map((advice, idx) => (
                  <li key={idx} className={isDark ? "text-slate-300" : "text-slate-700"}>{advice}</li>
                ))}
              </ul>
            ) : (
              <span className={`text-xs font-sans italic ${isDark ? "text-slate-500" : "text-slate-400"}`}>Insufficient Scientific Evidence</span>
            )}
          </div>
        </div>
      </div>

      {/* III. COMPREHENSIVE PRIMARY MECHANISM AND CLINICAL SIGNIFICANCE DETAILS */}
      <div className={`border rounded-xl p-5 ${style.bg} transition shadow-sm relative overflow-hidden ${
        isDark ? "border-slate-800/80" : "border-slate-200/80"
      }`}>
        <div className="absolute right-0 top-0 w-32 h-32 bg-current opacity-[0.03] blur-3xl pointer-events-none" />
        <h4 className={`text-xs font-mono font-semibold tracking-wider uppercase mb-3 ${style.text}`}>
          PRIMARY PATHWAY & PATIENT WARNING OVERVIEW
        </h4>
        <div className="space-y-3">
          <div className="flex items-start gap-2 text-xs">
            <Activity size={14} className={`mt-0.5 flex-shrink-0 transition-colors ${isDark ? "text-slate-400" : "text-slate-500"}`} />
            <p className={`transition-colors ${isDark ? "text-slate-300" : "text-slate-700"}`}>
              <strong className={`font-semibold transition-colors ${isDark ? "text-slate-100" : "text-slate-900"}`}>Primary Mechanism: </strong>
              {prediction.mechanism}
            </p>
          </div>
          <div className="flex items-start gap-2 text-xs">
            <ShieldAlert size={14} className={`mt-0.5 flex-shrink-0 transition-colors ${isDark ? "text-slate-400" : "text-slate-500"}`} />
            <p className={`transition-colors ${isDark ? "text-slate-300" : "text-slate-700"}`}>
              <strong className={`font-semibold transition-colors ${isDark ? "text-slate-100" : "text-slate-900"}`}>Clinical Significance: </strong>
              {prediction.clinicalSignificance}
            </p>
          </div>
        </div>
      </div>

      {/* IV. SHAP EXPLAINABLE AI ATTRIBUTIONS */}
      <div className={`border p-5 rounded-xl shadow-sm transition-colors duration-200 ${
        isDark ? "bg-zinc-950 border-zinc-800" : "bg-white border-zinc-200"
      }`}>
        <div className="flex items-center gap-2 mb-4">
          <Info size={16} className="text-zinc-600 dark:text-zinc-400" />
          <h4 className={`text-xs font-mono font-semibold tracking-wider uppercase transition-colors ${isDark ? "text-slate-200" : "text-slate-800"}`}>
            EXPLAINABLE AI (SHAPLEY BIOPHARMACEUTICAL ATTRIBUTIONS)
          </h4>
        </div>

        <p className={`text-xs mb-6 font-sans leading-relaxed transition-colors duration-200 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
          The chart below illustrates the Shapley feature attributions (SHAP). Each bar represents the mathematical weight/impact of biological, biochemical, and molecular parameters contributing directly to the final interaction risk score.
        </p>

        {/* Horizontal SHAP Bar charts */}
        <div className="space-y-4">
          {prediction.shapleyFeatures && prediction.shapleyFeatures.map((feat: ShapleyFeature, idx: number) => {
            const percentage = Math.round(feat.impact * 100);
            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className={`font-medium flex items-center gap-1.5 transition-colors duration-200 ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100" />
                    {feat.featureName}
                  </span>
                  <span className={`font-mono font-semibold ${isDark ? "text-zinc-300" : "text-zinc-900"}`}>+{feat.impact.toFixed(2)} (+{percentage}%)</span>
                </div>

                {/* Bar line */}
                <div className={`h-2 w-full rounded-full overflow-hidden relative border transition-colors duration-200 ${isDark ? "bg-zinc-900 border-zinc-800" : "bg-zinc-100 border-zinc-200"}`}>
                  <div
                    className="h-full bg-zinc-900 dark:bg-zinc-100 rounded-full"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <div className={`text-3xs font-mono transition-colors duration-200 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  {feat.description}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* V. DETAILED MOLECULAR EXPLANATION */}
      <div className={`p-5 rounded-xl space-y-3 shadow-xs border transition-colors duration-200 ${
        isDark ? "bg-[#202024]/60 border-zinc-850" : "bg-slate-50 border-slate-200"
      }`}>
        <h4 className={`text-xs font-mono font-semibold tracking-wider uppercase transition-colors duration-200 ${isDark ? "text-slate-300" : "text-slate-800"}`}>
          Bio-Molecular Pathological Analysis
        </h4>
        <p className={`text-xs leading-relaxed font-sans transition-colors duration-200 ${isDark ? "text-slate-300" : "text-slate-700"}`}>
          {prediction.explanation}
        </p>
      </div>

      {/* VI. LITERATURE EVIDENCE & REFERENCES */}
      {(((prediction.evidence && prediction.evidence.length > 0) || (prediction.references && prediction.references.length > 0))) && (
        <div className={`border rounded-xl p-5 transition-colors duration-200 space-y-4 ${
          isDark ? "bg-zinc-950/60 border-zinc-800" : "bg-zinc-50 border-zinc-200"
        }`}>
          <div className="flex items-center gap-2 pb-2 border-b border-zinc-200 dark:border-zinc-800">
            <BookOpen size={14} className="text-zinc-600 dark:text-zinc-400" />
            <span className={`text-xs font-mono tracking-wider transition-colors duration-200 ${isDark ? "text-slate-400" : "text-slate-600"}`}>SUPPORTING CLINICAL LITERATURE & REFERENCES</span>
          </div>

          {prediction.evidence && prediction.evidence.length > 0 && (
            <div className="space-y-1.5">
              <span className={`block text-3xs font-mono uppercase font-bold tracking-wider ${isDark ? "text-slate-500" : "text-slate-400"}`}>GNN ENGINE LITERATURE CORRELATIONS</span>
              <ul className="list-disc pl-4 space-y-1 text-3xs font-mono">
                {prediction.evidence.map((ref: string, rIdx: number) => (
                  <li key={rIdx} className={`leading-relaxed transition-colors duration-200 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    {ref}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {prediction.references && prediction.references.length > 0 && (
            <div className="space-y-1.5">
              <span className={`block text-3xs font-mono uppercase font-bold tracking-wider ${isDark ? "text-slate-500" : "text-slate-400"}`}>PRIMARY CLINICAL MEDICINE REFERENCE CITATIONS</span>
              <ul className="list-disc pl-4 space-y-1 text-3xs font-mono">
                {prediction.references.map((ref: string, rIdx: number) => (
                  <li key={rIdx} className={`leading-relaxed transition-colors duration-200 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    {ref}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
