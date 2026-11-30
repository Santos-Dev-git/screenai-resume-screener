/**
 * Extracts structured contact metadata, detected resume sections,
 * and readability/completeness heuristics from raw resume text.
 */
function extractResumeMetadata(text) {
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}/);
  const githubMatch = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);
  const linkedinMatch = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);

  const lower = text.toLowerCase();
  const sections = {
    summary: /\b(summary|objective|profile|about me)\b/.test(lower),
    education: /\b(education|university|college|b\.e\.|b\.tech|bachelor|master)\b/.test(lower),
    experience: /\b(experience|employment|internship|work history)\b/.test(lower),
    projects: /\b(projects|portfolio|key projects)\b/.test(lower),
    skills: /\b(skills|technical skills|technologies|tech stack)\b/.test(lower),
    achievements: /\b(achievements|awards|certifications|honors)\b/.test(lower),
  };

  const detectedSectionCount = Object.values(sections).filter(Boolean).length;
  const completenessScore = Math.round((detectedSectionCount / Object.keys(sections).length) * 100);

  return {
    contact: {
      email: emailMatch ? emailMatch[0] : null,
      phone: phoneMatch ? phoneMatch[0].trim() : null,
      github: githubMatch ? githubMatch[0] : null,
      linkedin: linkedinMatch ? linkedinMatch[0] : null,
    },
    sections,
    completenessScore,
  };
}

module.exports = {
  extractResumeMetadata,
};
