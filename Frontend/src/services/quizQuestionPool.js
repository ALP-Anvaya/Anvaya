// One pool per quiz. A model may return just one valid question. Request
// a fresh bounded batch when it runs out, without relabeling saved questions.
const providers = new Set(['groq','openai','ollama']);
const MAX_BATCHES = 12;
export function createQuizQuestionPool(loadBatch) {
  const pools = new Map();
  const pending = new Map();
  const nextBatch = new Map();
  const used = new Set();

  function replenish(key, age, level) {
    if (!pending.has(key)) {
      const batch=nextBatch.get(key)||0;
      if(batch>=MAX_BATCHES) throw new Error('AI batch limit reached');
      const request=Promise.resolve().then(()=>loadBatch(age,level,batch)).then(data=>{
        const rows=providers.has(data?.source)&&Array.isArray(data.questions)
          ? data.questions.filter(row=>row&&row.source===data.source&&typeof row.question==='string'&&row.question.trim()&&
              Number.isSafeInteger(row.answer)&&row.answer>0&&row.answer<=10000)
          : [];
        if(rows.length){
          nextBatch.set(key,batch+1);
          pools.set(key,rows);
        }
        // Keep the same index on a failed batch so a later retry can recover.
        return rows;
      }).finally(()=>pending.delete(key));
      pending.set(key,request);
    }
    return pending.get(key);
  }

  async function take(age,level,isCurrent=()=>true) {
    if(!isCurrent())return null;
    const key=String(age)+':'+level;
    const unused=row=>!used.has(row.question);
    let pool=pools.get(key)||[];
    // Up to two loads per step; the second is only for duplicate-only batches.
    for(let attempt=0;!pool.some(unused)&&attempt<2;attempt++){
      pool=await replenish(key,age,level);
      if(!isCurrent())return null;
      if(!pool.length)break;
    }
    if(!isCurrent())return null;
    const question=pool.find(unused);
    if(!question)throw new Error('No unused AI-generated question available');
    used.add(question.question);
    return question;
  }
  return {take};
}
