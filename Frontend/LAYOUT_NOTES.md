# Responsive frontend layout
Every existing route now has a scoped page wrapper. Page styles (including keyframes) cannot bleed into other lazy-loaded screens. The login CSS module is retained, and the activity manager and add-patient form have their own component scopes because they can be embedded in a dashboard.

Layout improvements cover landing/login, the admin/student/therapist dashboards, forms and activity switches, all quiz routes, Math Ninja, Word Scramble, Focus Master, student details, learning feedback and reports. Original colors, gradients, assets, copy and application logic remain except for presenting a safe no-selection message on the standalone activity route and measuring the Math Ninja answer playfield. Previously defined game gradients now apply to their intended wrappers only.

To run the layout source checks and quiz question pool tests from the Frontend folder:
```sh
node --test tests/layoutIsolation.test.mjs tests/quizQuestionPool.test.mjs
```

Browser verification on your system: run the frontend locally, navigate between pages without refreshing, and review desktop and narrow/mobile widths. Check sidebar collapse, home login access, the quiz progress label and camera, centered score ring, moving bubbles and report columns. Use synthetic developer demo data only. This layout change does not alter backend authentication, Groq, the facial model or deployment readiness.
