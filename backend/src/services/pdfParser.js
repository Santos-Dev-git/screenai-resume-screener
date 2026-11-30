const pdfParse = require('pdf-parse');

/**
 * Extracts and normalizes text from a PDF buffer.
 * @param {Buffer} buffer
 * @returns {Promise<{ text: string, numPages: number, wordCount: number }>}
 */
async function extractTextFromPdf(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer)) {
    const err = new Error('Invalid PDF file buffer.');
    err.statusCode = 400;
    throw err;
  }

  const parsed = await pdfParse(buffer);
  const cleanedText = (parsed.text || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!cleanedText || cleanedText.length < 30) {
    const err = new Error(
      'Could not extract readable text from the PDF. Please upload a text-based PDF resume.'
    );
    err.statusCode = 422;
    throw err;
  }

  const wordCount = cleanedText.split(/\s+/).filter(Boolean).length;

  return {
    text: cleanedText,
    numPages: parsed.numpages || 1,
    wordCount,
  };
}

module.exports = {
  extractTextFromPdf,
};
