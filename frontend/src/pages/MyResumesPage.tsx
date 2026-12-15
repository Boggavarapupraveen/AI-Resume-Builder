import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FilePlus2,
  Download,
  Edit3,
  Copy,
  Trash2,
  Eye,
  Loader2,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import type { ResumeRecord } from '../types';
import { ResumePreview } from '../components/ResumePreview';

export const MyResumesPage: React.FC = () => {
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewResume, setPreviewResume] = useState<ResumeRecord | null>(null);
  const [error, setError] = useState('');

  const loadResumes = async () => {
    setLoading(true);
    try {
      const list = await api.listResumes();
      setResumes(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResumes();
  }, []);

  const handleDuplicate = async (id: number) => {
    try {
      const copy = await api.duplicateResume(id);
      setResumes([copy, ...resumes]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to duplicate resume');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this resume permanently?')) return;
    try {
      await api.deleteResume(id);
      setResumes(resumes.filter((r) => r.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete resume');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Resumes</h1>
          <p className="text-sm text-slate-500">Manage, preview, duplicate, and export your saved resumes.</p>
        </div>
        <Link
          to="/create-resume"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E3A8A] text-white text-xs font-semibold hover:bg-blue-900"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>Create New Resume</span>
        </Link>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-slate-500 py-8">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading saved resumes...</span>
        </div>
      ) : resumes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="text-sm text-slate-600 mb-4">You haven't created any resumes yet.</p>
          <Link
            to="/create-resume"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E3A8A] text-white text-xs font-semibold"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Build Your First Resume</span>
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resumes.map((r) => (
            <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-slate-900 truncate">{r.resume_title}</h3>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-[#1E3A8A] shrink-0">
                    {r.template_name}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {r.resume_data?.personal_info?.full_name || 'Candidate'} • Updated{' '}
                  {new Date(r.updated_at).toLocaleDateString()}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                <button
                  onClick={() => setPreviewResume(r)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview
                </button>
                <Link
                  to={`/create-resume?edit=${r.id}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-[#1E3A8A] text-xs font-semibold hover:bg-blue-100"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </Link>
                <button
                  onClick={() => handleDuplicate(r.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
                <button
                  onClick={() => api.downloadResumeFile(r.id, 'pdf', r.template_name, r.resume_title)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800"
                >
                  <Download className="w-3.5 h-3.5" /> PDF
                </button>
                <button
                  onClick={() => api.downloadResumeFile(r.id, 'docx', r.template_name, r.resume_title)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50"
                >
                  <Download className="w-3.5 h-3.5" /> DOCX
                </button>
                <button
                  onClick={() => handleDelete(r.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-red-600 text-xs font-semibold hover:bg-red-50 ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewResume && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-slate-50 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">{previewResume.resume_title}</h3>
              <button
                onClick={() => setPreviewResume(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <ResumePreview
                data={previewResume.resume_data}
                templateName={previewResume.template_name}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
