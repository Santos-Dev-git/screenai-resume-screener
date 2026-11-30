import React from 'react';
import { Download, Mail, Github, Linkedin } from 'lucide-react';

const BADGE_STYLES = {
  'Strong Match': 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'Good Match': 'bg-blue-50 text-blue-700 ring-blue-200',
  'Partial Match': 'bg-amber-50 text-amber-700 ring-amber-200',
  'Low Match': 'bg-rose-50 text-rose-700 ring-rose-200',
};

export default function ScoreCard({ result }) {
  const { analysis, fileName, metadata } = result;
  const score = analysis.matchScore;
  const scores = analysis.categoryScores || {};
  const contact = analysis.extractedMetadata?.contact || {};

  const ringColor =
    score >= 80
      ? 'text-emerald-600'
      : score >= 65
      ? 'text-blue-600'
      : score >= 45
      ? 'text-amber-600'
      : 'text-rose-600';

  const exportJsonReport = () => {
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${analysis.candidateName.replace(/\s+/g, '_')}_screening.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const metrics = [
    { label: 'Skills Match', value: scores.skillsMatch ?? score },
    { label: 'Experience Fit', value: scores.experienceRelevance ?? score },
    { label: 'Project Impact', value: scores.projectImpact ?? score },
    { label: 'ATS Readiness', value: scores.atsReadiness ?? score },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-slate-900">{analysis.candidateName}</h2>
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
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
            {contact.email && (
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {contact.email}
              </span>
            )}
            {contact.github && (
              <span className="inline-flex items-center gap-1">
                <Github className="h-3.5 w-3.5 text-slate-400" />
                {contact.github}
              </span>
            )}
            {contact.linkedin && (
              <span className="inline-flex items-center gap-1">
                <Linkedin className="h-3.5 w-3.5 text-slate-400" />
                {contact.linkedin}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Overall Match
            </p>
            <p className={`text-3xl font-extrabold ${ringColor}`}>{score}%</p>
          </div>
          <button
            type="button"
            onClick={exportJsonReport}
            title="Download JSON Report"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-brand-600 transition-all duration-500"
          style={{ width: `${score}%` }}
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
            <p className="text-[11px] font-medium text-slate-500">{m.label}</p>
            <p className="mt-0.5 text-lg font-bold text-slate-900">{m.value}%</p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-700">{analysis.summary}</p>
    </div>
  );
}
