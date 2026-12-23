# Anvaya: local and optional cloud AI integration

The free default is Ollama running the Apache-2.0 licensed Qwen3 model locally. No OpenAI API key, subscription or per-token charge is required in this mode. The original MediaPipe facial landmarks, TensorFlow/Keras classifier, FastAPI emotion endpoint, adaptive rules and MongoDB data flow are unchanged.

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

- Dynamic question generation: Math Learning Game and Number Adventure request structured numeric expressions. The server computes the correct answer and validates every question independently. Cached AI batches may arrive after the game's first standard questions; if the model is slow, down or invalid, the existing question bank works normally.
- Personalized learning feedback: the learner's score stays in the browser and selects a generic message band. Ollama selects from reviewed, allowlisted learning tip variants for every band; arbitrary local model-generated prose is not delivered to children.
- AI-assisted therapist reports: the approved, assigned therapist sees a 30-day factual summary calculated from MongoDB with general AI-selected practice activity suggestions. Suggestions require human review. The model does not receive names, scores, health information, notes, facial data, student accounts or records. Nothing is automatically saved, assigned or diagnosed.
- AI data requests use a signed session token, process-local throttling, bounded timeout, input/output validation, cache and fallback.

## Optional paid OpenAI provider

To opt in, set AI_PROVIDER=openai, OPENAI_API_KEY to a real key from https://platform.openai.com/api-keys, and OPENAI_MODEL (defaults to gpt-6.3-astra). This is the existing paid Responses API path, which moderates generic generated feedback text before showing it. API billing is separate and usage-based. No automatic paid fallback occurs from Ollama. See https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance and https://developers.openai.com/api/docs/guides/your-data.

## AWS preparation, not deployed

A local model has no per-token API cost; deploying it on AWS still incurs compute/storage/network charges. On a secured AWS test environment, run Ollama on the same EC2 machine or a private model server, preload the selected model, and configure Express OLLAMA_BASE_URL to the private endpoint. Do not expose the Ollama API (port 11434) publicly; allocate sufficient RAM/disk and assess latency. React can use Amplify Hosting, app root Frontend, build npm ci && npm run build, SPA rewrite to index.html, and HTTPS public application API URLs. The backend Dockerfile is a starting point for container deployment. Run the existing FastAPI model separately with the appropriate runtime. Inject MongoDB credentials, admin credentials and AI_SESSION_SECRET from Secrets Manager, restrict DB network access, configure budgets and logging with no student records/prompts. The model service and this deployment have not been validated on AWS.

## Release blockers

The public repository tracks Finalbackend/.env: rotate exposed credentials and coordinate removal of tracked secrets and history. Do not deploy those values. Existing routes outside /api/ai still need comprehensive authorization, permission checks and secure registration/approval, narrowed CORS, secure admin auth, privacy controls, age-appropriate testing, consent, retention, monitoring and escalation. The new features do not fix all legacy security issues or establish regulatory compliance. Use synthetic data for this preview and review all learning guidance before use with children.
