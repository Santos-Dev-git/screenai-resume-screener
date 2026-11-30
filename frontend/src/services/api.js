const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export async function checkHealth() {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error('Backend health check failed');
  return res.json();
}

export async function screenResume(file, jobDescription) {
  const formData = new FormData();
  formData.append('resume', file);
  formData.append('jobDescription', jobDescription);

  const res = await fetch(`${API_BASE}/screen`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to screen resume');
  }
  return data;
}

export async function screenBatchResumes(files, jobDescription) {
  const formData = new FormData();
  files.forEach((f) => formData.append('resumes', f));
  formData.append('jobDescription', jobDescription);

  const res = await fetch(`${API_BASE}/screen/batch`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to run batch screening');
  }
  return data;
}
