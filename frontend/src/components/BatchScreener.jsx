import React, { useState } from 'react';
import { Files, Loader2 } from 'lucide-react';
import { screenBatchResumes } from '../services/api';

export default function BatchScreener({ onResults }) {
  const [files, setFiles] = useState([]);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!files.length || jobDescription.trim().length < 20) return;
    setError('');
    setLoading(true);
    try {
      const data = await screenBatchResumes(files, jobDescription);
      const completed = (data.results || []).filter((r) => r.status === 'completed');
      onResults(completed);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center gap-2">
        <Files className="h-5 w-5 text-brand-600" />
        <h3 className="text-sm font-semibold text-slate-900">
          Batch Screen &amp; Rank (Up to 10 PDF Resumes)
        </h3>
      </div>

      <input
        type="file"
        multiple
        accept=".pdf,application/pdf"
        onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 10))}
        className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
      />
      {files.length > 0 && (
        <p className="text-xs text-slate-500">
          Selected {files.length} resume(s): {files.map((f) => f.name).join(', ')}
        </p>
      )}

      <textarea
        rows={4}
        value={jobDescription}
        onChange={(e) => setJobDescription(e.target.value)}
        placeholder="Paste target job description to rank all uploaded candidates..."
        className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-brand-500 focus:outline-none"
      />

      {error && <p className="text-xs text-rose-600">{error}</p>}

      <button
        type="submit"
        disabled={!files.length || jobDescription.trim().length < 20 || loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Ranking Candidates...
          </>
        ) : (
          'Rank All Candidates'
        )}
      </button>
    </form>
  );
}
