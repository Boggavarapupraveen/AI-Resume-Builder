import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FilePlus2,
  FileCheck2,
  Briefcase,
  Sparkles,
  FolderOpen,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import type { ATSHistoryItem, ResumeRecord } from '../types';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [analyses, setAnalyses] = useState<ATSHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [rList, aList] = await Promise.all([api.listResumes(), api.atsHistory()]);
        setResumes(rList);
        setAnalyses(aList);
      } catch {
        // handled cleanly
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const avgScore =
    analyses.length > 0
      ? Math.round(analyses.reduce((sum, a) => sum + a.overall_score, 0) / analyses.length)
      : 0;
  const latestAnalysis = analyses[0] || null;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] rounded-2xl p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Welcome back, {user?.name || 'User'}</h1>
          <p className="text-sm text-blue-100 mt-1">
            Build ATS-friendly resumes, run compatibility checks, and tailor applications for every role.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/create-resume"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#0F172A] text-xs font-bold hover:bg-blue-50 transition-colors"
          >
            <FilePlus2 className="w-4 h-4 text-[#1E3A8A]" />
            <span>Create Resume</span>
          </Link>
          <Link
            to="/ats-checker"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700/60 border border-blue-400/40 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Check ATS Score</span>
          </Link>
        </div>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="flex items-center gap-2 text-sm text-slate-500 py-8">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading your dashboard...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Total Resumes</span>
                <FolderOpen className="w-4 h-4 text-[#1E3A8A]" />
              </div>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">{resumes.length}</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">ATS Analyses Run</span>
                <FileCheck2 className="w-4 h-4 text-[#1E3A8A]" />
              </div>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">{analyses.length}</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Average ATS Score</span>
                <TrendingUp className="w-4 h-4 text-[#1E3A8A]" />
              </div>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">
                {analyses.length > 0 ? `${avgScore}%` : '—'}
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recent Resumes */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900">Recent Resumes</h2>
                <Link to="/my-resumes" className="text-xs font-semibold text-[#1E3A8A] hover:underline">
                  View All
                </Link>
              </div>
              {resumes.length === 0 ? (
                <div className="text-center py-8 text-sm text-slate-500">
                  No resumes saved yet.{' '}
                  <Link to="/create-resume" className="text-[#1E3A8A] font-semibold hover:underline">
                    Create your first resume
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {resumes.slice(0, 4).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{r.resume_title}</p>
                        <p className="text-xs text-slate-500">
                          Template: {r.template_name} • Updated{' '}
                          {new Date(r.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Link
                        to={`/create-resume?edit=${r.id}`}
                        className="text-xs font-semibold text-[#1E3A8A] hover:underline shrink-0 ml-3"
                      >
                        Edit
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Latest ATS Analysis & Quick Tools */}
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-slate-900">Latest ATS Analysis</h2>
                  <Link to="/ats-checker" className="text-xs font-semibold text-[#1E3A8A] hover:underline">
                    New Check
                  </Link>
                </div>
                {latestAnalysis ? (
                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{latestAnalysis.job_title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {latestAnalysis.score_label} •{' '}
                        {new Date(latestAnalysis.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-2xl font-extrabold text-[#1E3A8A]">
                      {latestAnalysis.overall_score}/100
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 py-4">
                    No ATS analyses yet. Upload a PDF/DOCX or paste your resume in the ATS Checker.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Link
                  to="/job-matcher"
                  className="p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-300 transition-colors"
                >
                  <Briefcase className="w-5 h-5 text-[#1E3A8A] mb-2" />
                  <p className="text-sm font-bold text-slate-900">Job Matcher</p>
                  <p className="text-xs text-slate-500 mt-0.5">Tailor resume to a JD</p>
                </Link>
                <Link
                  to="/ai-improver"
                  className="p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-300 transition-colors"
                >
                  <Sparkles className="w-5 h-5 text-[#1E3A8A] mb-2" />
                  <p className="text-sm font-bold text-slate-900">AI Improver</p>
                  <p className="text-xs text-slate-500 mt-0.5">Sharpen bullet points</p>
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
