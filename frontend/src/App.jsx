import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import UploadForm from './components/UploadForm';
import BatchScreener from './components/BatchScreener';
import ScoreCard from './components/ScoreCard';
import SkillsBreakdown from './components/SkillsBreakdown';
import ExperienceReview from './components/ExperienceReview';
import CandidateHistory from './components/CandidateHistory';
import AnalyticsView from './components/AnalyticsView';
import {
  checkHealth,
  fetchAnalytics,
  fetchHistory,
  screenResume,
} from './services/api';

export default function App() {
  const [health, setHealth] = useState(null);
  const [mode, setMode] = useState('single');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentResult, setCurrentResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const syncBackendData = () => {
    fetchHistory()
      .then((d) => setHistory(d.items || []))
      .catch(() => {});
    fetchAnalytics()
      .then(setAnalytics)
      .catch(() => {});
  };

  useEffect(() => {
    checkHealth()
      .then(setHealth)
      .catch(() => setHealth(null));
    syncBackendData();
  }, []);

  const handleScreen = async (file, jobDescription) => {
    setError('');
    setIsLoading(true);
    try {
      const result = await screenResume(file, jobDescription);
      setCurrentResult(result);
      syncBackendData();
    } catch (err) {
      setError(err.message || 'Something went wrong while screening the resume.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBatchResults = (results) => {
    if (results.length) {
      setCurrentResult(results[0]);
      syncBackendData();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar health={health} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Screen resumes faster with structured AI evaluations
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Upload single or batch PDF resumes against a job description to get ATS match scores,
              4-dimension breakdowns, persistent candidate history, and hiring analytics.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            {[
              ['single', 'Single Resume'],
              ['batch', 'Batch Ranking'],
              ['analytics', 'Analytics'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  mode === key ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {mode === 'analytics' ? (
          <AnalyticsView analytics={analytics} />
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              {mode === 'single' ? (
                <UploadForm onSubmit={handleScreen} isLoading={isLoading} />
              ) : (
                <BatchScreener onResults={handleBatchResults} />
              )}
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
                  <p className="text-base font-semibold text-slate-800">No screening report yet</p>
                  <p className="mt-1 max-w-sm text-sm text-slate-500">
                    Upload a PDF resume on the left and click &ldquo;Screen Candidate Resume&rdquo;
                    to generate a structured AI evaluation.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
