import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle2,
  Sparkles,
  Target,
  Download,
  ShieldCheck,
  ArrowRight,
  FileCheck2,
  Layers,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0F172A] flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#0F172A]">
              AI Resume Builder
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-[#1E3A8A] transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#1E3A8A] transition-colors">
              How It Works
            </a>
            <a href="#templates" className="hover:text-[#1E3A8A] transition-colors">
              Templates
            </a>
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#1E3A8A] text-white hover:bg-blue-900 transition-colors"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#1E3A8A] text-white hover:bg-blue-900 transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white py-16 sm:py-24 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[#1E3A8A] text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ATS-Optimized Resume Generation & Honest Compatibility Scoring</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0F172A] max-w-4xl mx-auto leading-tight">
            Build an ATS-Friendly Resume with AI
          </h1>
          <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Create clean, recruiter-ready resumes tailored to your target role, check your ATS
            compatibility score against real job descriptions, identify missing keywords, and export
            selectable PDF & editable DOCX files.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={user ? '/create-resume' : '/register'}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-[#1E3A8A] text-white hover:bg-blue-900 shadow-sm transition-all"
            >
              <span>Create Resume</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={user ? '/ats-checker' : '/login'}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-white text-[#0F172A] border border-slate-300 hover:bg-slate-50 transition-all"
            >
              <FileCheck2 className="w-4 h-4 text-[#1E3A8A]" />
              <span>Check ATS Score</span>
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto text-left">
            {[
              { label: 'Single-Column ATS Layouts', sub: '6+ Verified Templates' },
              { label: '100-Point Scoring Model', sub: '6 Weighted Categories' },
              { label: 'PDF & DOCX Export', sub: 'Selectable & Editable' },
              { label: 'Zero Fabricated Facts', sub: 'Grounded in Your Input' },
            ].map((item) => (
              <div key={item.label} className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
                <p className="text-xs font-bold text-[#1E3A8A]">{item.label}</p>
                <p className="text-xs text-slate-500 mt-1">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-extrabold text-[#0F172A]">
              Everything You Need for Job Applications
            </h2>
            <p className="mt-3 text-slate-600">
              Built for students, fresh graduates, engineers, and experienced professionals.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Sparkles,
                title: 'AI Resume Builder',
                desc: 'Multi-step wizard with role-specific tailoring for Software, Python, Data, ECE, VLSI, Embedded, Robotics, and Freshers.',
              },
              {
                icon: FileCheck2,
                title: 'Transparent ATS Score Analyzer',
                desc: 'Upload PDF/DOCX or paste text to get a deterministic 0–100% score across Keyword Match, Skills, Experience, Structure, Education, and Readability.',
              },
              {
                icon: Target,
                title: 'Job Description Matcher',
                desc: 'Extract required skills, preferred skills, and responsibilities from any job posting and create a dedicated tailored resume copy.',
              },
              {
                icon: CheckCircle2,
                title: 'Before & After AI Improver',
                desc: 'Refine weak bullet points and summaries into crisp, action-oriented statements without inventing fake metrics.',
              },
              {
                icon: Download,
                title: 'Real PDF & DOCX Export',
                desc: 'Generate clean, multi-page, text-selectable PDFs via ReportLab and editable Word DOCX files via python-docx.',
              },
              {
                icon: ShieldCheck,
                title: 'Private & Secure',
                desc: 'JWT authentication, hashed passwords, user-isolated storage, and server-side API key protection.',
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="p-6 rounded-2xl border border-slate-200 bg-white hover:border-blue-300 hover:shadow-md transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1E3A8A] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A]">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-extrabold text-[#0F172A]">How It Works</h2>
            <p className="mt-3 text-slate-600">
              Four straightforward steps from raw background to an ATS-ready application.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Enter Your Details', desc: 'Complete the 9-step wizard or upload an existing PDF/DOCX resume.' },
              { step: '02', title: 'Analyze Against JD', desc: 'Compare your resume with a target job description to uncover missing keywords.' },
              { step: '03', title: 'Improve & Customize', desc: 'Use AI suggestions to sharpen bullet points and select an ATS-safe template.' },
              { step: '04', title: 'Export & Apply', desc: 'Download selectable PDF or editable DOCX and track tailored versions.' },
            ].map((s) => (
              <div key={s.step} className="bg-white p-6 rounded-2xl border border-slate-200">
                <span className="text-xs font-extrabold tracking-widest text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md">
                  STEP {s.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-[#0F172A]">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Template Previews */}
      <section id="templates" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-extrabold text-[#0F172A]">ATS-Friendly Resume Templates</h2>
            <p className="mt-3 text-slate-600">
              Single-column layouts with standard headings and zero complex tables that break parsers.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { name: 'Modern Professional', tag: 'All Roles', color: '#1E3A8A' },
              { name: 'Minimal ATS', tag: 'Enterprise Portals', color: '#0F172A' },
              { name: 'Classic Corporate', tag: 'Corporate & Consulting', color: '#1E293B' },
              { name: 'Software Developer', tag: 'Tech & Engineering', color: '#1D4ED8' },
              { name: 'Engineering Fresher', tag: 'Students & Graduates', color: '#0F4C81' },
              { name: 'Experienced Professional', tag: 'Senior & Leads', color: '#172554' },
            ].map((t) => (
              <div key={t.name} className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-[#1E3A8A]">
                    {t.tag}
                  </span>
                  <Layers className="w-4 h-4 text-slate-400" />
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-4 mb-4 space-y-2">
                  <div className="h-3 w-2/3 rounded" style={{ backgroundColor: t.color }} />
                  <div className="h-2 w-1/2 bg-slate-200 rounded" />
                  <div className="h-[1px] w-full bg-slate-200 my-2" />
                  <div className="h-2 w-full bg-slate-100 rounded" />
                  <div className="h-2 w-5/6 bg-slate-100 rounded" />
                  <div className="h-2 w-4/5 bg-slate-100 rounded" />
                </div>
                <h3 className="font-bold text-[#0F172A]">{t.name}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-extrabold text-[#0F172A]">Example User Workflows</h2>
            <p className="text-xs text-slate-500 mt-1">
              Sample scenarios illustrating how job seekers use AI Resume Builder
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  'Uploading my B.Tech resume showed I was missing STM32 and RTOS keywords from the job description. Fixing those gaps made my application much clearer.',
                author: 'Sample Engineering Graduate',
              },
              {
                quote:
                  'The Before & After improver turned my vague project notes into concise bullet points without inventing fake numbers.',
                author: 'Sample Python Developer',
              },
              {
                quote:
                  'Switching between Minimal ATS and Software Developer templates let me export both PDF and editable DOCX in seconds.',
                author: 'Sample Experienced Engineer',
              },
            ].map((item, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200">
                <p className="text-sm text-slate-700 italic">"{item.quote}"</p>
                <p className="mt-4 text-xs font-bold text-[#1E3A8A]">{item.author}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F172A] text-slate-300 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" />
            <span className="font-bold text-white">AI Resume Builder</span>
          </div>
          <p className="text-xs text-slate-400">
            ATS Compatibility scores are estimated assessments and do not guarantee employer selection.
          </p>
        </div>
      </footer>
    </div>
  );
};
