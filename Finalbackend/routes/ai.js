const router = require('express').Router();
const {requireAiSession,limitAiRequests}=require('../middleware/aiSession');
const controller=require('../controllers/aiController');
router.use(requireAiSession,limitAiRequests);
router.post('/questions',controller.questions);
router.get('/feedback',controller.feedback);
router.get('/report/:studentId',controller.report);
module.exports=router;
