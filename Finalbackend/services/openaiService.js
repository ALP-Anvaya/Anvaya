// Generate generic curriculum materials with the local model by default; never send student data to a model.
const crypto = require('node:crypto');
const API = 'https://api.openai.com/v1';
const cache = new Map();
const pending = new Map();
class AiFailure extends Error { constructor(code){super(code);this.code=code;} }
const validQuestionBatch = batch => Number.isInteger(batch) && batch >= 0 && batch < 12;
const provider = () => (process.env.AI_PROVIDER || 'ollama').trim().toLowerCase();
const OLLAMA_MODELS = new Set(['qwen3:4b-instruct','qwen3:4b','qwen3:8b']);
const GROQ_MODELS = new Set(['openai/gpt-oss-20b','openai/gpt-oss-120b']);
let groqDay = '';
let groqCalls = 0;
let groqCooldownUntil = 0;
// Local generation selects only these reviewed generic sentences. Unmoderated arbitrary
// model prose never goes directly to the child-facing UI.
const SAFE_FEEDBACK = {
  practice: [
    'Good effort! Try one problem at a time and check each step.',
    'Take a breath and try a similar question. You can learn from mistakes.',
    'Try drawing the problem or counting with objects. Work at your own pace.'
  ],
  developing: [
    'You are making progress. Review a tricky question and try a similar one.',
    'Nice practice! Choose one question to explain step by step.',
    'Keep practising. Check each operation before choosing an answer.'
  ],
  confident: [
    'Great practice! Explain how you found your answer and try another problem.',
    'Well done on your practice. Try explaining a solution in your own words.',
    'Keep exploring! Check your reasoning and practise another example.'
  ]
};
const SAFE_ACTIVITIES = [
  'Work through a short set of examples at a comfortable pace.',
  'Use everyday objects to demonstrate a concept before practising it.',
  'Invite the learner to explain their reasoning and review one mistake together.',
  'Offer a worked example followed by a similar independent practice question.',
  'Use a number line or a drawing to illustrate the calculation.',
  'Give the learner a choice of two short practice activities and encourage them to reflect.'
];
const FALLBACK_GUIDANCE = Object.freeze({
  feedback: {
    practice: 'Good effort! Try one problem at a time and check each step.',
    developing: 'You are making progress. Review a tricky question and try a similar one.',
    confident: 'Great practice! Explain how you found your answer and try another problem.'
  },
  activities: [
    'Work through a short set of examples at a comfortable pace.',
    'Use everyday objects to demonstrate a concept before practising it.',
    'Invite the learner to explain their reasoning and review one mistake together.'
  ]
});
const objectSchema = properties => ({type: 'object', properties, required: Object.keys(properties), additionalProperties: false});
const stringSchema = {type: 'string'};
const questionSchema = objectSchema({questions: {type: 'array', items: objectSchema({
  a: {type: 'integer'}, b: {type: 'integer'}, c: {type: 'integer'},
  op: {type: 'string', enum: ['+', '-', '*', '/']},
  op2: {type: 'string', enum: ['none', '+', '-', '*', '/']}
})}});
// The Groq single-operation schema has no unused third operand or operator.
function groqQuestionSchema(spec, simple=false) {
  const limit=Math.min(spec.max,[12,24,40,60,100][spec.level-1]);
  const operand={type:'integer',enum:Array.from({length:limit},(_,i)=>i+1)};
  const ops=simple||spec.mode==='add-sub'?['+','-']:['+','-','*','/'];
  const properties={a:operand,b:operand,op:{type:'string',enum:ops}};
  if(spec.mode==='order'){
    properties.c=operand;
    properties.op2={type:'string',enum:ops};
  }
  return {schema:objectSchema({questions:{type:'array',items:objectSchema(properties)}}),limit};
}
const guidanceSchema = objectSchema({
  feedback: objectSchema({practice: stringSchema, developing: stringSchema, confident: stringSchema}),
  activities: {type: 'array', items: stringSchema}
});
const selectionSchema = objectSchema({
  feedback: objectSchema(Object.fromEntries(Object.keys(SAFE_FEEDBACK).map(key=>[key,{type:'integer',enum:[0,1,2]}]))),
  activities: {type:'array',items:{type:'integer',enum:[0,1,2,3,4,5]}}
});
function selectSafeGuidance(payload) {
  const keys=Object.keys(SAFE_FEEDBACK);
  if(!payload || !Array.isArray(payload.activities) || payload.activities.length!==3 ||
    new Set(payload.activities).size!==3 || payload.activities.some(i=>!Number.isInteger(i)||i<0||i>=SAFE_ACTIVITIES.length)) throw new Error('Invalid activity selections');
  const feedback=Object.fromEntries(keys.map(key=>{
    const i=payload.feedback?.[key];
    if(!Number.isInteger(i)||i<0||i>=SAFE_FEEDBACK[key].length) throw new Error('Invalid feedback selection');
    return [key,SAFE_FEEDBACK[key][i]];
  }));
  return {feedback,activities:payload.activities.map(i=>SAFE_ACTIVITIES[i])};
}

