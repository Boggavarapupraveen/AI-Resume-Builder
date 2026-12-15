import React, { useEffect, useState } from 'react';
import { ShieldCheck, Server, User as UserIcon } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [health, setHealth] = useState<{ status: string; version: string; ai_configured: boolean } | null>(null);

  useEffect(() => {
    api.health().then(setHealth).catch(() => {});
  }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">Account profile, AI engine status, and security details.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <UserIcon className="w-4 h-4 text-[#1E3A8A]" /> Profile Information
        </h2>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Full Name</p>
            <p className="font-semibold text-slate-900">{user?.name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Email Address</p>
            <p className="font-semibold text-slate-900">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Server className="w-4 h-4 text-[#1E3A8A]" /> Backend & AI Provider Status
        </h2>
        {health ? (
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-slate-500">API Status:</span>{' '}
              <span className="font-semibold text-emerald-700">{health.status.toUpperCase()} (v{health.version})</span>
            </p>
            <p>
              <span className="text-slate-500">External LLM Key Configured:</span>{' '}
              <span className="font-semibold text-slate-900">
                {health.ai_configured
                  ? 'Yes (OpenAI-compatible provider active)'
                  : 'No (Running built-in deterministic NLP engine; set OPENAI_API_KEY in backend .env to enable LLM)'}
              </span>
            </p>
          </div>
        ) : (
          <p className="text-xs text-slate-500">Checking backend health...</p>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#1E3A8A]" /> Security & Privacy
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          Your resumes and ATS analyses are isolated to your authenticated account via JWT tokens.
          Passwords are hashed with bcrypt, and AI API keys are stored exclusively on the backend server.
        </p>
      </div>
    </div>
  );
};
