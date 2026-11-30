import React from 'react';
import { BarChart3, Users, Award } from 'lucide-react';

export default function AnalyticsView({ analytics }) {
  if (!analytics) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Screen at least one candidate to populate analytics.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-500">
            <Users className="h-4 w-4 text-brand-600" />
            Total Screened
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{analytics.totalScreened}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-500">
            <BarChart3 className="h-4 w-4 text-emerald-600" />
            Average Match Score
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">{analytics.averageScore}%</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-500">
            <Award className="h-4 w-4 text-blue-600" />
            Strong Matches
          </div>
          <p className="mt-2 text-3xl font-extrabold text-blue-600">
            {analytics.recommendationCounts?.['Strong Match'] || 0}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-slate-900">Most Frequent Matched Skills</h3>
          <div className="flex flex-wrap gap-2">
            {(analytics.topMatchedSkills || []).length ? (
              analytics.topMatchedSkills.map((item) => (
                <span key={item.skill} className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  {item.skill} ({item.count})
                </span>
              ))
            ) : (
              <p className="text-xs text-slate-500">No data yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-slate-900">Top Skill Gaps Across Candidates</h3>
          <div className="flex flex-wrap gap-2">
            {(analytics.topMissingSkills || []).length ? (
              analytics.topMissingSkills.map((item) => (
                <span key={item.skill} className="rounded-lg bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800">
                  {item.skill} ({item.count})
                </span>
              ))
            ) : (
              <p className="text-xs text-slate-500">No gaps recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
