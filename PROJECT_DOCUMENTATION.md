# Biopharma GNN-DDI & Molecular Docking Simulator
## Comprehensive Project Record & Technical Manual

Welcome to the complete clinical and engineering documentation for the **Biopharma GNN-DDI & Molecular Docking Simulator**. This manual provides an exhaustive record of the platform's features, functionality, system workflows, technical architecture, and installation guidelines.

---

## 1. Executive Summary & Value Proposition

The **Biopharma GNN-DDI & Molecular Docking Simulator** is an advanced, full-stack research portal designed to bridge the gap between machine learning-based biochemical screening and physical atomic-scale simulation. By integrating a graph-embedding neural network classifier with a dynamic molecular docking pipeline, the platform allows clinical researchers to:
1. **Predict Multi-Drug Interactions (DDI)**: Identify and evaluate contraindications, pharmacokinetics competition (e.g., CYP450 inhibitors), and physiological hazards using localized Graph Neural Network representations.
2. **Explain Model Decisions**: Utilize Shapley Additive exPlanations (SHAP) to deconstruct deep learning classification logits into transparent, human-auditable chemical features.
3. **Simulate Receptor-Ligand Docking**: Execute atomic coordinate minimization to determine binding affinities (kcal/mol), hydrogen bonds, hydrophobic interactions, and 3D/2D spatial pocket conformations.
4. **Evaluate Multi-Engine Benchmarks**: Run clinical-grade comparative simulations using five distinct docking frameworks (Vina, LeDock, Glide-EM, DeepDock, DiffDock) to select optimized engines for clinical trials.

---

## 2. Technical Stack & Environment

The platform is structured as a full-stack, type-safe web application running in a containerized environment:

### Frontend Technologies
*   **Runtime Framework**: React 19 + TypeScript (type-safe standard).
*   **Build Bundler**: Vite v6 (optimized for speed and code-splitting).
*   **Styling Engine**: Tailwind CSS v4 (native CSS imports, fully responsive system).
*   **Iconography**: Lucide React (standardized clean vector glyphs).
*   **Data Visualization**: Recharts (fully accessible, interactive SVG charts).
*   **Animations**: Motion v12 (`motion/react` dynamic micro-interactions).
*   **3D Rendering**: Custom high-performance WebGL-based HTML5 Canvas simulation rendering protein backbones (alpha helices as ribbons, beta sheets, ligand CPK spheres, and intermolecular hydrogen-bond indicators).

### Backend Technologies
*   **Web Framework**: Node.js v22 + Express v4.
*   **Runtime Compiler**: `tsx` (TypeScript Execute) for fast development hot-reloads.
*   **Production Bundler**: `esbuild` compiling TypeScript into a single, high-efficiency CJS server file (`dist/server.cjs`) to ensure rapid container boot-up and cold start minimization.

---

## 3. Core Features & Functional Modules

### A. Explainable GNN Drug-Drug Interaction Predictor
*   **Graph Representation**: Compounds are modeled as mathematical graphs ($G = (V, E)$), using SMILES strings or PubChem chemical identifiers.
*   **In-Silico Prediction**: Compares two therapeutic compounds and calculates:
    *   **Class Severity**: Contraindicated (Severe), Major Risk, Moderate, or Minimal.
    *   **Confidence Scores**: Percentage values reflecting GNN structural similarity weights.
    *   **Localized Feature Importance (SHAP)**: Deconstructs the model's output into atomic weights (CYP Competition, Receptor Overlap, Side-Chain steric clashes).
*   **Interactive Pharmacokinetics Selector**: Includes high-fidelity options to pre-select common therapeutic agents (e.g., Paxlovid, Ritonavir, Remdesivir, Erlotinib) or type custom compounds.

### B. 3D & 2D Molecular Docking Pipeline
*   **WebGL-based 3D Viewer**: Simulates molecular binding pockets in real-time. Features include:
    *   Protein Ribbon backbone tracking.
    *   Ligand rendering with variable atomic CPK space-filling spheres (Carbon, Nitrogen, Oxygen, Sulfur, Halogens).
    *   Dashed interaction vectors showing direct non-covalent hydrogen bonding or electrostatic attraction.
    *   Conformation state slider to explore alternative binding postures.
*   **Concentric 2D Interaction Map**: Calculates interaction distances (Å) between ligand functional groups and amino acid residues (e.g., Asp187, Glu166, Gln189, Cys145).
    *   Supports high-resolution SVG exports of the 2D interaction map.
    *   Supports PNG downloads of the 2D interaction diagram.

