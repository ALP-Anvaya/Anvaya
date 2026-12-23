import React,{useEffect,useState} from 'react';
import {getTherapistReport} from '../services/aiService';

export default function AiTherapistReport({studentId}) {
  const [report,setReport]=useState(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  useEffect(()=>{setReport(null);setError('');setLoading(false);},[studentId]);
  async function generate(){
    setLoading(true);setError('');setReport(null);
    try{setReport(await getTherapistReport(studentId));}
    catch{setError('Could not generate the report. Sign in as the assigned therapist or try again.');}
    finally{setLoading(false);}
  }
  const show = (title,items) => <div>
    <h4>{title}</h4>
    {items.length===0 ? <p>No recorded activity in the past 30 days.</p> : <ul>{items.map(item=><li key={item.activity}><strong>{item.activity}</strong>: {item.plays} plays, average recorded score {item.averageScore}, {Math.round(item.totalSeconds/60)} min total.</li>)}</ul>}
  </div>;
  return <section className="section-card">
    <h3>AI-assisted learning report</h3>
    <p>Review the last 30 days of learning activity together with suggested practice ideas. This is an educational draft, not a diagnosis or treatment plan.</p>
    <button className="save-btn" onClick={generate} disabled={loading || !studentId}>{loading?'Preparing report…':'Generate report'}</button>
    {error && <p role="alert">{error}</p>}
    {report && <div aria-live="polite" style={{marginTop:16}}>
      {show('Quiz activity',report.quizzes)}
      {show('Game activity',report.games)}
      <h4>{report.source==='openai'?'AI-generated practice ideas':['ollama','groq'].includes(report.source)?'AI-selected practice ideas':'Suggested practice ideas'}</h4>
      <ul>{report.practiceIdeas.map((idea,i)=><li key={i}>{idea}</li>)}</ul>
      <p><strong>Therapist review required.</strong> Scores are reported in original activity units; they are not compared across games. Nothing is automatically saved or assigned.</p>
    </div>}
  </section>;
}
