const express = require('express');
const router = express.Router();

const roadmapController = require('../controllers/roadmapController');
const chatController = require('../controllers/chatController');
const assessmentController = require('../controllers/assessmentController');

router.post('/roadmap/generate', roadmapController.generatePath);
router.post('/roadmap/adapt', roadmapController.adaptPath);
router.post('/chat', chatController.chat);

router.post('/assessment/generate', assessmentController.generateQuiz);
router.post('/assessment/evaluate', assessmentController.evaluateAndGenerateRoadmap);
router.post('/practice/generate', assessmentController.generatePracticeProblem);

module.exports = router;
