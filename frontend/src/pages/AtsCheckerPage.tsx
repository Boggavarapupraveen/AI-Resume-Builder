import React, { useEffect, useState } from 'react';
import {
  Upload,
  FileCheck2,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Info,
  History,
} from 'lucide-react';
import { api } from '../services/api';
import type { ATSAnalysisResult, ATSHistoryItem, ResumeRecord } from '../types';
import { CircularScore } from '../components/CircularScore';

export const AtsCheckerPage: React.FC = () => {
  const [inputMode, setInputMode] = useState<'upload' | 'paste' | 'saved'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [history, setHistory] = useState<ATSHistoryItem[]>([]);

  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ATSAnalysisResult | null>(null);

  useEffect(() => {
    api.listResumes().then(setResumes).catch(() => {});
    api.atsHistory().then(setHistory).catch(() => {});
  }, []);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let res: ATSAnalysisResult;
      if (inputMode === 'upload') {
        if (!file) {
          throw new Error('Please choose a PDF or DOCX resume file.');
        }
        const fd = new FormData();
        fd.append('file', file);
        fd.append('job_title', jobTitle);
        fd.append('job_description', jobDescription);
        res = await api.uploadAndAnalyze(fd);
      } else if (inputMode === 'saved') {
        if (!selectedResumeId) {
          throw new Error('Please select one of your saved resumes.');
        }
        res = await api.analyzeResume({
          resume_id: Number(selectedResumeId),
          job_title: jobTitle,
          job_description: jobDescription,
        });
      } else {
        if (resumeText.trim().length < 30) {
          throw new Error('Please paste at least 30 characters of resume text.');
        }
        res = await api.analyzeResume({
          resume_text: resumeText,
          job_title: jobTitle,
          job_description: jobDescription,
        });
      }
      setResult(res);
      api.atsHistory().then(setHistory).catch(() => {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const categories = result
    ? [
        { label: 'Keyword Match', score: result.category_scores.keyword_match, max: 30 },
        { label: 'Skills Match', score: result.category_scores.skills_match, max: 20 },
        { label: 'Experience Relevance', score: result.category_scores.experience_relevance, max: 15 },
        { label: 'Resume Structure', score: result.category_scores.resume_structure, max: 15 },
        { label: 'Education', score: result.category_scores.education, max: 10 },
        { label: 'Readability', score: result.category_scores.readability, max: 10 },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">ATS Resume Checker</h1>
        <p className="text-sm text-slate-500">
          Upload a PDF/DOCX resume, select a saved resume, or paste text to calculate an honest ATS compatibility score.
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        {/* Source Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            ['upload', 'Upload PDF / DOCX'],
            ['paste', 'Paste Resume Text'],
            ['saved', 'Select Saved Resume'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setInputMode(key as 'upload' | 'paste' | 'saved')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                inputMode === key
                  ? 'bg-[#1E3A8A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {inputMode === 'upload' && (
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 cursor-pointer hover:border-blue-500 bg-slate-50/50">
            <Upload className="w-7 h-7 text-[#1E3A8A] mb-2" />
            <span className="text-sm font-semibold text-slate-800">
              {file ? file.name : 'Click to upload PDF or DOCX (max 5 MB)'}
            </span>
            <input
              type="file"
              accept=".pdf,.docx"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>
        )}

        {inputMode === 'paste' && (
          <textarea
            rows={6}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your complete resume text here..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
          />
        )}

        {inputMode === 'saved' && (
          <select
            value={selectedResumeId}
            onChange={(e) => setSelectedResumeId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="">-- Choose a saved resume --</option>
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.resume_title} ({r.template_name})
              </option>
            ))}
          </select>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Target Job Title (Optional)
            </label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g., Python Backend Developer"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Job Description (Recommended for exact match)
            </label>
            <textarea
              rows={3}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the complete job description here (leave empty for a general quality check)..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-blue-900 disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCheck2 className="w-4 h-4" />}
          <span>{loading ? 'Analyzing Resume...' : 'Analyze Resume'}</span>
        </button>
      </form>

      {/* Results Dashboard */}
      {result && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 grid md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 flex flex-col items-center border-b md:border-b-0 md:border-r border-slate-200 pb-6 md:pb-0">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                {result.mode === 'job_specific' ? 'ATS Compatibility Score' : 'General Resume Quality'}
              </span>
              <CircularScore score={result.overall_score} label={result.score_label} />
            </div>

            <div className="md:col-span-8 space-y-3">
              <h2 className="text-base font-bold text-slate-900">Score Breakdown (100 Points)</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {categories.map((cat) => {
                  const pct = Math.round((cat.score / cat.max) * 100);
                  return (
                    <div key={cat.label} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="flex justify-between text-xs font-semibold text-slate-800 mb-1.5">
                        <span>{cat.label}</span>
                        <span>
                          {cat.score}/{cat.max}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-[#1E3A8A] rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Keywords & Skills */}
          <div className="grid md:grid-cols-3 gap-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-sm font-bold text-emerald-800 flex items-center gap-1.5 mb-3">
                <CheckCircle2 className="w-4 h-4" /> Matched Keywords ({result.matched_keywords.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {result.matched_keywords.length ? (
                  result.matched_keywords.map((k) => (
                    <span key={k} className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-medium">
                      {k}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">No keyword matches detected.</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-sm font-bold text-red-700 flex items-center gap-1.5 mb-3">
                <XCircle className="w-4 h-4" /> Missing Keywords ({result.missing_keywords.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {result.missing_keywords.length ? (
                  result.missing_keywords.map((k) => (
                    <span key={k} className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-xs font-medium">
                      {k}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">
                    {result.mode === 'job_specific'
                      ? 'Great — no major missing keywords.'
                      : 'Paste a job description to see missing keywords.'}
                  </p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-sm font-bold text-amber-800 flex items-center gap-1.5 mb-3">
                <AlertTriangle className="w-4 h-4" /> Missing Skills ({result.missing_skills.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {result.missing_skills.length ? (
                  result.missing_skills.map((k) => (
                    <span key={k} className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-medium">
                      {k}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">No missing technical skills flagged.</p>
                )}
              </div>
            </div>
          </div>

          {/* Diagnostics & Recommendations */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Section, Formatting & Grammar Diagnostics</h3>
              {[
                ['Weak / Missing Sections', result.weak_sections],
                ['Formatting Issues', result.formatting_issues],
                ['Grammar & Style Issues', result.grammar_issues],
              ].map(([title, items]) => (
                <div key={title as string}>
                  <p className="text-xs font-semibold text-slate-700">{title as string}</p>
                  {(items as string[]).length > 0 ? (
                    <ul className="list-disc pl-4 mt-1 space-y-1 text-xs text-slate-600">
                      {(items as string[]).map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-emerald-700 mt-0.5">No issues detected.</p>
                  )}
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Actionable Recommendations</h3>
              <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-700">
                {result.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Methodology & Disclaimer */}
          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-700 space-y-1">
            <p className="font-semibold text-[#1E3A8A] flex items-center gap-1.5">
              <Info className="w-4 h-4" /> Scoring Methodology & Disclaimer
            </p>
            <p>{result.methodology}</p>
            <p className="font-medium text-slate-800">{result.disclaimer}</p>
          </div>
        </div>
      )}

      {/* Recent History */}
      {history.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <History className="w-4 h-4 text-[#1E3A8A]" /> Previous ATS Analyses
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4">Target Role</th>
                  <th className="py-2 pr-4">Mode</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 8).map((h) => (
                  <tr key={h.id} className="border-b border-slate-100">
                    <td className="py-2.5 pr-4 font-semibold text-slate-800">{h.job_title}</td>
                    <td className="py-2.5 pr-4 text-slate-500">{h.mode}</td>
                    <td className="py-2.5 pr-4 font-bold text-[#1E3A8A]">{h.overall_score}/100</td>
                    <td className="py-2.5 text-slate-500">{new Date(h.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
