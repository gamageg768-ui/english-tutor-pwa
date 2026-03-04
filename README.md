# English Tutor PWA - Enhanced Edition with 500 Situations

## New Features
- ✅ 500 situational scenarios from academic research
- ✅ Organized by 6 domains: Academic, Professional, Housing, Healthcare/Finance, Social, Legal/Ethics
- ✅ Completion tracking with checkmarks
- ✅ Star rating system (1-5 stars) for each situation
- ✅ Revision mode - practice low-rated or incomplete situations
- ✅ Filter by domain, module, level, completion status
- ✅ Progress dashboard with statistics
- ✅ LocalStorage persistence (PWA offline capable)

## Domains

### I. Academic (1-100)
- Negotiation & Advocacy
- Administration
- Ethics & Integrity
- Discourse & Defense

### II. Professional (101-200)
- Job Hunt & Interviews
- Negotiation & Offers
- Workplace Dynamics
- Remote Work

### III. Housing (201-300)
- Rental Market
- Maintenance & Disputes
- Co-Living
- Tenant Rights

### IV. Healthcare & Finance (301-400)
- Medical Advocacy
- Banking & Taxes
- Insurance
- Financial Planning

### V. Social (401-470)
- Dating & Friendships
- Digital Etiquette
- Conflict Resolution
- Networking

### VI. Legal & Ethics (471-500)
- Civic Interaction
- Legal Systems
- Ethical Debates
- Abstract Reasoning

## Setup

### Backend
```bash
cd backend
python3 generate_situations.py  # Generates situations_500.json
pip install -r requirements.txt
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## New API Endpoints

- `GET /api/domains` - List all domains with counts
- `GET /api/situations?domain=Academic&module=Negotiation` - Filter situations
- `POST /api/progress` - Save completion/rating
- `GET /api/revision` - Get situations needing practice

## Usage

1. **Browse by Domain** - Filter 500 situations by topic
2. **Practice** - Chat with AI tutor for each scenario
3. **Mark Complete** - Check off finished situations
4. **Rate** - Give 1-5 stars based on difficulty/usefulness
5. **Revise** - Practice low-rated situations again

## Progress Tracking

Progress stored in browser localStorage:
```json
{
  "situationId": 1,
  "completed": true,
  "rating": 4,
  "lastAttempted": "2026-02-03",
  "attempts": 3
}
```

## Technologies

- Backend: Python + Flask + Ollama (Llama 3.1 8B)
- Frontend: React + TypeScript + TailwindCSS
- Storage: LocalStorage (PWA)
- AI: Grammar correction + conversational AI
