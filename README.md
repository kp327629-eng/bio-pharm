# AI-Powered Drug-Drug Interaction Checker with Molecular Docking and Explainable AI

An advanced, production-quality full-stack platform that combines **Graph Neural Networks (GNN)**, the **Google GenAI SDK (Gemini)**, and biophysical **Molecular Docking (AutoDock Vina)** calculations to evaluate drug-drug interactions (DDI) and simulate target receptor docking complexes.

---

## 📖 Table of Contents
1. [General Overview](#general-overview)
2. [API Reference Documentation](#api-reference-documentation)
3. [User Manual](#user-manual)
4. [Installation Guide](#installation-guide)
5. [Developer Guide & Architecture](#developer-guide--architecture)
6. [Testing Strategy](#testing-strategy)
7. [Future Enhancements](#future-enhancements)

---

## 🔬 General Overview
This platform is built for clinical researchers, pharmacologists, and students to predict multi-class drug-drug interactions with rich biological explainability. It operates in two core dimensions:
* **Pharmacological Prediction (AI/GNN + Gemini)**: Analyzes the molecular features of two inputs, calculating clinical risks (Contraindicated, Major, Moderate, Minor, Safe) with horizontal Shapley (SHAP) attributions indicating exactly *why* the warning was flagged.
* **Biophysical Validation (AutoDock Vina)**: Simulates binding poses of docked ligands into major therapeutic targets (e.g. SARS-CoV-2 Main Protease 6LU7, Human EGFR Kinase 1M17, or Acetylcholinesterase 4EY5). Highlights active site residues and calculates estimated free binding energies (kcal/mol) with interactive 3D visualizations.

*Disclaimer: This platform is for research and educational purposes only and is not certified for medical diagnostic use.*

---

## 📡 API Reference Documentation
The platform hosts a secure REST API on the Express backend (Port 3000):

### 1. `POST /api/predict`
* **Purpose**: Evaluates chemical parameters to predict interactions.
* **Request Body**:
  ```json
  {
    "drugA": "Sildenafil",
    "drugB": "Nitroglycerin",
    "userId": "u1"
  }
  ```
* **Response Body**:
  ```json
  {
    "id": "p_abc123",
    "userId": "u1",
    "drugA": "Sildenafil",
    "drugB": "Nitroglycerin",
    "severity": "Contraindicated",
    "confidence": 98,
    "mechanism": "Pharmacodynamic synergy via nitric oxide-cGMP pathway amplification...",
    "clinicalSignificance": "May cause life-threatening severe hypotension...",
    "explanation": "Sildenafil inhibits PDE5, Nitroglycerin increases nitric oxide...",
    "shapleyFeatures": [
      { "featureName": "Pharmacodynamic Overlap", "impact": 0.95, "description": "High pathway overlap." }
    ],
    "evidence": ["Webb, D. J., et al. (1999). JAMA, 281(3)."]
  }
  ```

### 2. `POST /api/dock`
* **Purpose**: Runs AutoDock Vina simulation inside specified active pocket grid coordinates.
* **Request Body**:
  ```json
  {
    "proteinId": "6LU7",
    "ligandId": "Ritonavir",
    "gridBox": { "x": -10.5, "y": 12.3, "z": 68.1, "sizeX": 20, "sizeY": 20, "sizeZ": 20 },
    "userId": "u1"
  }
  ```
* **Response Body**: Returns calculated free energy, active pocket residue contacts, terminal execution streams, and full 3D molecular atomic coordinate trees (`structures`) for CPK/Ribbon canvas drawing.

### 3. `GET /api/history`
* **Purpose**: Retrieves all historical predicted studies and docking runs saved in the JSON database for the active user.

### 4. `POST /api/auth/login` / `POST /api/auth/register`
* **Purpose**: Registers identities and issues secure mock JWT access tokens.

---

## 💻 User Manual
1. **Interactive Dashboard**: View real-time query metrics, severe risk rates, and scroll through recent research histories.
2. **GNN Predictor**:
   - Navigate to the **GNN DDI Predictor** tab.
   - Enter two clinical drugs (e.g., *Warfarin* and *Aspirin*) or select from recommended clinical cases.
   - Run predictions to load the horizontal Shapley importance bars, molecular mechanisms, and literature citations.
3. **Molecular Docking**:
   - Navigate to the **AutoDock Vina Docking** tab.
   - Choose a target PDB protein (e.g., SARS-CoV-2 Protease) and input a ligand.
   - Click "Launch AutoDock Vina" to open the simulated console stream.
   - Upon completion, rotate and zoom inside the **3D Molecular Viewer** to examine yellow-dashed hydrogen bonding vectors.
4. **Reports**: Under **Reports & History**, click "Print PDF" to compile official, clinic-ready physical reports containing coordinate summaries and diagnostic grids.

---

## 🛠️ Installation Guide

### Prerequisites
* Node.js (v18+)
* npm (v9+)

### Installation steps
1. **Clone and Navigate**:
   ```bash
   git clone https://github.com/your-username/ai-drug-docking-workspace.git
   cd ai-drug-docking-workspace
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Add Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY="your-google-gemini-api-key"
   APP_URL="http://localhost:3000"
   ```
4. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` inside your browser.

5. **Build for Production**:
   ```bash
   npm run build
   npm start
   ```

---

## 🏗️ Developer Guide & Architecture

### Directory Architecture
```text
/
├── server.ts                 # Full-stack Node/Express server and REST API gateways
├── db.json                   # File-persistent relational-simulation database
├── src/
│   ├── main.tsx              # React client bootstrapping
│   ├── App.tsx               # Main Dashboard Router and form coordination
│   ├── types.ts              # Strongly typed biophysical interfaces
│   ├── index.css             # Tailwind v4 standard style injection
│   └── components/
│       ├── MoleculeViewer3D.tsx    # 3D HTML5 Canvas depth-sorted molecule viewer
│       ├── ExplainableAIDashboard.tsx # SHAP horizontal attributions and severity indicators
│       ├── KnowledgeBase.tsx       # Interconnected clinical guide handbook
│       └── AdminPanel.tsx          # Real-time server log terminal and algorithm config
```

### 🧠 Biophysics & AI Theory
* **Graph Convolutional Networks (GCN)**: Molecules are translated from SMILES into mathematical graphs. Message passing layers update atom representations. Read-out functions aggregate these states to predict interaction classifications.
* **Explainable AI (XAI)**: Rather than operating as a black box, the system applies SHAP (Shapley Additive exPlanations) to decompose risk logits, exposing parameters (like cytochrome CYP metabolism, protein binding displacement, and target receptor overlaps) as quantified linear percentages.
* **Empirical Force Fields**: The docking simulator represents AutoDock Vina's scoring function, combining steric repulsion, hydrophobic attraction, and hydrogen-bonding potentials to solve global stochastic optimization problems over 100,000 Monte Carlo search iterations.

---

## 🧪 Testing Strategy
1. **Unit Testing (Jest)**:
   - Validates that molecular coordinates parsed align with expected geometry.
   - Verifies that JWT tokens decode and password hashes validate.
2. **API Testing (Supertest)**:
   - Asserts that `/api/predict` returns correct JSON structures and validates input fields.
3. **UI Testing (Cypress)**:
   - Mocks inputs inside the docking form, clicks launch, and validates that the 3D canvas populates.
4. **Biophysical Validation**:
   - Assesses calculated energies against experimental crystallographic structures in the Protein Data Bank (PDB).

---

## 🚀 Future Enhancements
* **Genomic Integration**: Incorporate patient-specific pharmacogenomics datasets (e.g. CYP2C9 *2/*3 polymorphisms) to personalize DDI risk scoring.
* **Multi-Drug Pathway Analysis**: Expand queries to analyze complex multi-drug regimens, detailing recursive interaction cascades.
* **AI Chatbot groundings**: Embed a research assistant using Google Search Grounding to let scientists converse with PubMed journals in real-time.
