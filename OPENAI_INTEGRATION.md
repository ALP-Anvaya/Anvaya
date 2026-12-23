# Anvaya: Groq free-tier demo, local and optional paid AI integration

The recommended free cloud demo uses Groq's hosted OpenAI GPT-OSS 20B model on the Free plan. Ollama running Qwen3 locally remains an alternative and is the fallback configuration when no provider is specified (not a fallback from Groq failures). No OpenAI API key, subscription or per-token charge is required in this mode. The original MediaPipe facial landmarks, TensorFlow/Keras classifier, FastAPI emotion endpoint, adaptive rules and MongoDB data flow are unchanged.

## Groq free-tier setup (recommended for adult developer demos)

Create a Groq account and an API key at https://console.groq.com/keys, and keep your organization on the Free plan. The developer account must be adult-operated. Using Groq for actual children requires checking provider eligibility and additional safety/privacy review; this preview is for synthetic data and adult development/testing only. No actual learner data is included in model prompts.

In the private backend environment file outside Git:

```env
AI_PROVIDER=groq
GROQ_DEMO_MODE=true
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
GROQ_DAILY_REQUEST_LIMIT=80
```

Keep MONGO_URI, admin configuration and a separate random AI_SESSION_SECRET. Leave OPENAI_API_KEY blank. Stop and restart the backend after changing the environment. Pull the latest feature branch, run npm ci and node --env-file=../../anvaya-ai.local.env server.js from Finalbackend if the config file is in the parent of the clone. Keep the frontend and old facial model running as before; sign out and sign back in. Ollama is not required for Groq mode.

Groq calls only the chat completions endpoint, using strict structured outputs with bounded positive operands. All generated arithmetic is checked. Even one valid question is sufficient; the assessment quiz can request a bounded additional generic batch when it runs out. A wholly invalid batch gets one simpler AI retry. Server logs show controlled error codes rather than provider bodies or secrets. Groq only chooses from allowlisted learning tips/activities, rather than providing unrestricted prose to children. The process-local request guard defaults to 80 calls/day (UTC), capped at 100, caches responses and backs off on rate limits. This is not a billing guarantee or a shared persistent quota; Groq's account-specific Free plan limits apply, particularly if you use the account elsewhere, restart or run multiple instances. No automatic paid model fallback occurs. See https://console.groq.com/docs/rate-limits and https://console.groq.com/docs/legal/services-agreement.

## Free local setup on Windows

1. Install Ollama for Windows from https://ollama.com/download/windows and leave its background application running.
2. In PowerShell run `ollama pull qwen3:4b-instruct`. Test with `ollama run qwen3:4b-instruct "What is 3 + 4?"`. If the command is not found, open a new terminal. Prefer this small local model; a CPU-only laptop can be slower. Do not select a cloud model.
3. In your private backend configuration (outside Git), set:

```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3:4b-instruct
AI_SESSION_SECRET=your_independent_random_secret
```

Keep your private MONGO_URI, PORT, ADMIN_EMAIL and ADMIN_PASSWORD. Clear OPENAI_API_KEY if you don't want paid API use. Local mode is the default even if an OpenAI key exists; paid calls and OpenAI moderation only run with explicit AI_PROVIDER=openai. Never put any secret in frontend code or Git. Rotate any credentials that were exposed.

4. From Finalbackend run `npm ci`, then `node --env-file=../../anvaya-ai.local.env server.js` when your existing config is in the parent of the clone. From Frontend configure REACT_APP_API_URL and REACT_APP_MODEL_URL as before, run `npm ci`, then `npm start`. Run the original Python model separately as before.
5. Sign out and back in to obtain an AI-only session token. It expires after an hour; sign in again to renew.
6. Test with synthetic data only. From Finalbackend run `node --test tests/ai.test.js`.

## Features and safeguards

- Dynamic question generation: the assessment quiz waits for the first AI-generated question and reuses the batch for further questions. If AI is unavailable, the quiz offers a retry and an explicitly chosen saved question (if the question bank has data). Math Learning Game and Number Adventure request structured numeric expressions. The server computes the correct answer and validates every question independently. Cached AI batches may arrive after the game's first standard questions; if the model is slow, down or invalid, the existing question bank works normally.
- Personalized learning feedback: the learner's score stays in the browser and selects a generic message band. Ollama and Groq select from reviewed, allowlisted learning tip variants for every band; arbitrary model-generated prose is not delivered to children.
- AI-assisted therapist reports: the approved, assigned therapist sees a 30-day factual summary calculated from MongoDB with general AI-selected practice activity suggestions. Suggestions require human review. The model does not receive names, scores, health information, notes, facial data, student accounts or records. Nothing is automatically saved, assigned or diagnosed.
- AI data requests use a signed session token, process-local throttling, bounded timeout, input/output validation, cache and fallback.

## Optional paid OpenAI provider

To opt in, set AI_PROVIDER=openai, OPENAI_API_KEY to a real key from https://platform.openai.com/api-keys, and OPENAI_MODEL (defaults to gpt-6.3-astra). This is the existing paid Responses API path, which moderates generic generated feedback text before showing it. API billing is separate and usage-based. No automatic paid fallback occurs from Ollama or Groq. See https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance and https://developers.openai.com/api/docs/guides/your-data.

## AWS preparation, not deployed

For the Groq demo on AWS, only the existing application and facial model need hosting; set GROQ_API_KEY through Secrets Manager and keep GROQ_DEMO_MODE restricted to synthetic-data testing. A local model has no per-token API cost; deploying it on AWS still incurs compute/storage/network charges. On a secured AWS test environment, run Ollama on the same EC2 machine or a private model server, preload the selected model, and configure Express OLLAMA_BASE_URL to the private endpoint. Do not expose the Ollama API (port 11434) publicly; allocate sufficient RAM/disk and assess latency. React can use Amplify Hosting, app root Frontend, build npm ci && npm run build, SPA rewrite to index.html, and HTTPS public application API URLs. The backend Dockerfile is a starting point for container deployment. Run the existing FastAPI model separately with the appropriate runtime. Inject MongoDB credentials, admin credentials and AI_SESSION_SECRET from Secrets Manager, restrict DB network access, configure budgets and logging with no student records/prompts. The model service and this deployment have not been validated on AWS.

## Release blockers

The public repository tracks Finalbackend/.env: rotate exposed credentials and coordinate removal of tracked secrets and history. Do not deploy those values. Existing routes outside /api/ai still need comprehensive authorization, permission checks and secure registration/approval, narrowed CORS, secure admin auth, privacy controls, age-appropriate testing, consent, retention, monitoring and escalation. The new features do not fix all legacy security issues or establish regulatory compliance. Use synthetic data for this preview and review all learning guidance before use with children.
