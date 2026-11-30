import React from 'react';
import { ThumbsUp, AlertCircle, MessageSquare } from 'lucide-react';

export default function ExperienceReview({ analysis }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <ThumbsUp className="h-4 w-4 text-brand-600" />
            Key Strengths
          </h3>
          <ul className="space-y-2 text-sm text-slate-700">
            {(analysis.strengths || []).map((item, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            Gaps & Areas to Probe
          </h3>
          <ul className="space-y-2 text-sm text-slate-700">
            {(analysis.gaps || []).map((item, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <MessageSquare className="h-4 w-4 text-brand-600" />
          Suggested Interview Questions
        </h3>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
          {(analysis.interviewQuestions || []).map((q, idx) => (
            <li key={idx}>{q}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
