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
  return <section style={{margin:'1rem 0',padding:'1rem',border:'1px solid #b3d2be',borderRadius:12,background:'#f0faf3',color:'#17422a'}} aria-live="polite">
    <h3 style={{marginTop:0,fontSize:'1.1rem'}}>Your learning tip</h3>
    <p style={{marginBottom:4}}>{text}</p>
    <small>{catalog?.source==='openai'?'AI-generated learning tip':['ollama','groq'].includes(catalog?.source)?'AI-selected learning tip':'Learning tip'}</small>
  </section>;
}
