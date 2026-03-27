# SpecGuard

SpecGuard is a smart requirements and submission analyzer for specs, docs, and code.

It compares written requirements against implementation notes, documentation, or code-related descriptions and returns structured feedback such as covered requirements, missing requirements, risks, ambiguities, suggested tests, scores, and priority fixes.

## Features

- Analyze requirements against submission text
- Detect covered and missing requirements
- Detect risks with severity levels
- Detect ambiguous or vague requirements
- Generate suggested test cases
- Show analysis scores:
  - Coverage Score
  - Risk Level
  - Clarity Score
- Recommend priority fixes and next actions
- Save analyses to SQLite
- View analysis history
- Search and filter analysis history
- View detailed history items
- Reload previous analysis into the form
- Delete history items
- Copy summary
- Copy full result
- Export JSON

## Screenshots

### Home Screen
![SpecGuard Home](screenshots/home.png)

### Analysis Result
![SpecGuard Analysis Result](screenshots/analysis-result.png)

### History View
![SpecGuard History](screenshots/history.png)

### Details / Export
![SpecGuard Details or Export](screenshots/details-or-export.png)

## Tech Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend
- FastAPI
- Python

### Storage
- SQLite

## Project Structure

```bash
specguard/
├── backend/
│   ├── app/
│   │   ├── analyzer.py
│   │   ├── database.py
│   │   ├── main.py
│   │   └── routes.py
│   ├── requirements.txt
│   └── specguard.db
├── frontend/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── package.json
│   └── ...
├── screenshots/
│   ├── home.png
│   ├── analysis-result.png
│   ├── history.png
│   └── details-or-export.png
└── README.md

How It Works
The user enters requirements/spec text on the left.
The user enters submission/code/docs text on the right.
SpecGuard analyzes the submission against the requirements.
The backend returns:
covered requirements
missing requirements
risks
ambiguities
suggested tests
scores
priority fixes
The result is shown in the UI and saved into SQLite history.
Example Output

SpecGuard can identify:

Which requirements are already covered
Which requirements are still missing
Whether there are security or validation risks
Whether some requirements are too vague
Which fixes should be prioritized first
Local Setup
1. Clone the repository
git clone https://github.com/stelaras36/SpecGuard.git
cd SpecGuard
2. Run the backend
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload

Backend runs on:

http://127.0.0.1:8000
3. Run the frontend

Open a new terminal:

cd frontend
npm install
npm run dev

Frontend runs on:

http://localhost:3000
Main Capabilities
Analysis Engine

The backend compares requirement phrases against submission content using rule-based matching and keyword expansion.

Risk Detection

SpecGuard detects issues such as:

missing password hashing
unclear admin delete permissions
unclear duplicate email validation
Ambiguity Detection

SpecGuard flags vague requirements that use unclear or subjective wording such as:

secure
appropriate
proper
fast
user-friendly
Scoring

SpecGuard returns:

Coverage Score
Risk Level
Clarity Score
Actionable Guidance

SpecGuard suggests:

Top Priority Fix
Next Recommended Action
Why It Matters
History Tracking

Each analysis is stored in SQLite and can later be:

viewed
searched
reloaded
deleted
Current Status

SpecGuard is currently a working MVP with both frontend and backend connected.

Implemented:

full analysis flow
persistence
history management
export options
actionable results UI
Future Improvements
dark mode toggle
report export as PDF or Markdown
richer keyword matching
compare previous vs current analysis
authentication and user accounts
dashboard charts for repeated analyses
Why This Project Matters

SpecGuard was designed as a practical tool idea that combines:

requirement analysis
implementation review
developer-focused feedback
clean full-stack architecture

It is intended as both a portfolio project and a useful internal productivity tool concept.

Author

Stelios Kyrikos