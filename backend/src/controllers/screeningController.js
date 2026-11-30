const { extractTextFromPdf } = require('../services/pdfParser');
const { analyzeResume } = require('../services/resumeAnalyzer');
const historyStore = require('../services/historyStore');

function parseWeights(raw) {
  if (!raw) return null;
  try {
    const w = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return {
      skills: Number(w.skills) || 45,
      experience: Number(w.experience) || 25,
      projects: Number(w.projects) || 15,
      ats: Number(w.ats) || 15,
    };
  } catch {
    return null;
  }
}

function applyWeightedScore(analysis, weights) {
  if (!weights || !analysis.categoryScores) return analysis;
  const total = weights.skills + weights.experience + weights.projects + weights.ats;
  if (total <= 0) return analysis;
  const c = analysis.categoryScores;
  const weighted = Math.round(
    ((c.skillsMatch * weights.skills) +
      (c.experienceRelevance * weights.experience) +
      (c.projectImpact * weights.projects) +
      (c.atsReadiness * weights.ats)) / total
  );
  analysis.matchScore = Math.max(0, Math.min(100, weighted));
  if (analysis.matchScore >= 80) analysis.recommendation = 'Strong Match';
  else if (analysis.matchScore >= 65) analysis.recommendation = 'Good Match';
  else if (analysis.matchScore >= 45) analysis.recommendation = 'Partial Match';
  else analysis.recommendation = 'Low Match';
  return analysis;
}

async function screenSingleResume(req, res, next) {
  try {
    const { jobDescription, weights } = req.body;
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF resume.' });
    }
    if (!jobDescription || jobDescription.trim().length < 20) {
      return res.status(400).json({
        error: 'Please provide a job description (at least 20 characters).',
      });
    }

    const pdfData = await extractTextFromPdf(req.file.buffer);
    let analysis = await analyzeResume({
      resumeText: pdfData.text,
      jobDescription: jobDescription.trim(),
      fileName: req.file.originalname,
    });
    analysis = applyWeightedScore(analysis, parseWeights(weights));

    const record = {
      id: `scr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      fileName: req.file.originalname,
      metadata: {
        numPages: pdfData.numPages,
        wordCount: pdfData.wordCount,
        screenedAt: new Date().toISOString(),
      },
      analysis,
    };

    historyStore.addRecord(record);
    res.json(record);
  } catch (err) {
    next(err);
  }
}

async function screenBatchResumes(req, res, next) {
  try {
    const { jobDescription, weights } = req.body;
    const files = req.files || [];

    if (!files.length) {
      return res.status(400).json({ error: 'Please upload at least one PDF resume.' });
    }
    if (!jobDescription || jobDescription.trim().length < 20) {
      return res.status(400).json({
        error: 'Please provide a job description (at least 20 characters).',
      });
    }

    const parsedWeights = parseWeights(weights);

    const results = await Promise.all(
      files.map(async (file, idx) => {
        try {
          const pdfData = await extractTextFromPdf(file.buffer);
          let analysis = await analyzeResume({
            resumeText: pdfData.text,
            jobDescription: jobDescription.trim(),
            fileName: file.originalname,
          });
          analysis = applyWeightedScore(analysis, parsedWeights);
          const record = {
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
          historyStore.addRecord(record);
          return record;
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

function listHistory(_req, res) {
  res.json({ items: historyStore.readAll() });
}

function getHistoryItem(req, res) {
  const item = historyStore.getById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Screening record not found' });
  res.json(item);
}

function deleteHistoryItem(req, res) {
  const ok = historyStore.deleteById(req.params.id);
  if (!ok) return res.status(404).json({ error: 'Screening record not found' });
  res.status(204).send();
}

function getAnalytics(_req, res) {
  res.json(historyStore.getAnalytics());
}

module.exports = {
  screenSingleResume,
  screenBatchResumes,
  listHistory,
  getHistoryItem,
  deleteHistoryItem,
  getAnalytics,
};
