const express = require('express');
const upload = require('../middleware/upload');
const {
  screenSingleResume,
  screenBatchResumes,
} = require('../controllers/screeningController');

const router = express.Router();

router.post('/screen', upload.single('resume'), screenSingleResume);
router.post('/screen/batch', upload.array('resumes', 10), screenBatchResumes);

module.exports = router;
