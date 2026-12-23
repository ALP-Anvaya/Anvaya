import test from 'node:test';
import assert from 'node:assert/strict';
import {createQuizQuestionPool} from '../src/services/quizQuestionPool.js';

const row = (question, answer, source='groq') => ({question,answer,source});
const batch = (...questions) => ({source:'groq',questions});

test('first question waits for the AI API rather than returning a saved question', async () => {
  let resolve, calls=0, completed=false;
  const pool=createQuizQuestionPool(() => {calls++; return new Promise(r=>{resolve=r;});});
  const request=pool.take(10,1).then(q=>{completed=true; return q;});
  await Promise.resolve();
  assert.equal(calls,1);
  assert.equal(completed,false);
  resolve(batch(row('3 + 2 = ?',5)));
  assert.deepEqual(await request,row('3 + 2 = ?',5));
});

test('uses distinct AI questions from the same batch', async () => {
  let calls=0;
  const pool=createQuizQuestionPool(async()=>{calls++;return batch(row('3 + 2 = ?',5),row('4 + 2 = ?',6));});
  assert.equal((await pool.take(10,1)).answer,5);
  assert.equal((await pool.take(10,1)).answer,6);
  assert.equal(calls,1);
  await assert.rejects(pool.take(10,1),/No unused AI/);
});

test('coalesces concurrent first loads and a stale invocation does not consume question one', async () => {
  let resolve,calls=0,active=true;
  const pool=createQuizQuestionPool(()=>{calls++;return new Promise(r=>{resolve=r;});});
  const stale=pool.take(10,1,()=>active);
  active=false;
  const current=pool.take(10,1);
  await Promise.resolve();
  resolve(batch(row('3 + 2 = ?',5)));
  assert.equal(await stale,null);
  assert.equal((await current).answer,5);
  assert.equal(calls,1);
});

test('fallback response and mismatched provider are never presented as AI',async()=>{
  let calls=0;
  const pool=createQuizQuestionPool(async()=>{
    calls++;
    if(calls===1)return {source:'fallback',questions:[]};
    if(calls===2)return batch(row('3 + 2 = ?',5,'saved'));
    return batch(row('3 + 2 = ?',5));
  });
  await assert.rejects(pool.take(10,1),/No unused AI/);
  await assert.rejects(pool.take(10,1),/No unused AI/);
  assert.equal((await pool.take(10,1)).source,'groq');
});

test('failed network request can be retried',async()=>{
  let calls=0;
  const pool=createQuizQuestionPool(async()=>{
    if(++calls===1)throw new Error('network');
    return batch(row('1 + 1 = ?',2));
  });
  await assert.rejects(pool.take(10,1),/network/);
  assert.equal((await pool.take(10,1)).answer,2);
});

test('difficulty levels use separate batches without reusing displayed questions',async()=>{
  const pool=createQuizQuestionPool(async(age,level)=>batch(row('2 + 2 = ?',4),row(level===1?'1 + 1 = ?':'3 + 3 = ?',level===1?2:6)));
  assert.equal((await pool.take(10,1)).answer,4);
  assert.equal((await pool.take(10,3)).answer,6);
  assert.equal((await pool.take(10,1)).answer,2);
});

test('one-question batches replenish with a new index when exhausted', async()=>{
  const calls=[];
  const pool=createQuizQuestionPool(async(age,level,index)=>{
    calls.push(index);
    return batch(row(index===0?'9 + 3 = ?':'8 - 3 = ?',index===0?12:5));
  });
  assert.equal((await pool.take(10,1)).answer,12);
  assert.equal((await pool.take(10,1)).answer,5);
  assert.deepEqual(calls,[0,1]);
});
test('failed batch preserves the index for retry',async()=>{
  const calls=[];
  const pool=createQuizQuestionPool(async(age,level,index)=>{
    calls.push(index);
    return calls.length===1?{source:'fallback',questions:[]}:batch(row('9 + 3 = ?',12));
  });
  await assert.rejects(pool.take(10,1),/No unused AI/);
  assert.equal((await pool.take(10,1)).answer,12);
  assert.deepEqual(calls,[0,0]);
});
test('batch limit is bounded even when each response has just one question',async()=>{
  let calls=0;
  const pool=createQuizQuestionPool(async(age,level,index)=>{
    calls++;
    return batch(row((index+1)+' + 1 = ?',index+2));
  });
  for(let i=0;i<12;i++)await pool.take(10,1);
  await assert.rejects(pool.take(10,1),/AI batch limit/);
  assert.equal(calls,12);
});
