import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import UploadForm from './components/UploadForm';
import ScoreCard from './components/ScoreCard';
import SkillsBreakdown from './components/SkillsBreakdown';
import ExperienceReview from './components/ExperienceReview';
import CandidateHistory from './components/CandidateHistory';
import { checkHealth, screenResume } from './services/api';

export default function App() {
  const [health, setHealth] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentResult, setCurrentResult] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    checkHealth()
      .then(setHealth)
      .catch(() => setHealth(null));
  }, []);

  const handleScreen = async (file, jobDescription) => {
    setError('');
    setIsLoading(true);
    try {
      const result = await screenResume(file, jobDescription);
      setCurrentResult(result);
      setHistory((prev) => [result, ...prev]);
    } catch (err) {
      setError(err.message || 'Something went wrong while screening the resume.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar health={health} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Screen resumes faster with structured AI evaluations
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Upload a candidate PDF resume and paste your job description to get an instant match
            score, skill gap breakdown, and tailored interview questions.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <UploadForm onSubmit={handleScreen} isLoading={isLoading} />
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                {error}
              </div>
            )}
            <CandidateHistory history={history} onSelect={setCurrentResult} />
          </div>

          <div className="space-y-5 lg:col-span-7">
            {currentResult ? (
              <>
                <ScoreCard result={currentResult} />
                <SkillsBreakdown
                  matchedSkills={currentResult.analysis.matchedSkills}
                  missingSkills={currentResult.analysis.missingSkills}
                />
                <ExperienceReview analysis={currentResult.analysis} />
              </>
            ) : (
              <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="text-base font-semibold text-slate-800">
                  No screening report yet
                </p>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  Upload a PDF resume on the left and click &ldquo;Screen Candidate Resume&rdquo; to
                  generate an AI evaluation.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
