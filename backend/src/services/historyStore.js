const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../../data');
const STORE_PATH = path.join(DATA_DIR, 'screenings.json');
const MAX_RECORDS = 200;

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, '[]', 'utf-8');
  }
}

function readAll() {
  ensureStore();
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(records) {
  ensureStore();
  fs.writeFileSync(STORE_PATH, JSON.stringify(records.slice(0, MAX_RECORDS), null, 2), 'utf-8');
}

function addRecord(record) {
  const all = readAll();
  all.unshift(record);
  writeAll(all);
  return record;
}

function getById(id) {
  return readAll().find((r) => r.id === id) || null;
}

function deleteById(id) {
  const all = readAll();
  const next = all.filter((r) => r.id !== id);
  if (next.length === all.length) return false;
  writeAll(next);
  return true;
}

function getAnalytics() {
  const all = readAll();
  if (!all.length) {
    return {
      totalScreened: 0,
      averageScore: 0,
      recommendationCounts: { 'Strong Match': 0, 'Good Match': 0, 'Partial Match': 0, 'Low Match': 0 },
      topMissingSkills: [],
      topMatchedSkills: [],
    };
  }

  let scoreSum = 0;
  const recCounts = { 'Strong Match': 0, 'Good Match': 0, 'Partial Match': 0, 'Low Match': 0 };
  const missingFreq = {};
  const matchedFreq = {};

  for (const item of all) {
    const a = item.analysis || {};
    scoreSum += Number(a.matchScore || 0);
    if (recCounts[a.recommendation] !== undefined) {
      recCounts[a.recommendation] += 1;
    }
    for (const s of a.missingSkills || []) {
      missingFreq[s] = (missingFreq[s] || 0) + 1;
    }
    for (const s of a.matchedSkills || []) {
      matchedFreq[s] = (matchedFreq[s] || 0) + 1;
    }
  }

  const sortTop = (obj) =>
    Object.entries(obj)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([skill, count]) => ({ skill, count }));

  return {
    totalScreened: all.length,
    averageScore: Math.round(scoreSum / all.length),
    recommendationCounts: recCounts,
    topMissingSkills: sortTop(missingFreq),
    topMatchedSkills: sortTop(matchedFreq),
  };
}

module.exports = {
  readAll,
  addRecord,
  getById,
  deleteById,
  getAnalytics,
};
