import React, {useEffect,useState} from 'react';
import {getLearningFeedback} from '../services/aiService';

const fallback = {
  practice:'Good effort! Try one problem at a time and check each step.',
  developing:'You are making progress. Review a tricky question and try a similar one.',
  confident:'Great practice! Explain how you found your answer and try another problem.'
};
export default function PersonalizedFeedback({percentage}) {
  const band = Number.isFinite(percentage) && percentage >= 80 ? 'confident' : percentage >= 50 ? 'developing' : 'practice';
  const [catalog,setCatalog] = useState(null);
  useEffect(()=>{
    let active=true;
    getLearningFeedback().then(data=>{if(active)setCatalog(data);}).catch(()=>{});
    return ()=>{active=false;};
  },[]);
  const text=catalog?.feedback?.[band] || fallback[band];
  return <section className="anvaya-learning-tip" aria-live="polite">
    <h3>Your learning tip</h3>
    <p>{text}</p>
    <small>{catalog?.source==='openai'?'AI-generated learning tip':['ollama','groq'].includes(catalog?.source)?'AI-selected learning tip':'Learning tip'}</small>
  </section>;
}
