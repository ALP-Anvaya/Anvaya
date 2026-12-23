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
  const show = (title,items) => (
    <section className="ai-report-activity">
      <h4>{title}</h4>
      {items.length===0 ? <p>No recorded activity in the past 30 days.</p> : (
        <ul className="ai-report-activity-list">
          {items.map(item=>(
            <li key={item.activity}>
              <strong>{item.activity}</strong>
              <dl className="ai-report-metrics">
                <div><dt>Plays</dt><dd>{item.plays}</dd></div>
                <div><dt>Average score</dt><dd>{item.averageScore}</dd></div>
                <div><dt>Time</dt><dd>{Math.round(item.totalSeconds/60)} min</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
  return <section className="section-card ai-therapist-report">
    <div className="ai-report-header">
      <div>
        <h3>AI-assisted learning report</h3>
        <p>Review the last 30 days of learning activity together with suggested practice ideas. This is an educational draft, not a diagnosis or treatment plan.</p>
      </div>
      <button type="button" className="save-btn" onClick={generate} disabled={loading || !studentId}>{loading?'Preparing report…':'Generate report'}</button>
    </div>
    {error && <p role="alert" className="ai-report-error">{error}</p>}
    {report && <div aria-live="polite" className="ai-report-content">
      <div className="ai-report-grid">
        {show('Quiz activity',report.quizzes)}
        {show('Game activity',report.games)}
      </div>
      <section className="ai-report-ideas">
        <h4>{report.source==='openai'?'AI-generated practice ideas':['ollama','groq'].includes(report.source)?'AI-selected practice ideas':'Suggested practice ideas'}</h4>
        <ul>{report.practiceIdeas.map((idea,i)=><li key={i}>{idea}</li>)}</ul>
      </section>
      <p className="ai-report-review"><strong>Therapist review required.</strong> Scores are reported in original activity units; they are not compared across games. Nothing is automatically saved or assigned.</p>
    </div>}
  </section>;
}
