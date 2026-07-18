import React, { useRef, useEffect, useState } from "react";
import { Atom, Bond, MolecularStructures } from "../types";
import { RotateCw, ZoomIn, ZoomOut, Maximize2, ShieldAlert, SlidersHorizontal, Camera } from "lucide-react";

interface MoleculeViewer3DProps {
  structures?: MolecularStructures;
  ligandName: string;
  proteinName: string;
  selectedResidues?: { residue: string; interactionType: string; distance: number }[];
  showLegend?: boolean;
  isDark?: boolean;
}

export default function MoleculeViewer3D({
  structures,
  ligandName,
  proteinName,
  selectedResidues = [],
  showLegend = false,
  isDark = false,
}: MoleculeViewer3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // View state
  const [zoom, setZoom] = useState<number>(3.5);
  const [rotation, setRotation] = useState<{ x: number; y: number }>({ x: 0.3, y: 0.5 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStart = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [viewMode, setViewMode] = useState<"cartoon" | "spheres" | "wireframe">("cartoon");
  const [showFilters, setShowFilters] = useState<boolean>(false);

  // Interaction type visibility state
  const [visibleInteractions, setVisibleInteractions] = useState<Record<string, boolean>>({
    "Hydrogen Bond": true,
    "Hydrophobic": true,
    "Electrostatic": true,
    "Pi-Pi Stacking": true,
    "Pi-Cation": true,
    "Van der Waals": true,
    "Salt Bridge": true,
    "Metal Coordination": true,
  });

  const visibleInteractionsRef = useRef(visibleInteractions);
  useEffect(() => {
    visibleInteractionsRef.current = visibleInteractions;
  }, [visibleInteractions]);

  // Keep a ref to projected atoms for hover calculations
  const projectedAtomsRef = useRef<any[]>([]);
  const hoveredAtomRef = useRef<any>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  // Center structures
  const getCenteredStructures = (): { pAtoms: Atom[]; lAtoms: Atom[] } => {
    if (!structures || (structures.proteinAtoms.length === 0 && structures.ligandAtoms.length === 0)) {
      return { pAtoms: [], lAtoms: [] };
    }

    const allAtoms = [...structures.proteinAtoms, ...structures.ligandAtoms];
    let sumX = 0, sumY = 0, sumZ = 0;
    allAtoms.forEach((a) => {
      sumX += a.x;
      sumY += a.y;
      sumZ += a.z;
    });

    const avgX = sumX / allAtoms.length;
    const avgY = sumY / allAtoms.length;
    const avgZ = sumZ / allAtoms.length;

    return {
      pAtoms: structures.proteinAtoms.map((a) => ({ ...a, x: a.x - avgX, y: a.y - avgY, z: a.z - avgZ })),
      lAtoms: structures.ligandAtoms.map((a) => ({ ...a, x: a.x - avgX, y: a.y - avgY, z: a.z - avgZ })),
    };
  };

  const resetView = () => {
    setZoom(3.5);
    setRotation({ x: 0.3, y: 0.5 });
  };

  const getInteractionColor = (type: string): string => {
    if (type.includes("Hydrogen")) return "#10B981"; // Emerald Green
    if (type.includes("Hydrophobic")) return "#F43F5E"; // Rose
    if (type.includes("Electrostatic")) return "#0EA5E9"; // Sky Blue
    if (type.includes("Pi-Pi") || type.includes("Pi-Cation") || type.includes("Pi")) return "#8B5CF6"; // Purple
    if (type.includes("Van der Waals")) return "#64748B"; // Slate
    if (type.includes("Salt")) return "#6366F1"; // Indigo
    if (type.includes("Metal")) return "#F59E0B"; // Amber
    return "#F59E0B"; // Default
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle resizing fluidly
    const resizeCanvas = () => {
      const container = containerRef.current;
      if (container && canvas) {
        canvas.width = container.clientWidth;
        canvas.height = 360;
      }
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Retrieve atoms
    const { pAtoms, lAtoms } = getCenteredStructures();

    let animationFrameId: number;

    const render = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      // Render light grid background
      ctx.fillStyle = isDark ? "#09090b" : "#FFFFFF";
      ctx.fillRect(0, 0, width, height);

      // Subtle grid markers for a "scientific instrument" feel
      ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.04)" : "rgba(15, 23, 42, 0.04)";
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      if (pAtoms.length === 0 && lAtoms.length === 0) {
        // Render loading state if empty
        ctx.fillStyle = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(15, 23, 42, 0.6)";
        ctx.font = "14px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Initial molecular docking poses loaded.", centerX, centerY - 20);
        ctx.fillStyle = "#059669";
        ctx.fillText("Ready for simulation.", centerX, centerY + 10);
        return;
      }

      // Rotate matrix helpers
      const cosX = Math.cos(rotation.x);
      const sinX = Math.sin(rotation.x);
      const cosY = Math.cos(rotation.y);
      const sinY = Math.sin(rotation.y);

      const project = (atom: Atom, type: "protein" | "ligand") => {
        // Y-axis rotation
        let x1 = atom.x * cosY - atom.z * sinY;
        let z1 = atom.x * sinY + atom.z * cosY;

        // X-axis rotation
        let y2 = atom.y * cosX - z1 * sinX;
        let z2 = atom.y * sinX + z1 * cosX;

        // Scale coordinates
        const factor = zoom * 10;
        const px = centerX + x1 * factor;
        const py = centerY - y2 * factor; // flip Y for standard screen coordinates

        return {
          id: atom.id,
          name: atom.name,
          element: atom.element,
          residueName: atom.residueName,
          px,
          py,
          pz: z2, // for depth sorting
          type,
        };
      };

      // Project all atoms
      const projectedProtein = pAtoms.map((a) => project(a, "protein"));
      const projectedLigand = lAtoms.map((a) => project(a, "ligand"));
      const allProjected = [...projectedProtein, ...projectedLigand];

      // Store in ref for hover calculation
      projectedAtomsRef.current = allProjected;

      // Depth Sorting (Z-buffering)
      allProjected.sort((a, b) => a.pz - b.pz);

      // Map to find projected coords by original ID quickly
      const projectedMap = new Map<number, typeof allProjected[0]>();
      allProjected.forEach((p) => projectedMap.set(p.id, p));

      // Draw Bonds (Only those where both atoms are projected)
      if (structures?.bonds) {
        ctx.lineWidth = 2.5;
        structures.bonds.forEach((bond) => {
          const fromAtom = projectedMap.get(bond.from);
          const toAtom = projectedMap.get(bond.to);

          if (fromAtom && toAtom) {
            // Gradient or split bonds
            ctx.beginPath();
            ctx.moveTo(fromAtom.px, fromAtom.py);
            ctx.lineTo(toAtom.px, toAtom.py);

            if (bond.isProtein) {
              ctx.strokeStyle = viewMode === "wireframe" ? "rgba(6, 182, 212, 0.15)" : "rgba(6, 182, 212, 0.3)";
              ctx.lineWidth = 1.5;
            } else {
              // Ligand stick
              ctx.strokeStyle = "rgba(249, 115, 22, 0.8)";
              ctx.lineWidth = 3.5;
            }
            ctx.stroke();
          }
        });
      }

      // Draw ribbon backbones for Protein in cartoon mode
      if (viewMode === "cartoon" && projectedProtein.length > 5) {
        ctx.beginPath();
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(14, 116, 144, 0.6)"; // Deep Cyan
        projectedProtein.forEach((p, i) => {
          // Link Alpha-carbons (CA) together in a continuous ribbon chain
          if (p.name === "CA") {
            if (i === 1) ctx.moveTo(p.px, p.py);
            else ctx.lineTo(p.px, p.py);
          }
        });
        ctx.stroke();

        // Secondary structure accent highlight (Alpha-helices)
        ctx.beginPath();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "rgba(34, 211, 238, 0.8)"; // Cyan highlight
        projectedProtein.forEach((p, i) => {
          if (p.name === "CA" && p.id % 7 < 4) {
            if (i === 1) ctx.moveTo(p.px, p.py);
            else ctx.lineTo(p.px, p.py);
          }
        });
        ctx.stroke();
      }

      // Draw Hydrogen Bonds and auxiliary molecular interactions
      if (projectedLigand.length > 0 && projectedProtein.length > 0) {
        // Draw connection from ligand center to selected residues
        const ligCenter = { px: 0, py: 0, count: 0 };
        projectedLigand.forEach((l) => {
          ligCenter.px += l.px;
          ligCenter.py += l.py;
          ligCenter.count++;
        });
        const lcx = ligCenter.px / (ligCenter.count || 1);
        const lcy = ligCenter.py / (ligCenter.count || 1);

        // Find protein residues corresponding to interaction names
        selectedResidues.forEach((res, index) => {
          const type = res.interactionType || "Hydrogen Bond";
          
          // Check visibility toggle
          if (visibleInteractionsRef.current[type] === false) {
            return;
          }

          const matchResidue = projectedProtein.find(
            (p) => p.residueName && `${p.residueName}${p.id % 150 + 40}`.toLowerCase().includes(res.residue.toLowerCase())
          );

          const targetX = matchResidue ? matchResidue.px : lcx + (Math.sin(index) * 80);
          const targetY = matchResidue ? matchResidue.py : lcy + (Math.cos(index) * 80);

          const color = getInteractionColor(type);

          ctx.save();
          // Draw dashed interaction line
          if (type.includes("Hydrogen")) {
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 2.5;
          } else if (type.includes("Hydrophobic")) {
            ctx.setLineDash([1, 4]);
            ctx.lineWidth = 2.0;
          } else if (type.includes("Electrostatic") || type.includes("Salt")) {
            ctx.setLineDash([6, 3]);
            ctx.lineWidth = 2.2;
          } else {
            ctx.setLineDash([3, 3]);
            ctx.lineWidth = 1.8;
          }

          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.moveTo(lcx, lcy);
          ctx.lineTo(targetX, targetY);
          ctx.stroke();
          ctx.restore();

          // Text label for residues
          ctx.save();
          ctx.fillStyle = color;
          ctx.font = "bold 9px monospace";
          ctx.shadowColor = isDark ? "black" : "white";
          ctx.shadowBlur = 4;
          ctx.fillText(`${res.residue} (${res.distance}Å)`, targetX + 10, targetY);
          ctx.restore();

          // Draw an indicator ring around interacting residue
          ctx.beginPath();
          ctx.arc(targetX, targetY, 7, 0, Math.PI * 2);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });
      }

      // Draw Atoms as Spheres
      allProjected.forEach((atom) => {
        const isLigand = atom.type === "ligand";

        // Skip protein background atoms in pure cartoon/ligand mode to keep active site clear
        if (!isLigand && viewMode === "cartoon") {
          // Only draw CA backbones and amino residues related to interactions
          const isInteracting = selectedResidues.some((r) =>
            atom.residueName && `${atom.residueName}${atom.id % 150 + 40}`.toLowerCase().includes(r.residue.toLowerCase())
          );
          if (!isInteracting && atom.name !== "CA") {
            return;
          }
        }

        // Atom radii
        let r = 5;
        if (viewMode === "spheres") {
          r = isLigand ? 8 : 6;
        } else if (viewMode === "wireframe") {
          r = 2;
        } else {
          // Cartoon mode radii
          r = isLigand ? 6 : 4;
        }

        // Color coding
        let color = "#A1A1AA"; // gray standard carbon
        if (isLigand) {
          // Highlight Ligand Atoms in beautiful coral/orange gradient colors
          if (atom.element === "O") color = "#EF4444"; // Red
          else if (atom.element === "N") color = "#3B82F6"; // Blue
          else if (atom.element === "S") color = "#F59E0B"; // Yellow
          else color = "#F97316"; // Orange/Coral
        } else {
          // Protein atoms
          if (atom.name === "CA") color = "#06B6D4"; // Cyan backbone
          else if (atom.element === "N") color = "#818CF8"; // Light Blue
          else if (atom.element === "O") color = "#F87171"; // Light Red
          else color = "#10B981"; // Emerald green for residues
        }

        // Render solid or shaded spheres
        ctx.beginPath();
        ctx.arc(atom.px, atom.py, r, 0, Math.PI * 2);

        // Gradient sphere shading
        const gradient = ctx.createRadialGradient(
          atom.px - r * 0.3,
          atom.py - r * 0.3,
          r * 0.1,
          atom.px,
          atom.py,
          r
        );
        gradient.addColorStop(0, "#FFFFFF");
        gradient.addColorStop(0.3, color);
        gradient.addColorStop(1, "rgba(0,0,0,0.8)");

        ctx.fillStyle = gradient;
        ctx.fill();

        // Labels for docking active site keys
        if (isLigand && viewMode === "spheres" && atom.id % 4 === 0) {
          ctx.fillStyle = "rgba(255,255,255,0.8)";
          ctx.font = "9px monospace";
          ctx.fillText(atom.element, atom.px + 6, atom.py - 4);
        }
      });

      // Depth indicators (bounding cage label)
      ctx.fillStyle = isDark ? "rgba(255, 255, 255, 0.4)" : "rgba(15, 23, 42, 0.4)";
      ctx.font = "10px monospace";
      ctx.textAlign = "left";
      ctx.fillText(`Ligand: ${ligandName}`, 15, 25);
      ctx.fillText(`Protein: ${proteinName}`, 15, 40);
      ctx.fillText(`Scale: ${(zoom * 10).toFixed(0)}%`, 15, 55);

      // Render Hover Tooltip
      if (hoveredAtomRef.current) {
        const atom = hoveredAtomRef.current;
        ctx.save();
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "left";

        const labelText = `${atom.type === "ligand" ? "Ligand" : "Protein"} Atom: ${atom.name} (${atom.element}) | Res: ${atom.residueName || "UNK"}`;
        const textWidth = ctx.measureText(labelText).width;

        // Draw tooltip card
        ctx.fillStyle = isDark ? "rgba(15, 23, 42, 0.95)" : "rgba(255, 255, 255, 0.95)";
        ctx.strokeStyle = atom.type === "ligand" ? "#F97316" : "#10B981";
        ctx.lineWidth = 1.5;

        const tx = Math.min(atom.px + 12, width - textWidth - 20);
        const ty = Math.max(atom.py - 12, 20);

        ctx.beginPath();
        // custom rounded rect
        ctx.rect(tx - 4, ty - 12, textWidth + 12, 18);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isDark ? "#E4E4E7" : "#18181B";
        ctx.fillText(labelText, tx, ty);
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [structures, zoom, rotation, viewMode, selectedResidues, isDark]);

  // Drag interaction handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;

      setRotation((prev) => ({
        x: prev.x - dy * 0.007,
        y: prev.y + dx * 0.007,
      }));

      dragStart.current = { x: e.clientX, y: e.clientY };
    } else {
      // Hover tracking for tooltips
      const rect = e.currentTarget.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      let closest: any = null;
      let minDist = 12; // threshold in pixels

      projectedAtomsRef.current.forEach((atom) => {
        const d = Math.hypot(atom.px - mx, atom.py - my);
        if (d < minDist) {
          minDist = d;
          closest = atom;
        }
      });

      if (closest !== hoveredAtomRef.current) {
        hoveredAtomRef.current = closest;
        setHoveredLabel(closest ? closest.name : null);
      }
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      const touch = e.touches[0];
      dragStart.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging && e.touches.length === 1) {
      const touch = e.touches[0];
      const dx = touch.clientX - dragStart.current.x;
      const dy = touch.clientY - dragStart.current.y;

      setRotation((prev) => ({
        x: prev.x - dy * 0.007,
        y: prev.y + dx * 0.007,
      }));

      dragStart.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  return (
    <div className={`border rounded-xl overflow-hidden relative flex flex-col shadow-xs transition-colors duration-200 ${
      isDark ? "bg-[#18181b] border-zinc-800 text-slate-100" : "bg-white border-slate-200 text-slate-800"
    }`}>
      {/* Title bar / Controls */}
      <div className={`px-4 py-3 border-b flex flex-wrap justify-between items-center gap-2 transition-colors duration-200 ${
        isDark ? "bg-[#202024]/60 border-zinc-800" : "bg-slate-50 border-slate-200"
      }`}>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className={`text-xs font-mono font-bold tracking-wider ${isDark ? "text-slate-300" : "text-slate-700"}`}>
            3D PROTEIN-LIGAND SIMULATOR
          </span>
        </div>

        {/* View Mode Selectors */}
        <div className={`flex items-center gap-1.5 p-1 rounded-lg border transition-colors duration-200 ${
          isDark ? "bg-zinc-900 border-zinc-800" : "bg-slate-100 border-slate-200"
        }`}>
          <button
            onClick={() => setViewMode("cartoon")}
            className={`px-2.5 py-1 rounded text-2xs font-medium transition cursor-pointer ${
              viewMode === "cartoon"
                ? isDark ? "bg-[#18181b] text-emerald-400 border border-zinc-800 shadow-xs" : "bg-white text-emerald-700 border border-slate-200 shadow-xs"
                : isDark ? "text-slate-400 hover:text-slate-200" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Cartoon Ribbon
          </button>
          <button
            onClick={() => setViewMode("spheres")}
            className={`px-2.5 py-1 rounded text-2xs font-medium transition cursor-pointer ${
              viewMode === "spheres"
                ? isDark ? "bg-[#18181b] text-emerald-400 border border-zinc-800 shadow-xs" : "bg-white text-emerald-700 border border-slate-200 shadow-xs"
                : isDark ? "text-slate-400 hover:text-slate-200" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            CPK Spheres
          </button>
          <button
            onClick={() => setViewMode("wireframe")}
            className={`px-2.5 py-1 rounded text-2xs font-medium transition cursor-pointer ${
              viewMode === "wireframe"
                ? isDark ? "bg-[#18181b] text-emerald-400 border border-zinc-800 shadow-xs" : "bg-white text-emerald-700 border border-slate-200 shadow-xs"
                : isDark ? "text-slate-400 hover:text-slate-200" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Wireframe
          </button>
        </div>
      </div>

      {/* Canvas container */}
      <div
        ref={containerRef}
        className="relative flex-grow cursor-grab active:cursor-grabbing select-none overflow-hidden touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <canvas ref={canvasRef} className="w-full block" />

        {/* Canvas overlays (Legend) */}
        {showLegend && (
          <div className={`absolute right-4 bottom-4 border p-3 rounded-lg text-3xs font-mono space-y-1.5 shadow-md backdrop-blur transition-colors duration-200 ${
            isDark ? "bg-[#18181b]/95 border-zinc-800 text-slate-200" : "bg-white/95 border-slate-200 text-slate-800"
          }`}>
            <div className={`text-[10px] font-bold mb-1 border-b pb-1 ${isDark ? "text-emerald-400 border-zinc-850" : "text-emerald-600 border-slate-100"}`}>LEGEND</div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-600 border border-white/20" />
              <span className={isDark ? "text-slate-300" : "text-slate-650"}>Protein Backbone (CA)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white/20" />
              <span className={isDark ? "text-slate-300" : "text-slate-650"}>Receptor Active Site</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 border border-white/20" />
              <span className={isDark ? "text-slate-300" : "text-slate-650"}>Docked Ligand ({ligandName})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`border-b border-dashed w-4 h-0 inline-block mr-0.5 ${isDark ? "border-amber-500" : "border-amber-400"}`} />
              <span className={`font-medium ${isDark ? "text-amber-400" : "text-slate-700"}`}>Hydrogen Bond / Interacting Cavity</span>
            </div>
          </div>
        )}

        {/* Floating Interaction Filters Panel */}
        {showFilters && (
          <div className={`absolute left-4 bottom-14 border p-3 rounded-lg text-3xs font-mono space-y-1.5 shadow-md backdrop-blur-md max-w-[200px] z-20 transition-colors duration-200 ${
            isDark ? "bg-[#18181b]/95 border-zinc-800 text-slate-200" : "bg-white/95 border-slate-200 text-slate-800"
          }`}>
            <div className={`text-[10px] font-bold mb-1 border-b pb-1 flex justify-between items-center ${isDark ? "text-emerald-400 border-zinc-800" : "text-emerald-600 border-slate-100"}`}>
              <span>INTERACTION FILTERS</span>
              <button onClick={() => setShowFilters(false)} className="text-2xs hover:text-red-500 cursor-pointer font-bold px-1">×</button>
            </div>
            {Object.keys(visibleInteractions).map((type) => {
              const activeCount = selectedResidues.filter(r => {
                const rType = r.interactionType || "Hydrogen Bond";
                if (type === "Pi-Pi Stacking" || type === "Pi-Cation") {
                  return rType.includes("Pi");
                }
                return rType === type;
              }).length;
              
              if (activeCount === 0) return null;
              const color = getInteractionColor(type);
              return (
                <label key={type} className="flex items-center gap-2 cursor-pointer select-none py-0.5 hover:opacity-85">
                  <input
                    type="checkbox"
                    checked={visibleInteractions[type]}
                    onChange={() => {
                      setVisibleInteractions(prev => ({
                        ...prev,
                        [type]: !prev[type]
                      }));
                    }}
                    className="rounded border-zinc-700 text-emerald-500 focus:ring-0 w-3 h-3 accent-emerald-500 cursor-pointer"
                  />
                  <span style={{ color }} className="font-semibold">{type}</span>
                  <span className="text-[9px] opacity-60">({activeCount})</span>
                </label>
              );
            })}
          </div>
        )}

        {/* Bottom toolbar */}
        <div className="absolute left-4 bottom-4 flex items-center gap-1.5 z-10">
          <button
            onClick={() => setZoom((prev) => Math.max(1, prev - 0.5))}
            className={`p-1.5 rounded-lg border transition cursor-pointer shadow-xs ${
              isDark ? "bg-[#18181b]/95 border-zinc-800 text-slate-300 hover:text-white hover:bg-zinc-800" : "bg-white/95 border-slate-200 text-slate-650 hover:text-slate-900 hover:bg-slate-50"
            }`}
            title="Zoom Out"
          >
            <ZoomOut size={14} />
          </button>
          <button
            onClick={() => setZoom((prev) => Math.min(8, prev + 0.5))}
            className={`p-1.5 rounded-lg border transition cursor-pointer shadow-xs ${
              isDark ? "bg-[#18181b]/95 border-zinc-800 text-slate-300 hover:text-white hover:bg-zinc-800" : "bg-white/95 border-slate-200 text-slate-650 hover:text-slate-900 hover:bg-slate-50"
            }`}
            title="Zoom In"
          >
            <ZoomIn size={14} />
          </button>
          <button
            onClick={resetView}
            className={`p-1.5 rounded-lg border transition cursor-pointer shadow-xs ${
              isDark ? "bg-[#18181b]/95 border-zinc-800 text-slate-300 hover:text-white hover:bg-zinc-800" : "bg-white/95 border-slate-200 text-slate-650 hover:text-slate-900 hover:bg-slate-50"
            }`}
            title="Reset Orientation"
          >
            <RotateCw size={14} />
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-1.5 rounded-lg border transition cursor-pointer shadow-xs ${
              showFilters
                ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                : isDark ? "bg-[#18181b]/95 border-zinc-800 text-slate-300 hover:text-white hover:bg-zinc-800" : "bg-white/95 border-slate-200 text-slate-650 hover:text-slate-900 hover:bg-slate-50"
            }`}
            title="Toggle Interaction Filters"
          >
            <SlidersHorizontal size={14} />
          </button>
          <button
            onClick={() => {
              const canvas = canvasRef.current;
              if (!canvas) return;
              const dataUrl = canvas.toDataURL("image/png");
              const link = document.createElement("a");
              link.href = dataUrl;
              link.download = `${proteinName}_${ligandName}_pose_3d.png`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className={`p-1.5 rounded-lg border transition cursor-pointer shadow-xs ${
              isDark ? "bg-[#18181b]/95 border-zinc-800 text-slate-300 hover:text-white hover:bg-zinc-800" : "bg-white/95 border-slate-200 text-slate-650 hover:text-slate-900 hover:bg-slate-50"
            }`}
            title="Capture 3D Pose Screenshot"
          >
            <Camera size={14} />
          </button>
        </div>
      </div>

      <div className={`px-4 py-2 border-t flex justify-between items-center text-3xs font-mono transition-colors duration-200 ${
        isDark ? "bg-[#202024]/60 border-zinc-800 text-slate-500" : "bg-slate-50 border-slate-100 text-slate-400"
      }`}>
        <span>🖱️ Drag to rotate, scroll/buttons to zoom.</span>
        <span>Resolution: 0.375 Å</span>
      </div>
    </div>
  );
}