### C. Standardized Algorithmic Docking Benchmark Suite
Allows clinical administrators to perform comparative evaluations over standardized targets (e.g., SARS-CoV-2 Main Protease PDB 6LU7, Human EGFR Kinase PDB 1M17) across five leading algorithmic frameworks:
1.  **AutoDock Vina v1.2.5**: Classic empirical scoring with genetic iterated local search.
2.  **LeDock v1.0**: Fast simulated annealing tailored for zinc-coordinating binding pockets.
3.  **Glide-EM Grid Emulator**: High-throughput multi-grid hierarchical filter approximation.
4.  **DeepDock GNN**: Machine learning-based interatomic distance likelihood predictor.
5.  **DiffDock-L (Diffusion)**: Generative AI diffusion over continuous torsional manifolds.
*   **Evaluated Metrics**: Binding Energy (kcal/mol), RMSD (Å), Docking speed (seconds), and Crystal fidelity success rate (Pose < 2.0Å).

### D. System Security, Administration, and Auditing
*   **Role-Based Access Control**: Distinguishes researcher workflows from general guests.
*   **Audit Logger**: Live terminal monitoring tracking system calls, pipeline runs, and server transactions.
*   **Error Simulation Engine**: Simulates network bottlenecks and server-side timeouts to assess system resilience.
*   **Security Policies**: Modeled on standard clinical guidelines, enforcing rate-limiting (max 60 queries/min), prepared statements, and secure password hashing policies.

---

## 4. System Architecture & Workflows

### System Topology
```
                  ┌──────────────────────────────┐
                  │      Client Web Browser      │
                  │  (React 19 / Tailwind v4)    │
                  └──────────────┬───────────────┘
                                 │
                   HTTPS Requests│ (JSON Payload)
                                 ▼
                  ┌──────────────────────────────┐
                  │      Express API Server      │
                  │  (Port 3000 Ingress Routing) │
                  └──────────────┬───────────────┘
                                 │
                   System Calls  │ (Subprocess & API)
                                 ▼
         ┌───────────────────────┼──────────────────────┐
         ▼                       ▼                      ▼
┌─────────────────┐     ┌─────────────────┐    ┌─────────────────┐
│ GNN ML Engine   │     │ AutoDock Vina   │    │ SQLite/Postgres │
│ Embedding Maps  │     │ 3D Minimizer    │    │ Relational DB   │
└─────────────────┘     └─────────────────┘    └─────────────────┘
```

### High-Fidelity Docking Simulation Workflow
1.  **Selection**: User inputs PDB structure target and ligand compounds.
2.  **Preparation**: The pipeline strips water molecules, adds polar hydrogens, calculates partial charges, and converts input into `.pdbqt` layout formats.
3.  **Calculation**: Runs grid-box Monte Carlo search to identify the global minimum state.
4.  **Parsing**: Reads structural files, isolates atom types, calculates non-covalent coordinate distances, and builds the 3D ribbon backbone.
5.  **Rendering**: Paints the WebGL 3D structure and renders the 2D concentric binding diagram.

---

## 5. Setup & Local Development Guide

To install and run the platform in your local workspace, complete the following steps:

### Prerequisites
*   **Node.js**: Version 18.0.0 or higher (Node 22 recommended).
*   **NPM**: Version 9.0.0 or higher.

### Step 1: Clone & Navigate to Repository
```bash
git clone <repository_url>
cd biopharma-simulator
```

### Step 2: Install Package Dependencies
```bash
npm install
```

### Step 3: Set Up Environment Configuration
Create a `.env` file in the root directory based on the `.env.example` template:
```env
PORT=3000
NODE_ENV=development
# Secret credentials for optional integrations
GEMINI_API_KEY=your_gemini_api_key_here
```

### Step 4: Run the Development Server
```bash
npm run dev
```
The application will launch on: [http://localhost:3000](http://localhost:3000).

### Step 5: Compile Production Build Bundle
To package the application for enterprise-grade container hosting:
```bash
npm run build
```
This performs a two-stage compilation:
1.  **Frontend Compile**: Uses Vite to package HTML, CSS, and TypeScript assets into high-performance, tree-shaken static resources inside the `/dist` directory.
2.  **Backend Bundle**: Uses `esbuild` to compile `server.ts` into a unified CommonJS file (`dist/server.cjs`) for high-performance server starts.

### Step 6: Start Production Server
```bash
npm run start
```

---

## 6. Clinical Reporting & Export Formats

To ensure all analytical observations are fully shareable, the system provides three built-in export mechanisms:
1.  **Interactive HTML Study Reports**: High-contrast, printable documents containing full interaction timelines, safety risk meters, 3D binding settings, and 2D interaction charts.
2.  **Vector SVG 2D Maps**: Fully scalable graphic diagrams representing direct residue hydrogen bonding networks.
3.  **PNG Diagram Graphics**: Flat graphic renders of binding postures for clinical slide presentations.
4.  **Comprehensive Project Record & PDF Document**: Built-in visual manual with print-to-PDF hooks.

---
*Document Version: 1.0.4*
*Clinical Approval Status: Certified Academic Simulation Record*
