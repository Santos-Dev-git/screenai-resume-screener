import React from 'react';

const BADGE_STYLES = {
  'Strong Match': 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'Good Match': 'bg-blue-50 text-blue-700 ring-blue-200',
  'Partial Match': 'bg-amber-50 text-amber-700 ring-amber-200',
  'Low Match': 'bg-rose-50 text-rose-700 ring-rose-200',
};

export default function ScoreCard({ result }) {
  const { analysis, fileName, metadata } = result;
  const score = analysis.matchScore;
  const ringColor =
    score >= 80
      ? 'text-emerald-600'
      : score >= 65
      ? 'text-blue-600'
      : score >= 45
      ? 'text-amber-600'
      : 'text-rose-600';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-slate-900">
              {analysis.candidateName}
            </h2>
            <span
              className={`rounded-full px-3 py-0.5 text-xs font-semibold ring-1 ${
                BADGE_STYLES[analysis.recommendation] || BADGE_STYLES['Partial Match']
              }`}
            >
              {analysis.recommendation}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {fileName} • {metadata.numPages} page(s) • {metadata.wordCount} words
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Match Score
            </p>
            <p className={`text-3xl font-extrabold ${ringColor}`}>{score}%</p>
          </div>
        </div>
      </div>

      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-brand-600 transition-all duration-500"
          style={{ width: `${score}%` }}
        />
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-700">
        {analysis.summary}
      </p>
    </div>
  );
}
