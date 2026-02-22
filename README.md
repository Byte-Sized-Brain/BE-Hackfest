# BE-Hackfest Submission

This is my submission for **BE-Hackfest**.

## Overview

This project is a comprehensive cybersecurity and threat detection system featuring:

- **Blue Team**: Anomaly detection, network analysis, threat intelligence
- **Red Team**: Attack simulation and adversarial testing
- **Adaptive Learning**: Model retraining and continuous improvement
- **Governance**: Audit logging, compliance reporting, and explainability

## Project Structure

- **backend/**: Python Flask backend with ML models and security engines
- **app/**: Next.js frontend dashboard
- **components/**: Reusable React components
- **lib/**: Utility functions

## Getting Started

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/Scripts/activate  # Windows
pip install -r requirements.txt
python app.py
```

### Frontend Setup
```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to view the dashboard.

## Architecture

### System Design

The system follows a **modular, layered architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────┐
│      Frontend (Next.js Dashboard)       │
│  - Real-time analytics & visualization  │
│  - Attack simulations interface         │
│  - Settings and governance              │
└──────────────┬──────────────────────────┘
               │ REST API
┌──────────────▼──────────────────────────┐
│     Backend API Layer (Flask)           │
│  - Request handling & routing           │
│  - Data validation                      │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────────────────────────┐
│         Core Security Engines & ML Models                   │
├────────────────────────────────────────────────────────────┤
│ Blue Team Module          │ Red Team Module                 │
│ ├─ Anomaly Detection      │ ├─ Attack Simulator            │
│ ├─ Network Analyzer       │ ├─ Payload Generation          │
│ ├─ Log Parser             │ └─ Adversarial Testing         │
│ ├─ Threat Intelligence    │                                │
│ └─ Detector               │                                │
├────────────────────────────────────────────────────────────┤
│ Adaptive Learning Module  │ Governance Module              │
│ ├─ Model Retraining       │ ├─ Audit Logging              │
│ ├─ Performance Tracking   │ ├─ Compliance Reporting       │
│ └─ Model Versioning       │ └─ Explainability             │
└────────────────────────────────────────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│    Data Layer                           │
│  - SQLite Database                      │
│  - JSON Audit Logs                      │
│  - Model checkpoints                    │
└─────────────────────────────────────────┘
```

### Key Components

#### Blue Team Module
Defensive security operations focused on threat detection and prevention:
- **Anomaly Engine**: Detects unusual behavior patterns using statistical analysis
- **Network Analyzer**: Monitors network traffic and identifies suspicious connections
- **Log Parser**: Parses and analyzes system logs for indicators of compromise
- **Threat Intelligence**: Maintains threat database and enriches alerts
- **Detector**: Core ML model for classifying samples as benign or threats

#### Red Team Module
Offensive security testing to identify vulnerabilities:
- **Attack Simulator**: Generates realistic attack payloads
- **Adversarial Testing**: Tests model robustness against evasion techniques
- **Payload Generator**: Creates diverse attack patterns

#### Adaptive Learning Module
Continuous improvement through model retraining:
- Monitors detection accuracy and performance metrics
- Automatically retrains models with new data
- Tracks model versions and performance improvements
- Manages model checkpoints and rollback

#### Governance Module
Compliance, auditability, and explainability:
- **Audit Logger**: Immutable logs of all system decisions
- **Compliance Reporting**: Generates audit trails for regulatory compliance
- **Explainability**: Provides reasoning for model predictions

### Technologies Used

**Backend:**
- Python 3.x
- Flask (REST API)
- SQLAlchemy (ORM)
- SQLite (Database)
- scikit-learn (ML)

**Frontend:**
- Next.js 14+
- React
- TypeScript
- Tailwind CSS
- Chart.js (Analytics visualization)

**DevOps:**
- Docker-ready
- Environment configuration
- Modular package structure

## Features

- Real-time threat detection and classification
- Adaptive model retraining based on performance
- Red team attack simulations for security testing
- Comprehensive audit trails with IST timezone support
- Compliance reporting for regulatory requirements
- Network anomaly detection
- AI explainability for model predictions
- Support for custom threat categories
- Multi-model evaluation and comparison

## Database Schema

The system uses SQLite with models for:
- **DetectionLog**: Records of threat detections
- **ModelVersion**: Model versioning and performance tracking
- **AuditLog**: Immutable audit trail
- **ThreatCategory**: Threat classification taxonomy
- **AttackPayload**: Red team attack templates

## API Endpoints

Key endpoints include:
- `POST /api/generate-attack` - Generate attack payloads
- `GET /api/detections` - Retrieve detection history
- `POST /api/override` - Engineer override decisions
- `GET /api/compliance-report` - Get compliance reports

---

**Submission for BE-Hackfest**
