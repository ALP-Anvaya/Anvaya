const test = require('node:test');
const assert = require('node:assert/strict');
const {curriculum,validateQuestion,validateBatch,validateGuidance,selectSafeGuidance,getQuestions,getGuidance} = require('../services/openaiService');
const {issueAiToken,verifyAiToken,requireAiSession}=require('../middleware/aiSession');
test('curriculum and arithmetic validation',()=>{
  assert.equal(curriculum(5,1),null);
  assert.equal(curriculum(8,6),null);
  const basic=curriculum(6,1);
  assert.equal(validateQuestion({a:4,b:2,c:1,op:'+',op2:'none'},basic).answer,6);
  assert.equal(validateQuestion({a:2,b:4,c:1,op:'-',op2:'none'},basic),null);
  assert.equal(validateQuestion({a:2,b:4,c:1,op:'*',op2:'none'},basic),null);
  const mixed=curriculum(10,3);
  assert.equal(validateQuestion({a:7,b:2,c:1,op:'/',op2:'none'},mixed),null);
  assert.equal(validateQuestion({a:8,b:2,c:1,op:'/',op2:'none'},mixed).answer,4);
  assert.equal(validateQuestion({a:9,b:4,c:1,op:'+',op2:'none'},mixed).answer,13);
  const advanced=curriculum(12,4);
  assert.equal(validateQuestion({a:5,b:3,c:4,op:'+',op2:'*'},advanced).answer,17);
  assert.equal(validateQuestion({a:12,b:6,c:2,op:'/',op2:'*'},advanced).answer,4);
  assert.equal(validateQuestion({a:12,b:5,c:2,op:'/',op2:'+'},advanced),null);
  assert.equal(validateQuestion({a:12,b:0,c:2,op:'/',op2:'+'},advanced),null);
});
test('batch requires five unique valid math questions',()=>{
  const rows=Array.from({length:6},(_,i)=>({a:i+1,b:2,c:1,op:'+',op2:'none'}));
  const validated=validateBatch({questions:[...rows,rows[0],{a:999,b:1,c:1,op:'+',op2:'none'}]},curriculum(6,1));
  assert.equal(validated.length,6);
  assert.equal(validated[0].source,'openai');
  assert.throws(()=>validateBatch({questions:[rows[0],rows[0]]},curriculum(6,1)));
});
test('guidance rejects invalid strings and unsafe links',()=>{
  const sample={feedback:{practice:'Keep trying.',developing:'Great progress.',confident:'Explain your answer.'},activities:['Read carefully.','Count objects.','Practise a similar example.']};
  assert.equal(validateGuidance(sample).activities.length,3);
  assert.throws(()=>validateGuidance({...sample,activities:['https://bad.example','b','c']}));
});
test('AI token is scoped, expires, and rejects tampering',()=>{
  process.env.AI_SESSION_SECRET='a'.repeat(48);
  const id='0123456789abcdef01234567',now=1700000000000;
  const token=issueAiToken(id,'student',now);
  assert.equal(verifyAiToken(token,now).sub,id);
  assert.equal(verifyAiToken(token,now).role,'student');
  assert.equal(verifyAiToken(token+'x',now),null);
  assert.equal(verifyAiToken(token,now+3600000),null);
  assert.equal(issueAiToken(id,'admin',now),undefined);
  delete process.env.AI_SESSION_SECRET;
  assert.equal(verifyAiToken(token,now),null);
  const res={status(code){assert.equal(code,401);return this;},json(body){assert.ok(body.message);}};
  requireAiSession({headers:{}},res,()=>assert.fail('Unauthenticated access'));
});
test('OpenAI responses are validated and cached; API sees only generic curriculum',async()=>{
  const original=global.fetch;process.env.OPENAI_API_KEY='mock-test-key';process.env.AI_PROVIDER='openai';
  let calls=0;
  const rows=Array.from({length:6},(_,i)=>({a:i+1,b:2,c:1,op:'+',op2:'none'}));
  global.fetch=async (url,opts)=>{
    calls++;assert.ok(url.endsWith('/responses'));
    const body=JSON.parse(opts.body);
    assert.equal(body.store,false);
    assert.equal(body.text.format.strict,true);
    assert.ok(!body.instructions.includes('student ID'));
    return {ok:true,json:async()=>({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({questions:rows})}]}]})};
  };
  try{
    const result=await getQuestions(6,1);
    assert.equal(result.source,'openai');
    assert.equal(result.questions.length,6);
    assert.deepEqual(await getQuestions(6,1),result);
    assert.equal(calls,1);
    global.fetch=async()=>{throw new Error('offline');};
    assert.equal((await getQuestions(7,1)).source,'fallback');
  }finally{global.fetch=original;delete process.env.OPENAI_API_KEY;delete process.env.AI_PROVIDER;}
});
test('guidance is moderated and includes all feedback bands, independent of student data',async()=>{
  const original=global.fetch;process.env.OPENAI_API_KEY='mock-test-key';process.env.AI_PROVIDER='openai';
  const data={feedback:{practice:'Good effort.',developing:'Review one answer.',confident:'Try another problem.'},activities:['Count objects.','Practise slowly.','Explain the solution.']};
  let calls=0;
  global.fetch=async (url,opts)=>{
    calls++;
    const body=JSON.parse(opts.body);
    if(url.endsWith('/responses')){
      assert.equal(body.input,'Generate generic curriculum content according to the specification.');
      return {ok:true,json:async()=>({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(data)}]}]})};
    }
    assert.ok(url.endsWith('/moderations'));
    assert.deepEqual(body.input,[...Object.values(data.feedback),...data.activities]);
    return {ok:true,json:async()=>({results:Array.from({length:6},()=>({flagged:false}))})};
  };
  try{const result=await getGuidance();assert.equal(result.source,'openai');assert.equal(calls,2);}
  finally{global.fetch=original;delete process.env.OPENAI_API_KEY;delete process.env.AI_PROVIDER;}
});

