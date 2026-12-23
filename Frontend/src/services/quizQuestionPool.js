// One pool per quiz. The backend supplies validated, generic curriculum expressions.
// Coalesce duplicate loads (including React StrictMode) and never consume a question
// for a stale/unmounted render. Cached questions retain their actual provider source.
const providers = new Set(['groq','openai','ollama']);

export function createQuizQuestionPool(loadBatch) {
  const pools = new Map();
  const pending = new Map();
  const used = new Set();

  async function take(age, level, isCurrent = () => true) {
    if (!isCurrent()) return null;
    const key = String(age) + ':' + level;
    const unused = row => !used.has(row.question);
    let pool = pools.get(key) || [];
    if (!pool.some(unused)) {
      if (!pending.has(key)) {
        const request = Promise.resolve().then(() => loadBatch(age, level)).then(data => {
          const rows = providers.has(data?.source) && Array.isArray(data.questions)
            ? data.questions.filter(row => row && row.source === data.source &&
                typeof row.question === 'string' && row.question.trim() &&
                Number.isSafeInteger(row.answer) && row.answer > 0 && row.answer <= 10000)
            : [];
          pools.set(key, rows);
          return rows;
        }).finally(() => pending.delete(key));
        pending.set(key, request);
      }
      pool = await pending.get(key);
    }
    if (!isCurrent()) return null;
    const question = pool.find(unused);
    if (!question) throw new Error('No unused AI-generated question available');
    used.add(question.question);
    return question;
  }

  return {take};
}
