import React, { useState } from 'react';
import { Sparkles, Loader2, Check, X, RotateCcw } from 'lucide-react';
import { api } from '../services/api';

export const AiImproverPage: React.FC = () => {
  const [sectionType, setSectionType] = useState('experience');
  const [targetRole, setTargetRole] = useState('Software Developer');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [beforeText, setBeforeText] = useState('');
  const [afterText, setAfterText] = useState('');
  const [improvements, setImprovements] = useState<string[]>([]);
  const [acceptedMsg, setAcceptedMsg] = useState('');

  const handleImprove = async () => {
    setError('');
    setAcceptedMsg('');
    if (content.trim().length < 5) {
      setError('Please enter at least 5 characters to improve.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.improveSection({
        section_type: sectionType,
        content,
        target_role: targetRole,
      });
      setBeforeText(res.before);
      setAfterText(res.after);
      setImprovements(res.improvements_made);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Improvement failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = () => {
    setContent(afterText);
    setAcceptedMsg('Suggestion accepted and applied to your editor.');
  };

  const handleReject = () => {
    setAfterText('');
    setImprovements([]);
    setAcceptedMsg('Suggestion rejected. Original text retained.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">AI Resume Improver</h1>
        <p className="text-sm text-slate-500">
          Select any resume section to refine grammar, clarity, and action verbs without inventing fake metrics.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Resume Section</label>
            <select
              value={sectionType}
              onChange={(e) => setSectionType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="summary">Professional Summary</option>
              <option value="experience">Work Experience Bullet Points</option>
              <option value="project">Project Description</option>
              <option value="internship">Internship Description</option>
              <option value="skills">Technical Skills</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Role (Optional)</label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g., Python Developer"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Original Content</label>
          <textarea
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="e.g., I was responsible for building a Python project for data processing."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}
        {acceptedMsg && (
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-[#1E3A8A]">
            {acceptedMsg}
          </div>
        )}

        <button
          type="button"
          onClick={handleImprove}
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-blue-900 disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{loading ? 'Improving...' : 'Improve with AI'}</span>
        </button>
      </div>

      {afterText && (
        <div className="grid md:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Before</span>
            <pre className="mt-3 whitespace-pre-wrap font-sans text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
              {beforeText}
            </pre>
          </div>
          <div className="bg-white rounded-2xl border border-blue-200 p-5 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              After (Editable Suggestion)
            </span>
            <textarea
              rows={5}
              value={afterText}
              onChange={(e) => setAfterText(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-blue-300 text-sm bg-blue-50/30 text-slate-900"
            />
            {improvements.length > 0 && (
              <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1">
                {improvements.map((imp, i) => (
                  <li key={i}>{imp}</li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleAccept}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
              >
                <Check className="w-3.5 h-3.5" /> Accept
              </button>
              <button
                type="button"
                onClick={handleReject}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                <X className="w-3.5 h-3.5" /> Reject
              </button>
              <button
                type="button"
                onClick={handleImprove}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-blue-50 text-[#1E3A8A] text-xs font-semibold hover:bg-blue-100"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Regenerate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
