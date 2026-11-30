const test = require('node:test');
const assert = require('node:assert/strict');
const { extractResumeMetadata } = require('../src/services/sectionExtractor');
const { analyzeResume } = require('../src/services/resumeAnalyzer');

const SAMPLE_RESUME = `
SANTHOSH S
Chennai, India | santosxn1906@gmail.com | github.com/Santos-Dev-git | linkedin.com/in/santhosh-s-01a865310
SUMMARY
Final-year Computer Science student with experience in React, Node.js, Express, Java, Spring Boot, MySQL, and Python.
EDUCATION
Rajalakshmi Institute of Technology — B.E. Computer Science and Engineering
EXPERIENCE
Data Science Intern — Built scikit-learn models and data dashboards.
PROJECTS
ScreenAI — Built full-stack web app with React, Vite, Tailwind, Node.js, Express, and OpenAI API.
TECHNICAL SKILLS
Java, Python, JavaScript, SQL, React, Node.js, Express, Spring Boot, MySQL, Git
ACHIEVEMENTS
Solved 100+ LeetCode problems.
`;

const SAMPLE_JD = `
Hiring a Full-Stack SDE skilled in React, Node.js, Express, Tailwind, SQL, Git, and Docker.
`;

test('extractResumeMetadata detects contact details and standard ATS sections', () => {
  const meta = extractResumeMetadata(SAMPLE_RESUME);
  assert.equal(meta.contact.email, 'santosxn1906@gmail.com');
  assert.match(meta.contact.github, /github\.com\/Santos-Dev-git/i);
  assert.equal(meta.sections.education, true);
  assert.equal(meta.sections.projects, true);
  assert.equal(meta.sections.skills, true);
  assert.ok(meta.completenessScore >= 80);
});

test('analyzeResume returns structured fallback analysis when OPENAI_API_KEY is unset', async () => {
  const prevKey = process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  try {
    const result = await analyzeResume({
      resumeText: SAMPLE_RESUME,
      jobDescription: SAMPLE_JD,
      fileName: 'Santhosh_Resume.pdf',
    });
    assert.equal(result.mode, 'fallback');
    assert.ok(result.matchScore >= 50 && result.matchScore <= 100);
    assert.ok(result.matchedSkills.includes('react'));
    assert.ok(result.matchedSkills.includes('node.js'));
    assert.ok(result.missingSkills.includes('docker'));
    assert.ok(result.categoryScores.skillsMatch > 0);
    assert.equal(result.interviewQuestions.length, 3);
  } finally {
    if (prevKey) process.env.OPENAI_API_KEY = prevKey;
  }
});
