// All AI calls are made in Express. Only the scoped AI session token reaches the browser.
async function request(path, options = {}) {
  const token = sessionStorage.getItem('anvayaAiToken');
  if (!token || !localStorage.getItem('userId')) throw new Error('Sign in again to use AI.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 125000);
  try {
    const res = await fetch((process.env.REACT_APP_API_URL || '') + '/api/ai' + path, {
      ...options, headers: {'Content-Type':'application/json',Authorization:'Bearer '+token},
      signal: controller.signal
    });
    if (!res.ok) throw new Error('AI feature unavailable. Sign in again or try later.');
    return await res.json();
  } finally {clearTimeout(timeout);}
}
export const getGeneratedQuestions = (age,level,batch=0) => request('/questions',{method:'POST',body:JSON.stringify({age:Number(age),level:Number(level),batch})});
export const getLearningFeedback = () => request('/feedback');
export const getTherapistReport = studentId => request('/report/'+encodeURIComponent(studentId));
