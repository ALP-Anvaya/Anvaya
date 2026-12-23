const {createHmac, timingSafeEqual} = require('node:crypto');
const validRole = role => ['student','therapist'].includes(role);
const validId = id => typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id);
function secret() {
  const s = process.env.AI_SESSION_SECRET;
  return typeof s === 'string' && s.length >= 32 ? s : null;
}
function issueAiToken(id,role,now=Date.now()) {
  const key=secret(), sub=String(id);
  if (!key || !validRole(role) || !validId(sub)) return undefined;
  const payload=Buffer.from(JSON.stringify({sub,role,exp:Math.floor(now/1000)+3600,aud:'anvaya-ai'})).toString('base64url');
  return payload+'.'+createHmac('sha256',key).update(payload).digest('base64url');
}
function verifyAiToken(token,now=Date.now()) {
  const key=secret();
  if (!key || typeof token!=='string' || token.length>1024) return null;
  const [payload,signature,...rest]=token.split('.');
  if(!payload || !signature || rest.length) return null;
  const expected=createHmac('sha256',key).update(payload).digest();
  let actual;
  try{actual=Buffer.from(signature,'base64url');}catch{return null;}
  if(actual.length!==expected.length || !timingSafeEqual(actual,expected)) return null;
  try {
    const data=JSON.parse(Buffer.from(payload,'base64url').toString('utf8'));
    if(data.aud!=='anvaya-ai' || !validId(data.sub) || !validRole(data.role) || !Number.isInteger(data.exp) || data.exp<=Math.floor(now/1000)) return null;
    return data;
  } catch{return null;}
}
function requireAiSession(req,res,next) {
  const token = /^Bearer (.+)$/.exec(req.headers.authorization || '')?.[1];
  const session = verifyAiToken(token);
  if(!session) return res.status(401).json({message:'Sign in again to use AI features.'});
  req.aiSession=session;
  next();
}
// Bounded process-local rate limit; add shared gateway throttling when scaling.
let epoch=0, requests=0;
const perUser=new Map();
function limitAiRequests(req,res,next) {
  const minute=Math.floor(Date.now()/60000);
  if(minute!==epoch){epoch=minute;requests=0;perUser.clear();}
  const id=req.aiSession.sub, count=perUser.get(id)||0;
  if(requests>=120 || count>=20) return res.status(429).json({message:'Please try again in a minute.'});
  requests++;perUser.set(id,count+1);next();
}
module.exports={issueAiToken,verifyAiToken,requireAiSession,limitAiRequests};
