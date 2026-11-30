const { extractTextFromPdf } = require('../services/pdfParser');
const { analyzeResume } = require('../services/resumeAnalyzer');

async function screenSingleResume(req, res, next) {
  try {
    const { jobDescription } = req.body;
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF resume.' });
    }
    if (!jobDescription || jobDescription.trim().length < 20) {
      return res.status(400).json({
        error: 'Please provide a job description (at least 20 characters).',
      });
    }

    const pdfData = await extractTextFromPdf(req.file.buffer);
    const analysis = await analyzeResume({
      resumeText: pdfData.text,
      jobDescription: jobDescription.trim(),
      fileName: req.file.originalname,
    });

    res.json({
      id: `scr_${Date.now()}`,
      fileName: req.file.originalname,
      metadata: {
        numPages: pdfData.numPages,
        wordCount: pdfData.wordCount,
        screenedAt: new Date().toISOString(),
      },
      analysis,
    });
  } catch (err) {
    next(err);
  }
}

async function screenBatchResumes(req, res, next) {
  try {
    const { jobDescription } = req.body;
    const files = req.files || [];

    if (!files.length) {
      return res.status(400).json({ error: 'Please upload at least one PDF resume.' });
    }
    if (!jobDescription || jobDescription.trim().length < 20) {
      return res.status(400).json({
        error: 'Please provide a job description (at least 20 characters).',
      });
    }

    const results = await Promise.all(
      files.map(async (file, idx) => {
        try {
          const pdfData = await extractTextFromPdf(file.buffer);
          const analysis = await analyzeResume({
            resumeText: pdfData.text,
            jobDescription: jobDescription.trim(),
            fileName: file.originalname,
          });
          return {
            id: `scr_${Date.now()}_${idx}`,
            fileName: file.originalname,
            status: 'completed',
            metadata: {
              numPages: pdfData.numPages,
              wordCount: pdfData.wordCount,
              screenedAt: new Date().toISOString(),
            },
            analysis,
          };
        } catch (fileErr) {
          return {
            id: `scr_${Date.now()}_${idx}`,
            fileName: file.originalname,
            status: 'failed',
            error: fileErr.message,
          };
        }
      })
    );

    results.sort((a, b) => (b.analysis?.matchScore || -1) - (a.analysis?.matchScore || -1));
    res.json({ count: results.length, results });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  screenSingleResume,
  screenBatchResumes,
};
