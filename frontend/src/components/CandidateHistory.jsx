import React from 'react';
import { Download } from 'lucide-react';

export default function CandidateHistory({ history, onSelect }) {
  if (!history.length) return null;

  const exportCsv = () => {
    const header = ['Candidate', 'File', 'Match Score', 'Recommendation', 'Matched Skills'];
    const rows = history.map((item) => [
      `"${item.analysis.candidateName}"`,
      `"${item.fileName}"`,
      item.analysis.matchScore,
      `"${item.analysis.recommendation}"`,
      `"${(item.analysis.matchedSkills || []).join('; ')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'screenai-candidates.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">
          Session Screening History ({history.length})
        </h3>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2 pr-4">Candidate</th>
              <th className="py-2 pr-4">Score</th>
              <th className="py-2 pr-4">Recommendation</th>
              <th className="py-2">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {history.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  {item.analysis.candidateName}
                </td>
                <td className="py-2.5 pr-4 font-semibold text-brand-600">
                  {item.analysis.matchScore}%
                </td>
                <td className="py-2.5 pr-4 text-slate-600">
                  {item.analysis.recommendation}
                </td>
                <td className="py-2.5">
                  <button
                    type="button"
                    onClick={() => onSelect(item)}
                    className="text-xs font-semibold text-brand-600 hover:underline"
                  >
                    View Report
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
