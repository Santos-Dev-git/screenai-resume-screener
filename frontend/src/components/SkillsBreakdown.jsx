import React from 'react';
import { Check, AlertTriangle } from 'lucide-react';

export default function SkillsBreakdown({ matchedSkills = [], missingSkills = [] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-700">
          <Check className="h-4 w-4" />
          Matched Skills ({matchedSkills.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {matchedSkills.length ? (
            matchedSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200"
              >
                {skill}
              </span>
            ))
          ) : (
            <p className="text-xs text-slate-500">No explicit skill matches found.</p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-rose-700">
          <AlertTriangle className="h-4 w-4" />
          Missing / Gap Skills ({missingSkills.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {missingSkills.length ? (
            missingSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-800 ring-1 ring-rose-200"
              >
                {skill}
              </span>
            ))
          ) : (
            <p className="text-xs text-slate-500">All listed JD skills are covered.</p>
          )}
        </div>
      </div>
    </div>
  );
}