test('default local provider uses Ollama, no OpenAI requests or credentials',async()=>{
  const original=global.fetch;
  delete process.env.AI_PROVIDER;
  delete process.env.OLLAMA_BASE_URL;
  delete process.env.OLLAMA_MODEL;
  process.env.OPENAI_API_KEY='should-not-be-used';
  let calls=0;
  const rows=Array.from({length:6},(_,i)=>({a:i+1,b:2,c:1,op:'+',op2:'none'}));
  global.fetch=async(url,opts)=>{
    calls++;
    assert.equal(url,'http://127.0.0.1:11434/api/chat');
    assert.equal(opts.headers.Authorization,undefined);
    const body=JSON.parse(opts.body);
    assert.equal(body.model,'qwen3:4b-instruct');
    assert.equal(body.stream,false);
    assert.equal(body.format.type,'object');
    const payload=body.format.properties.questions?{questions:rows}:{feedback:{practice:1,developing:0,confident:2},activities:[1,3,5]};
    return {ok:true,json:async()=>({done:true,done_reason:'stop',message:{content:JSON.stringify(payload)}})};
  };
  try {
    const q=await getQuestions(6,1);
    assert.equal(q.source,'ollama');
    assert.equal(q.questions.length,6);
    assert.equal(q.questions[0].source,'ollama');
    const guidance=await getGuidance();
    assert.equal(guidance.source,'ollama');
    assert.equal(guidance.activities.length,3);
    assert.equal(calls,2);
    assert.deepEqual(await getGuidance(),guidance);
    assert.equal(calls,2);
    global.fetch=async()=>{throw Error('offline');};
    assert.equal((await getQuestions(6,2)).source,'fallback');
  } finally {global.fetch=original;delete process.env.OPENAI_API_KEY;}
});
test('local model cannot inject arbitrary child-facing content or duplicate activity codes',()=>{
  assert.throws(()=>selectSafeGuidance({feedback:{practice:'malicious free text',developing:1,confident:2},activities:[0,1,2]}));
  assert.throws(()=>selectSafeGuidance({feedback:{practice:0,developing:1,confident:2},activities:[0,0,2]}));
  const result=selectSafeGuidance({feedback:{practice:0,developing:1,confident:2},activities:[0,1,2]});
  assert.ok(result.feedback.practice.startsWith('Good effort'));
  assert.equal(result.activities.length,3);
});
