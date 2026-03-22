# Tech Stack: min8n

## Core
- **Runtime:** Node.js 20.x+
- **Language:** TypeScript 5.4+
- **HTTP Client:** Axios 1.x (n8n API)
- **AI SDK:** @google/generative-ai (Gemini 2.0/2.5)

## API Service
- **Service:** n8n v1.0+ (Docker)
- **API Endpoint:** `${N8N_URL}/api/v1`
- **Auth:** Header-based API Key (`X-N8N-API-KEY`)

## Web Interface
- **Framework:** Express.js (Backend)
- **Styling:** Tailwind CSS (CDN)
- **Features:** Real-time status, model selector, prompt history, quota check.

## AI Integration
- **Model:** Dynamic selection (Default: `gemini-2.0-flash-lite`).
- **Prompting:** Custom System Instruction for n8n-to-JSON translation (v1 schema).

## Environment Variables
- `GEMINI_API_KEY`: Google Generative AI access.
- `GEMINI_MODEL`: Selected model (e.g., `gemini-1.5-flash`).
- `MY_N8N_API_KEY`: n8n JWT Token.
- `N8N_URL`: Base instance URL.
