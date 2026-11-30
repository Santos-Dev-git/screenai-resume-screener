const { getOpenAIClient, DEFAULT_MODEL } = require('../config/openai');
const { extractResumeMetadata } = require('./sectionExtractor');

const SYSTEM_PROMPT = `You are an expert technical recruiter and ATS resume screener.
Evaluate the candidate's resume objectively against the provided job description.
Return ONLY valid JSON matching this exact schema:
{
  "candidateName": "string (extracted from resume or 'Unknown Candidate')",
  "matchScore": 0-100 integer,
  "categoryScores": {
    "skillsMatch": 0-100 integer,
    "experienceRelevance": 0-100 integer,
    "projectImpact": 0-100 integer,
    "atsReadiness": 0-100 integer
  },
  "recommendation": "Strong Match" | "Good Match" | "Partial Match" | "Low Match",
  "summary": "2-3 sentence executive summary of candidate fit",
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2"],
  "strengths": ["concise bullet 1", "concise bullet 2"],
  "gaps": ["concise gap 1", "concise gap 2"],
  "experienceHighlight": "1-2 sentence assessment of relevant experience and projects",
  "interviewQuestions": ["targeted technical question 1", "targeted technical question 2", "targeted question 3"]
}`;

const COMMON_TECH_SKILLS = [
  'javascript', 'typescript', 'python', 'java', 'c++', 'sql', 'react', 'node.js',
  'express', 'spring boot', 'flask', 'django', 'tailwind', 'vite', 'mysql',
  'postgresql', 'mongodb', 'docker', 'kubernetes', 'aws', 'git', 'rest', 'jwt',
  'machine learning', 'scikit-learn', 'pandas', 'numpy', 'html', 'css', 'graphql',
  'redis', 'next.js', 'ci/cd', 'linux', 'microservices', 'agile', 'figma', 'openai'
];

function heuristicFallbackAnalysis(resumeText, jobDescription, fileName) {
  const resumeLower = resumeText.toLowerCase();
  const jdLower = jobDescription.toLowerCase();
  const extracted = extractResumeMetadata(resumeText);

  const jdSkills = COMMON_TECH_SKILLS.filter((skill) => jdLower.includes(skill));
  const matchedSkills = jdSkills.filter((skill) => resumeLower.includes(skill));
  const missingSkills = jdSkills.filter((skill) => !resumeLower.includes(skill));

  const skillsRatio = jdSkills.length > 0 ? matchedSkills.length / jdSkills.length : 0.65;
  const skillsMatch = Math.min(100, Math.max(20, Math.round(skillsRatio * 100)));
  const experienceRelevance = extracted.sections.experience ? Math.min(95, skillsMatch + 8) : Math.max(40, skillsMatch - 10);
  const projectImpact = extracted.sections.projects ? Math.min(96, skillsMatch + 10) : 55;
  const atsReadiness = Math.max(45, extracted.completenessScore);

  const matchScore = Math.min(
    98,
    Math.max(25, Math.round(skillsMatch * 0.45 + experienceRelevance * 0.25 + projectImpact * 0.15 + atsReadiness * 0.15))
  );

  let recommendation = 'Low Match';
  if (matchScore >= 80) recommendation = 'Strong Match';
  else if (matchScore >= 65) recommendation = 'Good Match';
  else if (matchScore >= 45) recommendation = 'Partial Match';

  const firstLine = resumeText.split('\n').map((l) => l.trim()).find(Boolean) || fileName;
  const candidateName = firstLine.length <= 45 ? firstLine : fileName.replace(/\.pdf$/i, '');

  return {
    candidateName,
    matchScore,
    categoryScores: {
      skillsMatch,
      experienceRelevance,
      projectImpact,
      atsReadiness,
    },
    recommendation,
    summary: `Screening completed in local heuristic mode (set OPENAI_API_KEY for full LLM evaluation). Matched ${matchedSkills.length} of ${jdSkills.length || 'detected'} core skills with ${atsReadiness}% ATS section completeness.`,
    matchedSkills: matchedSkills.length ? matchedSkills : ['General software engineering'],
    missingSkills,
    strengths: [
      `Demonstrates familiarity with ${matchedSkills.slice(0, 4).join(', ') || 'core software fundamentals'}.`,
      `Resume includes ${Object.values(extracted.sections).filter(Boolean).length} of 6 standard ATS sections.`,
    ],
    gaps: missingSkills.length
      ? [`Job description emphasizes ${missingSkills.slice(0, 4).join(', ')} which were not found explicitly.`]
      : ['No major keyword gaps detected against the supplied job description.'],
    experienceHighlight:
      'Review candidate project ownership, system design decisions, and production debugging depth during technical interviews.',
    interviewQuestions: [
      'Walk through the architecture and key trade-offs of your most complex full-stack or ML project.',
      `How would you ramp up on ${missingSkills[0] || 'production observability and scaling'} in your first 30 days?`,
      'Describe a challenging performance bottleneck or production bug you diagnosed and fixed.',
    ],
    extractedMetadata: extracted,
    mode: 'fallback',
  };
}

async function analyzeResume({ resumeText, jobDescription, fileName }) {
  const openai = getOpenAIClient();
  const extracted = extractResumeMetadata(resumeText);

  if (!openai) {
    return heuristicFallbackAnalysis(resumeText, jobDescription, fileName);
  }

  const userPrompt = `JOB DESCRIPTION:
${jobDescription.slice(0, 6000)}

CANDIDATE RESUME (${fileName}):
${resumeText.slice(0, 12000)}`;

  const completion = await openai.chat.completions.create({
    model: DEFAULT_MODEL,
    temperature: 0.2,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
  });

  const rawContent = completion.choices?.[0]?.message?.content;
  if (!rawContent) {
    throw new Error('OpenAI returned an empty response.');
  }

  const parsed = JSON.parse(rawContent);
  const matchScore = Math.max(0, Math.min(100, Number(parsed.matchScore) || 0));

  return {
    candidateName: parsed.candidateName || fileName.replace(/\.pdf$/i, ''),
    matchScore,
    categoryScores: parsed.categoryScores || {
      skillsMatch: matchScore,
      experienceRelevance: matchScore,
      projectImpact: matchScore,
      atsReadiness: extracted.completenessScore,
    },
    recommendation: parsed.recommendation || 'Partial Match',
    summary: parsed.summary || '',
    matchedSkills: Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills : [],
    missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : [],
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    gaps: Array.isArray(parsed.gaps) ? parsed.gaps : [],
    experienceHighlight: parsed.experienceHighlight || '',
    interviewQuestions: Array.isArray(parsed.interviewQuestions) ? parsed.interviewQuestions : [],
    extractedMetadata: extracted,
    mode: 'openai',
    model: DEFAULT_MODEL,
  };
}

module.exports = {
  analyzeResume,
  heuristicFallbackAnalysis,
};
