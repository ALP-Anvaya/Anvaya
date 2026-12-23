const mongoose = require('mongoose');
const Student = require('../models/student');
const Therapist = require('../models/therapist');
const QuizResult = require('../models/QuizResult');
const GameResult = require('../models/GameResult');
const {curriculum,validQuestionBatch,getQuestions,getGuidance} = require('../services/openaiService');
exports.questions = async (req,res) => {
  const {age,level,batch=0}=req.body || {};
  if(!curriculum(age,level)||!validQuestionBatch(batch)) return res.status(400).json({message:'Choose a supported curriculum age and level.'});
  try {return res.json(await getQuestions(age,level,batch));}
  catch{return res.status(503).json({message:'Question generation is unavailable.'});}
};
exports.feedback = async (req,res) => {
  const guidance=await getGuidance();
  return res.json({feedback:guidance.feedback,source:guidance.source});
};
async function activitySummary(Model, studentId, field) {
  const rows=await Model.aggregate([
    {$match:{student_id:new mongoose.Types.ObjectId(studentId),date:{$gte:new Date(Date.now()-30*24*60*60*1000)}}},
    {$group:{_id:'$'+field,plays:{$sum:1},averageScore:{$avg:'$score'},totalSeconds:{$sum:{$ifNull:['$timeTaken',0]}}}},
    {$sort:{_id:1}},{$limit:50}
  ]);
  return rows.map(r=>({activity:r._id || 'Unnamed activity',plays:r.plays,averageScore:Number(r.averageScore?.toFixed(2) || 0),totalSeconds:r.totalSeconds}));
}
exports.report = async (req,res) => {
  const {studentId}=req.params;
  if(req.aiSession.role!=='therapist') return res.status(403).json({message:'Therapist access required.'});
  if(!mongoose.Types.ObjectId.isValid(studentId)) return res.status(400).json({message:'Invalid student ID.'});
  try {
    const therapist=await Therapist.findOne({_id:req.aiSession.sub,approved:true}).select('_id studentsAssigned').lean();
    if(!therapist) return res.status(403).json({message:'Approved therapist access required.'});
    const assigned=therapist.studentsAssigned?.some(id=>String(id)===studentId);
    const student=await Student.exists(assigned?{_id:studentId}:{_id:studentId,registeredBy:therapist._id});
    if(!student) return res.status(403).json({message:'Student is not assigned to this therapist.'});
    const [quizzes,games,guidance]=await Promise.all([
      activitySummary(QuizResult,studentId,'quizName'),
      activitySummary(GameResult,studentId,'gameName'),
      getGuidance()
    ]);
    // Individual scores stay in Anvaya. Only generic activity suggestions come from AI.
    return res.json({periodDays:30,quizzes,games,practiceIdeas:guidance.activities,source:guidance.source,reviewRequired:true});
  } catch{return res.status(503).json({message:'Report is temporarily unavailable.'});}
};
