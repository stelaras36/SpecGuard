# SpecGuard

SpecGuard is a smart requirements and submission analyzer for specs, docs, and code.

It helps compare a set of written requirements against implementation notes, documentation, or code-related descriptions and returns structured feedback such as covered requirements, missing requirements, risks, ambiguities, suggested tests, and priority fixes.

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
└── README.md