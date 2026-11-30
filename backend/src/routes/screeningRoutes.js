const express = require('express');
const rateLimit = require('express-rate-limit');
const upload = require('../middleware/upload');
const {
  screenSingleResume,
  screenBatchResumes,
  listHistory,
  getHistoryItem,
  deleteHistoryItem,
  getAnalytics,
} = require('../controllers/screeningController');

const router = express.Router();

const screeningLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many screening requests. Please try again in a few minutes.' },
});

router.post('/screen', screeningLimiter, upload.single('resume'), screenSingleResume);
router.post('/screen/batch', screeningLimiter, upload.array('resumes', 10), screenBatchResumes);
router.get('/history', listHistory);
router.get('/history/:id', getHistoryItem);
router.delete('/history/:id', deleteHistoryItem);
router.get('/analytics', getAnalytics);

module.exports = router;
