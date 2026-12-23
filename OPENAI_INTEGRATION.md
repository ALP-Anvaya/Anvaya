# Anvaya: OpenAI integration preview

This branch adds three opt-in learning features; the existing game bank, adaptive rules, FastAPI emotion model and therapist recommendation workflow are unchanged. Do not merge or deploy until the checklist below is complete.

## Local setup

1. Use Node 22 or newer in Finalbackend and Frontend.
2. Create a project API key at https://platform.openai.com/api-keys and configure API billing. Do not share the key in chat, source files, Git, or React.
3. In Finalbackend, securely configure the environment using .env.example as a reference; retain your existing database and admin settings in a local, ignored file. `OPENAI_API_KEY`, optional `OPENAI_MODEL` (defaults to gpt-6.3-astra), and `AI_SESSION_SECRET` (random, at least 32 characters) are new. Use a different secret per environment.
4. From Finalbackend run `npm ci` then `npm start`. From Frontend run `npm ci` then `npm start`. Configure `REACT_APP_API_URL` and `REACT_APP_MODEL_URL` to point to the existing services, like before.
5. Sign out and back in to obtain an AI-only signed session token. Existing sessions without a token use the existing content or ask the therapist to sign in. The token expires after one hour; sign in again to renew.
6. Run backend unit tests with `node --test Finalbackend/tests/ai.test.js` from the repository root.

## Features

- Math Learning Game and Number Adventure quiz: fetch a batch of generic arithmetic problems using the Responses API; every answer is computed on the server from vetted integer operands and allowed operators. Invalid, incomplete or unavailable batches fall back to the local question bank. Learning Game starts with existing questions if the request takes more than 1.25 seconds; Number Adventure starts immediately with the existing bank and uses its prefetched AI batch when ready at the existing adaptive difficulty. AI questions are labeled.
- Personalized feedback: Number Adventure, TestGame and Learning Game result pages use the learner's score *in the browser* to select a message from a generic AI-generated catalog. The underlying result calculation and game rules remain deterministic. No individual score, response, name, student ID, or personal learning difficulty is transmitted to OpenAI. Generated text is moderated before use, and built-in tips remain available.
- Therapist reports: the approved, assigned therapist can request a read-only 30-day report; exact activity summaries are computed locally from MongoDB and paired with general AI-generated educational practice ideas. It does not auto-save, diagnose, prescribe, assign difficulty, or provide a clinical assessment. Data is not sent to the model. Scores remain in original units.

## API

All three new endpoints require the signed AI session token as a Bearer authorization header.
- POST /api/ai/questions: JSON {age: 6..13, level: 1..5}; returns questions/source.
- GET /api/ai/feedback: returns a generic feedback catalog/source; frontend selects the appropriate message locally.
- GET /api/ai/report/:studentId: only approved therapist assigned to student; returns local quiz/game summaries plus generic practice ideas, requiring human review.

The server calls https://api.openai.com/v1/responses directly (no new npm dependency). JSON schema, business-rule validation, timeouts, fixed prompts, caching, single-flight calls, moderation, and process-local throttling bound the integration. Use a shared limiter/central gateway and OpenAI project spend caps before scaling. The API's store:false setting is not Zero Data Retention; there is no claim of regulatory compliance.

## AWS preparation (not deployed)

- React: Amplify Hosting, app root Frontend, build `npm ci && npm run build`, artifact directory build; configure a SPA rewrite to index.html for React Router and public API/model HTTPS URLs as REACT_APP_API_URL and REACT_APP_MODEL_URL. Never use REACT_APP_* for secrets.
- Express: the new Finalbackend/Dockerfile and .dockerignore provide a starting container build. Build the backend container, push it to ECR, then use ECS/Fargate or a secured EC2 test environment. Expose port 5000 behind HTTPS; permit outbound HTTPS to OpenAI. Inject OPENAI_API_KEY, AI_SESSION_SECRET, MONGO_URI and admin credentials from AWS Secrets Manager. Do not bake secrets into the image.
- ML: deploy the existing FastAPI/TensorFlow service separately (its model artifact and compatible Python runtime are needed). Keep it independent of OpenAI; validate its import paths and dependencies in its target runtime. Keep its endpoint private wherever feasible and proxy via an authenticated HTTPS backend as appropriate.
- MongoDB: retain the existing database initially; restrict network access, encrypt transport, use least-privileged credentials and backups.
- Monitor with CloudWatch (no student records or raw prompts in logs), configure AWS budgets and OpenAI spend controls.

## Release blockers

The existing public repository tracks Finalbackend/.env. Do not deploy with those values. Rotate exposed credentials and remove the tracked file/history using a coordinated remediation plan, without accidentally deleting the local configuration. The Docker build excludes .env files. The existing application has routes outside /api/ai without comprehensive server-side authorization, permissive CORS, admin credential fallbacks and sensitive data handling that requires review. This branch scopes authentication to the new AI endpoints only; it does not claim to fix the legacy security issues. Before public use, implement full server-side auth/assignment checks, deny unauthorized registration/approval changes, HTTPS, privacy safeguards and age-appropriate testing/content review, consent, retention, monitoring and escalation. See https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance and https://developers.openai.com/api/docs/guides/your-data. Start testing with synthetic data only.
