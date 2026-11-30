import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, X, Loader2 } from 'lucide-react';

const SAMPLE_JDS = {
  'Full-Stack SDE': `We are seeking a Software Development Engineer with strong experience in React, Node.js, Express, REST APIs, and SQL databases (MySQL/PostgreSQL). Familiarity with Tailwind CSS, Git, JWT authentication, and cloud deployment is a plus.`,
  'Backend Java SDE': `Looking for a Backend Engineer proficient in Java, Spring Boot, RESTful API design, MySQL, JWT security, and data structures & algorithms. Experience with React and microservices is a strong advantage.`,
  'ML / Data Engineer': `Hiring an Applied ML Engineer skilled in Python, scikit-learn, Flask, Pandas, feature engineering, model evaluation, and deploying ML models as REST APIs.`,
};

export default function UploadForm({ onSubmit, isLoading }) {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState(SAMPLE_JDS['Full-Stack SDE']);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleFileChange = (selectedFile) => {
    if (selectedFile && selectedFile.name.toLowerCase().endsWith('.pdf')) {
      setFile(selectedFile);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file || !jobDescription.trim()) return;
    onSubmit(file, jobDescription);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="mb-5">
        <label className="mb-2 block text-sm font-semibold text-slate-800">
          1. Upload Candidate Resume (PDF)
        </label>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
            dragActive
              ? 'border-brand-500 bg-brand-50'
              : 'border-slate-300 bg-slate-50/60 hover:border-brand-500 hover:bg-slate-50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
          {file ? (
            <div className="flex items-center gap-3 rounded-lg bg-white px-4 py-2.5 shadow-sm ring-1 ring-slate-200">
              <FileText className="h-5 w-5 text-brand-600" />
              <div className="text-left">
                <p className="text-sm font-medium text-slate-900">{file.name}</p>
                <p className="text-xs text-slate-500">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                }}
                className="ml-2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <UploadCloud className="mb-2 h-8 w-8 text-slate-400" />
              <p className="text-sm font-medium text-slate-700">
                Drop a PDF resume here, or click to browse
              </p>
              <p className="mt-1 text-xs text-slate-500">PDF only, up to 5 MB</p>
            </>
          )}
        </div>
      </div>

      <div className="mb-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="jd-textarea"
            className="text-sm font-semibold text-slate-800"
          >
            2. Target Job Description
          </label>
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(SAMPLE_JDS).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setJobDescription(SAMPLE_JDS[role])}
                className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-700"
              >
                {role}
              </button>
            ))}
          </div>
        </div>
        <textarea
          id="jd-textarea"
          rows={5}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description, required skills, and role responsibilities..."
          className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      <button
        type="submit"
        disabled={!file || jobDescription.trim().length < 20 || isLoading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Analyzing Resume with AI...
          </>
        ) : (
          'Screen Candidate Resume'
        )}
      </button>
    </form>
  );
}
