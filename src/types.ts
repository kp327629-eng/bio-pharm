export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface ShapleyFeature {
  featureName: string;
  impact: number; // 0.0 to 1.0
  description: string;
}

export interface Prediction {
  id: string;
  userId: string;
  drugA: string;
  drugB: string;
  severity: "Contraindicated" | "Major" | "Moderate" | "Minor" | "Safe";
  confidence: number;
  mechanism: string;
  clinicalSignificance: string;
  explanation: string;
  shapleyFeatures: ShapleyFeature[];
  evidence: string[];
  timestamp: string;

  // Rich scientific evaluation fields
  drugAGenericName?: string;
  drugBGenericName?: string;
  drugABrandName?: string;
  drugBBrandName?: string;
  drugADrugClass?: string;
  drugBDrugClass?: string;
  interactionDetected?: "Yes" | "No";
  predictionProbability?: number;
  riskLevel?: "Low" | "Medium" | "High" | "Severe";
  interactionType?: "Pharmacokinetic (PK)" | "Pharmacodynamic (PD)" | "Both";
  mechanismsList?: string[];
  clinicalEffects?: string[];
  recommendation?: "Safe" | "Monitor" | "Dose Adjustment" | "Avoid Combination" | "Contraindicated";
  monitoringAdvice?: string[];
  evidenceLevel?: "High" | "Moderate" | "Low" | "Unknown";
  references?: string[];
}

export interface ResidueInteraction {
  residue: string;
  interactionType: string;
  distance: number;
}

export interface GridBox {
  x: number;
  y: number;
  z: number;
  sizeX: number;
  sizeY: number;
  sizeZ: number;
}

export interface Atom {
  id: number;
  name: string;
  element: string; // 'C' | 'N' | 'O' | 'S' | 'F' | 'H'
  residueIndex?: number;
  residueName?: string;
  x: number;
  y: number;
  z: number;
}

export interface Bond {
  from: number;
  to: number;
  type: number; // 1 = Single, 2 = Double
  isProtein: boolean;
}

export interface MolecularStructures {
  proteinAtoms: Atom[];
  ligandAtoms: Atom[];
  bonds: Bond[];
}

export interface DockingRun {
  id: string;
  userId: string;
  proteinId: string;
  proteinName: string;
  ligandId: string;
  ligandName: string;
  bindingAffinity: number;
  interactingResidues: ResidueInteraction[];
  gridBox: GridBox;
  log: string;
  structures?: MolecularStructures;
  timestamp: string;
}

export interface SystemLog {
  level: string;
  message: string;
  timestamp: string;
}
