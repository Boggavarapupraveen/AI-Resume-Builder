import type {
  ATSAnalysisResult,
  ATSHistoryItem,
  JobApplicationItem,
  JobMatchResult,
  ResumeData,
  ResumeRecord,
  TemplateInfo,
  User,
} from '../types';

const API_BASE = (
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:8000')
).replace(/\/$/, '');

function getToken(): string | null {
  return localStorage.getItem('arb_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errData = await res.json();
      if (typeof errData.detail === 'string') {
        message = errData.detail;
      } else if (Array.isArray(errData.detail)) {
        message = errData.detail.map((e: { msg?: string }) => e.msg || JSON.stringify(e)).join(', ');
      }
    } catch {
      // keep default
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json();
}

export const api = {
  // Health & Templates
  health: () => request<{ status: string; service: string; version: string; ai_configured: boolean }>('/api/health'),
  getTemplates: () => request<{ templates: TemplateInfo[] }>('/api/templates'),

  // Auth
  register: (data: { name: string; email: string; password: string }) =>
    request<{ access_token: string; token_type: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  login: (data: { email: string; password: string }) =>
    request<{ access_token: string; token_type: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  me: () => request<User>('/api/auth/me'),

  // Resumes
  listResumes: () => request<ResumeRecord[]>('/api/resumes'),
  getResume: (id: number) => request<ResumeRecord>(`/api/resumes/${id}`),
  createResume: (data: { resume_title: string; resume_data: ResumeData; template_name: string }) =>
    request<ResumeRecord>('/api/resumes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateResume: (
    id: number,
    data: { resume_title?: string; resume_data?: ResumeData; template_name?: string }
  ) =>
    request<ResumeRecord>(`/api/resumes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteResume: (id: number) =>
    request<void>(`/api/resumes/${id}`, {
      method: 'DELETE',
    }),
  duplicateResume: (id: number) =>
    request<ResumeRecord>(`/api/resumes/${id}/duplicate`, {
      method: 'POST',
    }),

  // AI Generation & Improvement
  generateResume: (data: { resume_data: ResumeData; target_role: string; job_description?: string }) =>
    request<{ resume_data: ResumeData; target_role: string; ai_provider: string; notes: string[] }>(
      '/api/resumes/generate',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    ),
  improveSection: (data: { section_type: string; content: string; target_role?: string; context?: string }) =>
    request<{
      section_type: string;
      before: string;
      after: string;
      improvements_made: string[];
      ai_provider: string;
    }>('/api/resumes/improve', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // ATS
  analyzeResume: (data: {
    resume_text?: string;
    resume_id?: number;
    job_title?: string;
    job_description?: string;
  }) =>
    request<ATSAnalysisResult>('/api/ats/analyze', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  uploadAndAnalyze: (formData: FormData) =>
    request<ATSAnalysisResult>('/api/ats/upload', {
      method: 'POST',
      body: formData,
    }),
  atsHistory: () => request<ATSHistoryItem[]>('/api/ats/history'),

  // Jobs
  matchJob: (data: {
    job_title: string;
    company_name: string;
    job_description: string;
    resume_id?: number;
    resume_text?: string;
  }) =>
    request<JobMatchResult>('/api/jobs/match', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listApplications: () => request<JobApplicationItem[]>('/api/jobs/applications'),
  createApplication: (data: {
    company_name: string;
    job_title: string;
    resume_id?: number;
    application_status?: string;
  }) =>
    request<JobApplicationItem>('/api/jobs/applications', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Downloads
  async downloadResumeFile(id: number, format: 'pdf' | 'docx', template?: string, filename?: string) {
    const token = getToken();
    const qs = template ? `?template=${encodeURIComponent(template)}` : '';
    const res = await fetch(`${API_BASE}/api/resumes/${id}/export/${format}${qs}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      throw new Error(`Failed to export ${format.toUpperCase()}`);
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename || 'resume'}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },
};