function curriculum(age, level) {
  if (!Number.isInteger(age) || age < 6 || age > 13 || !Number.isInteger(level) || level < 1 || level > 5) return null;
  const max = [10, 25, 50, 100, 300, 40, 60, 100][age - 6];
  return {max, mode: age < 8 ? 'add-sub' : age < 11 ? 'mixed' : 'order', difficulty: age < 8 ? 'easy' : age < 11 ? 'medium' : age < 13 ? 'hard' : 'expert', level};
}

function applyOp(a, b, op) {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '*') return a * b;
  if (op === '/' && b !== 0 && a % b === 0) return a / b;
  return NaN;
}
function validateQuestion(row, spec) {
  if(!row || !['+','-','*','/'].includes(row.op)) return null;
  const {a,b,c,op}=row;
  const op2=row.op2===undefined?'none':row.op2;
  if(!['none','+','-','*','/'].includes(op2)) return null;
  // Check only operands actually used, including the third operand for BODMAS.
  const operands=op2==='none'?[a,b]:[a,b,c];
  if(!operands.every(n=>Number.isInteger(n)&&n>=1&&n<=spec.max)) return null;
  if(spec.mode==='add-sub'&&(!['+','-'].includes(op)||op2!=='none')) return null;
  if(spec.mode==='mixed'&&op2!=='none') return null;
  if(spec.mode==='order'&&op2==='none') return null;
  const precedence = o => ['*','/'].includes(o) ? 2 : 1;
  let answer;
  if (op2 === 'none') answer = applyOp(a,b,op);
  else if (precedence(op2) > precedence(op)) answer = applyOp(a,applyOp(b,c,op2),op);
  else answer = applyOp(applyOp(a,b,op),c,op2);
  if (!Number.isSafeInteger(answer) || answer < 1 || answer > 10000) return null;
  const symbol = o => ({'+':'+','-':'-','*':'×','/':'÷'})[o];
  const question = [a,symbol(op),b,...(op2 === 'none' ? [] : [symbol(op2),c]),'=','?'].join(' ');
  return {
    id: 'ai-' + crypto.createHash('sha256').update(question).digest('hex').slice(0,16),
    question, answer,
    operation: op2 !== 'none' ? 'bodmas' : ({'+':'addition','-':'subtraction','*':'multiplication','/':'division'})[op],
    difficulty: spec.difficulty, level: spec.level, source: 'openai'
  };
}
function validateBatch(payload, spec, source = 'openai') {
  if (!Array.isArray(payload?.questions)) throw new AiFailure('invalid_question_output');
  const unique = new Map();
  for (const row of payload.questions.slice(0,24)) {
    const question = validateQuestion(row,spec);
    if (question) unique.set(question.question, {...question,source});
  }
  const result = [...unique.values()].slice(0,10);
  // A single checked Groq question can start the quiz. Replenish when exhausted.
  if(result.length < (source==='groq'?1:5)) throw new AiFailure('insufficient_valid_questions');
  return result;
}
function validateGuidance(payload) {
  const clean = value => {
    if (typeof value !== 'string' || !value.trim() || value.length > 260 ||
        /https?:|www\.|<|>|[\u0000-\u001f]/i.test(value)) throw new Error('Invalid guidance');
    return value.trim();
  };
  if (!Array.isArray(payload?.activities) || payload.activities.length !== 3) throw new Error('Invalid guidance');
  const feedback = Object.fromEntries(['practice','developing','confident'].map(k => [k,clean(payload.feedback?.[k])]));
  return {feedback, activities: payload.activities.map(clean)};
}
async function jsonRequest(path, body) {
  if (!process.env.OPENAI_API_KEY) throw new Error('AI not configured');
  const response = await fetch(API + path, {
    method:'POST',
    headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},
    body:JSON.stringify(body), signal:AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error('OpenAI request failed');
  return response.json();
}
async function generateLocal(instructions, schema) {
  const model=process.env.OLLAMA_MODEL || 'qwen3:4b-instruct';
  if(!OLLAMA_MODELS.has(model)) throw new Error('Select a supported local model, not a cloud tag');
  const base = new URL(process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434');
  const host=base.hostname;
  // Ollama's local endpoint must remain on the machine or a trusted private network.
  if (!['http:','https:'].includes(base.protocol) || base.username || base.password ||
      base.pathname!=='/' || base.search || base.hash || /(^|\.)ollama\.com$/i.test(host)) throw new Error('Invalid local Ollama endpoint');
  const response=await fetch(new URL('/api/chat',base).href,{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model,stream:false,think:false,format:schema,
      messages:[{role:'system',content:instructions},{role:'user',content:'Return only JSON matching this schema: '+JSON.stringify(schema)}],
      options:{temperature:0.3,num_predict:2048}}),
    signal:AbortSignal.timeout(120000)
  });
  if(!response.ok) throw new Error('Local model unavailable');
  const data=await response.json();
  if(data.done!==true || typeof data.message?.content!=='string' || data.done_reason==='length') throw new Error('Incomplete local response');
  return JSON.parse(data.message.content);
}
// Groq is opt-in for adult developers' demos with synthetic data. This endpoint
// receives only generic curricula or a catalog of fixed, reviewed educational tips.
async function generateGroq(name, instructions, schema) {
  if (process.env.GROQ_DEMO_MODE !== 'true' || !process.env.GROQ_API_KEY)
    throw new AiFailure('groq_not_configured');
  const model=process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
  if(!GROQ_MODELS.has(model)) throw new AiFailure('unsupported_groq_model');
  const now=Date.now();
  const day=new Date(now).toISOString().slice(0,10);
  if(day!==groqDay){groqDay=day;groqCalls=0;}
  const configuredLimit=Number(process.env.GROQ_DAILY_REQUEST_LIMIT ?? '80');
  const limit=Number.isInteger(configuredLimit) && configuredLimit>=0 && configuredLimit<=100 ? configuredLimit : 80;
  if(groqCalls>=limit || now<groqCooldownUntil) throw new AiFailure('groq_demo_limit');
  groqCalls++;
  const response=await fetch('https://api.groq.com/openai/v1/chat/completions',{
    method:'POST',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.GROQ_API_KEY},
    body:JSON.stringify({
      model,stream:false,reasoning_effort:'low',max_completion_tokens:3000,
      messages:[{role:'system',content:instructions},{role:'user',content:'Return only JSON according to the supplied schema.'}],
      response_format:{type:'json_schema',json_schema:{name,strict:true,schema}}
    }),signal:AbortSignal.timeout(25000)
  });
  if(response.status===429){
    const retry=Number(response.headers?.get?.('retry-after'));
    groqCooldownUntil=Date.now()+Math.max(60000,Math.min(86400000,Number.isFinite(retry)&&retry>0?retry*1000:60000));
    throw new AiFailure('groq_rate_limit');
  }
  if(!response.ok) throw new AiFailure('groq_http_'+response.status);
  const data=await response.json();
  const choice=data.choices?.[0];
  if(choice?.finish_reason!=='stop' || typeof choice.message?.content!=='string' || choice.message.refusal) throw new AiFailure('incomplete_groq_response');
  try{return JSON.parse(choice.message.content);}catch{throw new AiFailure('invalid_groq_json');}
}
async function generate(name, instructions, schema) {
  if(provider()==='ollama') return generateLocal(instructions,schema);
  if(provider()==='groq') return generateGroq(name,instructions,schema);
  if(provider()!=='openai') throw new Error('Unsupported AI provider');
  const response = await jsonRequest('/responses', {
    model:process.env.OPENAI_MODEL || 'gpt-6.3-astra', store:false,
    instructions, input:'Generate generic curriculum content according to the specification.',
    max_output_tokens:4000,
    reasoning:{effort:'low'},
    text:{format:{type:'json_schema',name,strict:true,schema}}
  });
  if (response.status !== 'completed') throw new Error('Incomplete response');
  const parts = (response.output || []).filter(x => x.type === 'message').flatMap(x => x.content || []);
  if (parts.some(p=>p.type==='refusal')) throw new Error('Response refused');
  return JSON.parse(parts.filter(p=>p.type==='output_text').map(p=>p.text).join(''));
}
async function getCached(key, ttl, produce, fallback) {
  const now = Date.now();
  const value = cache.get(key);
  if(value && value.expires > now) return value.data;
  if(pending.has(key)) return pending.get(key);
  const task = (async()=>{
    let data, expires;
    try { data = await produce(); expires = Date.now()+ttl; }
    catch(error){
      // Fixed diagnostic codes only; no provider messages, secrets or records.
      if(key.startsWith('groq:')){
        const code=error instanceof AiFailure?error.code:
          ['TimeoutError','AbortError'].includes(error?.name)?'groq_timeout':'groq_request_error';
        console.warn('[AI] Groq generation failed:',code);
      }
      data=fallback;expires=Date.now()+60000;
    }
    cache.set(key,{data,expires});
    return data;
  })();
  pending.set(key,task);
  try{return await task;}finally{pending.delete(key);}
}
async function getQuestions(age, level, batch=0) {
  const spec = curriculum(age,level);
  if(!spec || !validQuestionBatch(batch)) throw new Error('Invalid curriculum or batch');
  // A generic curriculum specification only; no name, age, score, health or account details.
  const source=provider();
  const key = source+':questions:'+spec.mode+':'+spec.max+':'+level+':batch:'+batch;
  return getCached(key, 15*60*1000, async()=>{
    if(source==='groq'){
      const generateBatch=async(simple=false)=>{
        const {schema,limit}=groqQuestionSchema(spec,simple);
        const rule=spec.mode==='order'?
          'Use three operands a,b,c and two operators op,op2.':
          'Use two operands a,b and one operator op. Omit c and op2.';
        const example=spec.mode==='order'?{a:5,b:2,c:3,op:'+',op2:'+'}:{a:3,b:2,op:'+'};
        const payload=await generate('math_questions',
          'Create 12 different arithmetic questions as objects in the questions array. '+rule+
          ' Choose operands from 1 to '+limit+'. All results must be positive whole numbers; division must be exact. Avoid duplicates. '+
          'Example shape (choose different operands): '+JSON.stringify({questions:[example]})+
          '. Curriculum level '+level+' of 5; generic variety set '+(batch+1)+' of 12. '+
          (simple?'Use straightforward addition or positive subtraction. ':'')+
          'No free text, identities, or personal information.',schema);
        return validateBatch(payload,spec,source);
      };
      let questions;
      try{questions=await generateBatch();}
      catch(error){
        if(!(error instanceof AiFailure)||!['invalid_question_output','insufficient_valid_questions'].includes(error.code))throw error;
        // Only one retry for a wholly invalid batch; still counted and validated.
        questions=await generateBatch(true);
      }
      return {source,questions};
    }
    const rule = spec.mode==='add-sub' ? 'Use single addition or subtraction only.' :
      spec.mode==='mixed' ? 'Use one of addition, subtraction, multiplication or exact division.' :
      'Use two operators, with ordinary multiplication/division precedence and no parentheses.';
    const result = await generate('math_questions',
      'Create 12 distinct numeric practice expressions for a generic curriculum. '+rule+
      ' Operands a, b, c must be positive integers at most '+spec.max+
      '. For one operator set op2 to none and c to 1. Use only exact integer division, positive integer answers at most 10000. Curriculum complexity level '+level+' of 5. Generic variety set '+(batch+1)+'. No text, identities or personal information.',
      questionSchema);
    return {source,questions:validateBatch(result,spec,source)};
  },{source:'fallback',questions:[]});
}
async function getGuidance() {
  // Always generate all possible feedback bands and generic activities together.
  // No individual performance, selections, notes, identifiers or facial data leaves Anvaya.
  return getCached(provider()+':guidance',24*60*60*1000,async()=>{
    if(['ollama','groq'].includes(provider())) {
      const result=selectSafeGuidance(await generate('learning_choices',
        'For a generic school curriculum choose one reviewed tip index per fictional score band, and three distinct practice activity indices. No free text; no real learner data. Options (zero-based indices): '+JSON.stringify({feedback:SAFE_FEEDBACK,activities:SAFE_ACTIVITIES}),selectionSchema));
      return {...result,source:provider()};
    }
    const result = validateGuidance(await generate('learning_guidance',
      'Write general educational content for elementary/middle school mathematics. Provide one short, encouraging, age-appropriate message for each fictional practice scenario: practice, developing, confident; and exactly three concrete, general classroom practice activities for a teacher to review. Respect different learning speeds; no labels, shame, diagnoses, medical advice, claims about a real person, personal details, links, requests for contact or unsafe instructions.',
      guidanceSchema));
    const input = [...Object.values(result.feedback), ...result.activities];
    const mod = await jsonRequest('/moderations',{model:'omni-moderation-latest',input});
    if (!Array.isArray(mod.results) || mod.results.length !== input.length || mod.results.some(x=>x.flagged!==false)) throw new Error('Guidance moderation failed');
    return {...result,source:'openai'};
  },{...FALLBACK_GUIDANCE,source:'fallback'});
}
module.exports = {curriculum,validQuestionBatch,validateQuestion,validateBatch,validateGuidance,selectSafeGuidance,getQuestions,getGuidance,FALLBACK_GUIDANCE};
