import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Loader2, CheckCircle2, CopyPlus, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import type { JobMatchResult, ResumeRecord } from '../types';
import { CircularScore } from '../components/CircularScore';

export const JobMatcherPage: React.FC = () => {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [creatingCopy, setCreatingCopy] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [result, setResult] = useState<JobMatchResult | null>(null);

  useEffect(() => {
    api.listResumes().then((list) => {
      setResumes(list);
      if (list.length > 0) setSelectedResumeId(String(list[0].id));
    }).catch(() => {});
  }, []);

  const handleMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    if (!selectedResumeId) {
      setError('Please select a saved resume (or create one first).');
      return;
    }
    setLoading(true);
    try {
      const res = await api.matchJob({
        company_name: companyName,
        job_title: jobTitle,
        job_description: jobDescription,
        resume_id: Number(selectedResumeId),
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Job matching failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTailoredCopy = async () => {
    if (!selectedResumeId) return;
    setCreatingCopy(true);
    setError('');
    try {
      const orig = await api.getResume(Number(selectedResumeId));
      const nextData = { ...orig.resume_data };
      if (result?.tailored_summary) {
        nextData.summary = { ...nextData.summary, professional_summary: result.tailored_summary };
      }
      const newTitle = `${orig.resume_title} — ${jobTitle || 'Tailored'}${companyName ? ` (${companyName})` : ''}`;
      const created = await api.createResume({
        resume_title: newTitle.slice(0, 190),
        resume_data: nextData,
        template_name: orig.template_name,
      });
      if (companyName || jobTitle) {
        await api.createApplication({
          company_name: companyName || 'Target Company',
          job_title: jobTitle || 'Target Role',
          resume_id: created.id,
          application_status: 'tailored',
        });
      }
      setStatusMsg('Created a separate tailored resume copy without overwriting your original!');
      setTimeout(() => navigate(`/create-resume?edit=${created.id}`), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create tailored resume');
    } finally {
      setCreatingCopy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Job Description Matcher</h1>
        <p className="text-sm text-slate-500">
          Extract required & preferred skills from any job posting and create a separate tailored resume copy.
        </p>
      </div>

      <form onSubmit={handleMatch} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Resume</label>
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="">-- Select saved resume --</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.resume_title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g., Acme Tech"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title</label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g., Backend Engineer"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Complete Job Description *
          </label>
          <textarea
            rows={6}
            required
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job description including responsibilities and qualifications..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}
        {statusMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
            {statusMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-blue-900 disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Briefcase className="w-4 h-4" />}
          <span>{loading ? 'Matching...' : 'Match Job Description'}</span>
        </button>
      </form>

      {result && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <CircularScore score={result.compatibility_score} label={result.score_label} />
            <div className="flex-1 space-y-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#1E3A8A]" /> Projects & Experience to Highlight
              </h3>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                {result.highlight_suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={handleCreateTailoredCopy}
                disabled={creatingCopy}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800"
              >
                {creatingCopy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CopyPlus className="w-3.5 h-3.5" />}
                <span>Create Customized Resume Copy (Preserves Original)</span>
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <h4 className="text-sm font-bold text-slate-900">Required & Preferred Skills</h4>
              <div>
                <p className="text-xs font-semibold text-slate-600 mb-1">Required Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.required_skills.map((s) => (
                    <span key={s} className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1E3A8A] text-xs font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              {result.preferred_skills.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-600 mb-1">Preferred Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.preferred_skills.map((s) => (
                      <span key={s} className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <h4 className="text-sm font-bold text-slate-900">Missing Skills & Keywords</h4>
              <div className="flex flex-wrap gap-1.5">
                {result.missing_skills.length > 0 ? (
                  result.missing_skills.map((s) => (
                    <span key={s} className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 text-xs font-medium">
                      {s}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> All detected JD skills are present!
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
