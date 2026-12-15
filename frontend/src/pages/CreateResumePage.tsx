import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Save,
  Download,
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../services/api';
import { EMPTY_RESUME_DATA, type ResumeData, type TemplateInfo } from '../types';
import { ResumePreview } from '../components/ResumePreview';

const STEPS = [
  'Personal Info',
  'Summary',
  'Education',
  'Technical Skills',
  'Work Experience',
  'Projects',
  'Internships & Certs',
  'Additional Info',
  'Review & Generate',
];

const TARGET_ROLES = [
  'Fresher Resume',
  'Software Developer Resume',
  'Electronics and Communication Engineer Resume',
  'Data Analyst Resume',
  'Python Developer Resume',
  'Embedded Systems Engineer Resume',
  'VLSI Engineer Resume',
  'Robotics Engineer Resume',
  'Experienced Professional Resume',
];

const splitComma = (val: string) =>
  val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const CreateResumePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editId = searchParams.get('edit');
  const initialTemplate = searchParams.get('template') || 'modern-professional';

  const [step, setStep] = useState(0);
  const [resumeTitle, setResumeTitle] = useState('My Professional Resume');
  const [templateName, setTemplateName] = useState(initialTemplate);
  const [targetRole, setTargetRole] = useState('Software Developer Resume');
  const [data, setData] = useState<ResumeData>(EMPTY_RESUME_DATA);
  const [templates, setTemplates] = useState<TemplateInfo[]>([]);
  const [savedId, setSavedId] = useState<number | null>(editId ? Number(editId) : null);

  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    api.getTemplates().then((res) => setTemplates(res.templates)).catch(() => {});
    if (editId) {
      setLoading(true);
      api
        .getResume(Number(editId))
        .then((res) => {
          setResumeTitle(res.resume_title);
          setTemplateName(res.template_name);
          setData(res.resume_data);
          setSavedId(res.id);
        })
        .catch((err) => setErrorMsg(err.message))
        .finally(() => setLoading(false));
    }
  }, [editId]);

  const handleGenerateWithAI = async () => {
    setAiLoading(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const res = await api.generateResume({ resume_data: data, target_role: targetRole });
      setData(res.resume_data);
      setStatusMsg(`Resume enhanced for ${targetRole} (${res.ai_provider}). Review and edit before saving.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'AI generation failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSave = async () => {
    if (!data.personal_info.full_name.trim()) {
      setErrorMsg('Please enter your Full Name in Step 1 before saving.');
      setStep(0);
      return;
    }
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      if (savedId) {
        const updated = await api.updateResume(savedId, {
          resume_title: resumeTitle,
          resume_data: data,
          template_name: templateName,
        });
        setSavedId(updated.id);
        setStatusMsg('Resume updated successfully.');
      } else {
        const created = await api.createResume({
          resume_title: resumeTitle,
          resume_data: data,
          template_name: templateName,
        });
        setSavedId(created.id);
        setStatusMsg('Resume saved to your account.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save resume');
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async (format: 'pdf' | 'docx') => {
    setErrorMsg('');
    try {
      let idToExport = savedId;
      if (!idToExport) {
        const created = await api.createResume({
          resume_title: resumeTitle,
          resume_data: data,
          template_name: templateName,
        });
        idToExport = created.id;
        setSavedId(created.id);
      } else {
        await api.updateResume(idToExport, {
          resume_title: resumeTitle,
          resume_data: data,
          template_name: templateName,
        });
      }
      await api.downloadResumeFile(idToExport, format, templateName, resumeTitle.replace(/\s+/g, '_'));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : `Failed to download ${format.toUpperCase()}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Loading resume...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {savedId ? 'Edit Resume' : 'Create ATS-Friendly Resume'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Step {step + 1} of {STEPS.length}: {STEPS[step]}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={resumeTitle}
            onChange={(e) => setResumeTitle(e.target.value)}
            placeholder="Resume Title"
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-medium bg-white"
          />
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold hover:bg-blue-900 disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* Stepper Bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            onClick={() => setStep(idx)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              idx === step
                ? 'bg-[#1E3A8A] text-white'
                : idx < step
                ? 'bg-blue-50 text-[#1E3A8A] border border-blue-200'
                : 'bg-white text-slate-500 border border-slate-200'
            }`}
          >
            {idx + 1}. {label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Form Area */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">Personal Information</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  ['Full Name *', 'full_name', 'Aarav Sharma'],
                  ['Professional Title', 'professional_title', 'Software Developer / ECE Graduate'],
                  ['Email *', 'email', 'aarav@example.com'],
                  ['Phone Number', 'phone', '+91-9876543210'],
                  ['Location', 'location', 'Bengaluru, India'],
                  ['LinkedIn Profile', 'linkedin', 'linkedin.com/in/aarav'],
                  ['GitHub Profile', 'github', 'github.com/aarav'],
                  ['Portfolio Website', 'portfolio', 'aarav.dev'],
                ].map(([label, key, placeholder]) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
                    <input
                      type="text"
                      value={(data.personal_info as unknown as Record<string, string>)[key] || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          personal_info: { ...data.personal_info, [key]: e.target.value },
                        })
                      }
                      placeholder={placeholder}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Professional Summary</h2>
                <button
                  type="button"
                  onClick={handleGenerateWithAI}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-[#1E3A8A] text-xs font-semibold hover:bg-blue-100"
                >
                  {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Generate AI Summary</span>
                </button>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Career Objective (Optional — useful for freshers)
                </label>
                <textarea
                  rows={2}
                  value={data.summary.career_objective}
                  onChange={(e) =>
                    setData({ ...data, summary: { ...data.summary, career_objective: e.target.value } })
                  }
                  placeholder="Seeking an entry-level Software Developer role..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Professional Summary
                </label>
                <textarea
                  rows={4}
                  value={data.summary.professional_summary}
                  onChange={(e) =>
                    setData({ ...data, summary: { ...data.summary, professional_summary: e.target.value } })
                  }
                  placeholder="Concise 2-4 sentence summary of your skills, projects, and experience..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Education</h2>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      education: [
                        ...data.education,
                        { institution: '', degree: '', department: '', start_year: '', graduation_year: '', score: '', coursework: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Education
                </button>
              </div>
              {data.education.map((edu, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 space-y-3 bg-slate-50/50">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700">Entry #{idx + 1}</span>
                    {data.education.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setData({ ...data, education: data.education.filter((_, i) => i !== idx) })
                        }
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <input
                      placeholder="Institution / University"
                      value={edu.institution}
                      onChange={(e) => {
                        const next = [...data.education];
                        next[idx].institution = e.target.value;
                        setData({ ...data, education: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                    <input
                      placeholder="Degree (e.g., B.Tech, B.S.)"
                      value={edu.degree}
                      onChange={(e) => {
                        const next = [...data.education];
                        next[idx].degree = e.target.value;
                        setData({ ...data, education: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                    <input
                      placeholder="Department / Major"
                      value={edu.department}
                      onChange={(e) => {
                        const next = [...data.education];
                        next[idx].department = e.target.value;
                        setData({ ...data, education: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                    <input
                      placeholder="CGPA / Percentage (e.g., 8.7 CGPA)"
                      value={edu.score}
                      onChange={(e) => {
                        const next = [...data.education];
                        next[idx].score = e.target.value;
                        setData({ ...data, education: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                    <input
                      placeholder="Start Year (e.g., 2022)"
                      value={edu.start_year}
                      onChange={(e) => {
                        const next = [...data.education];
                        next[idx].start_year = e.target.value;
                        setData({ ...data, education: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                    <input
                      placeholder="Graduation Year (e.g., 2026)"
                      value={edu.graduation_year}
                      onChange={(e) => {
                        const next = [...data.education];
                        next[idx].graduation_year = e.target.value;
                        setData({ ...data, education: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <input
                    placeholder="Relevant Coursework (comma-separated)"
                    value={edu.coursework}
                    onChange={(e) => {
                      const next = [...data.education];
                      next[idx].coursework = e.target.value;
                      setData({ ...data, education: next });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                </div>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">Technical Skills</h2>
              <p className="text-xs text-slate-500">Enter comma-separated skills for each category.</p>
              {[
                ['Programming Languages', 'programming_languages', 'Python, C++, TypeScript, SQL'],
                ['Frameworks & Libraries', 'frameworks', 'React, FastAPI, Tailwind CSS'],
                ['Software & Tools', 'software_tools', 'Git, Docker, VS Code, Vivado'],
                ['Technologies', 'technologies', 'PostgreSQL, REST APIs, Linux, AWS'],
                ['Domain-Specific Skills', 'domain_skills', 'Embedded Systems, VLSI, Data Analysis'],
                ['Soft Skills', 'soft_skills', 'Problem Solving, Technical Communication'],
              ].map(([label, key, placeholder]) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
                  <input
                    type="text"
                    defaultValue={((data.skills as unknown as Record<string, string[]>)[key] || []).join(', ')}
                    onBlur={(e) =>
                      setData({
                        ...data,
                        skills: { ...data.skills, [key]: splitComma(e.target.value) },
                      })
                    }
                    placeholder={placeholder}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Work Experience</h2>
                  <p className="text-xs text-slate-500">Freshers can skip this section.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(5)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Skip (Fresher)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        experience: [
                          ...data.experience,
                          { company_name: '', job_title: '', duration: '', responsibilities: [''], achievements: [], technologies: [] },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-[#1E3A8A] text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Role
                  </button>
                </div>
              </div>
              {data.experience.length === 0 && (
                <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-500">
                  No work experience added. Click "Add Role" or "Skip (Fresher)" to continue.
                </div>
              )}
              {data.experience.map((exp, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 space-y-3 bg-slate-50/50">
                  <div className="flex justify-between">
                    <span className="text-xs font-bold text-slate-700">Experience #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setData({ ...data, experience: data.experience.filter((_, i) => i !== idx) })
                      }
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-2">
                    <input
                      placeholder="Job Title"
                      value={exp.job_title}
                      onChange={(e) => {
                        const next = [...data.experience];
                        next[idx].job_title = e.target.value;
                        setData({ ...data, experience: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                    <input
                      placeholder="Company Name"
                      value={exp.company_name}
                      onChange={(e) => {
                        const next = [...data.experience];
                        next[idx].company_name = e.target.value;
                        setData({ ...data, experience: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                    <input
                      placeholder="Duration (e.g., 2023 - Present)"
                      value={exp.duration}
                      onChange={(e) => {
                        const next = [...data.experience];
                        next[idx].duration = e.target.value;
                        setData({ ...data, experience: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Responsibilities & Achievements (one bullet per line)"
                    defaultValue={[...exp.responsibilities, ...exp.achievements].join('\n')}
                    onBlur={(e) => {
                      const next = [...data.experience];
                      next[idx].responsibilities = e.target.value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      next[idx].achievements = [];
                      setData({ ...data, experience: next });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                  <input
                    placeholder="Technologies Used (comma-separated)"
                    defaultValue={exp.technologies.join(', ')}
                    onBlur={(e) => {
                      const next = [...data.experience];
                      next[idx].technologies = splitComma(e.target.value);
                      setData({ ...data, experience: next });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                </div>
              ))}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Projects</h2>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      projects: [
                        ...data.projects,
                        { title: '', description: '', technologies: [], contribution: '', outcomes: '', link: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Project
                </button>
              </div>
              {data.projects.map((proj, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 space-y-2.5 bg-slate-50/50">
                  <div className="flex justify-between">
                    <span className="text-xs font-bold text-slate-700">Project #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => setData({ ...data, projects: data.projects.filter((_, i) => i !== idx) })}
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    <input
                      placeholder="Project Title"
                      value={proj.title}
                      onChange={(e) => {
                        const next = [...data.projects];
                        next[idx].title = e.target.value;
                        setData({ ...data, projects: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                    <input
                      placeholder="GitHub / Project Link"
                      value={proj.link}
                      onChange={(e) => {
                        const next = [...data.projects];
                        next[idx].link = e.target.value;
                        setData({ ...data, projects: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Project Description"
                    value={proj.description}
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[idx].description = e.target.value;
                      setData({ ...data, projects: next });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                  <div className="grid sm:grid-cols-2 gap-2">
                    <input
                      placeholder="Personal Contribution"
                      value={proj.contribution}
                      onChange={(e) => {
                        const next = [...data.projects];
                        next[idx].contribution = e.target.value;
                        setData({ ...data, projects: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                    <input
                      placeholder="Measurable Outcomes (if any)"
                      value={proj.outcomes}
                      onChange={(e) => {
                        const next = [...data.projects];
                        next[idx].outcomes = e.target.value;
                        setData({ ...data, projects: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <input
                    placeholder="Technologies Used (comma-separated)"
                    defaultValue={proj.technologies.join(', ')}
                    onBlur={(e) => {
                      const next = [...data.projects];
                      next[idx].technologies = splitComma(e.target.value);
                      setData({ ...data, projects: next });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                </div>
              ))}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-base font-bold text-slate-900">Internships</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        internships: [...data.internships, { role: '', organization: '', duration: '', description: '' }],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Internship
                  </button>
                </div>
                {data.internships.map((intern, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-slate-200 space-y-2 mb-2 bg-slate-50/50">
                    <div className="grid sm:grid-cols-3 gap-2">
                      <input
                        placeholder="Role"
                        value={intern.role}
                        onChange={(e) => {
                          const next = [...data.internships];
                          next[idx].role = e.target.value;
                          setData({ ...data, internships: next });
                        }}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      />
                      <input
                        placeholder="Organization"
                        value={intern.organization}
                        onChange={(e) => {
                          const next = [...data.internships];
                          next[idx].organization = e.target.value;
                          setData({ ...data, internships: next });
                        }}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      />
                      <input
                        placeholder="Duration"
                        value={intern.duration}
                        onChange={(e) => {
                          const next = [...data.internships];
                          next[idx].duration = e.target.value;
                          setData({ ...data, internships: next });
                        }}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Internship work description"
                      value={intern.description}
                      onChange={(e) => {
                        const next = [...data.internships];
                        next[idx].description = e.target.value;
                        setData({ ...data, internships: next });
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                ))}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-base font-bold text-slate-900">Certifications</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        certifications: [...data.certifications, { name: '', organization: '', completion_date: '' }],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Certification
                  </button>
                </div>
                {data.certifications.map((cert, idx) => (
                  <div key={idx} className="grid sm:grid-cols-3 gap-2 mb-2">
                    <input
                      placeholder="Certification Name"
                      value={cert.name}
                      onChange={(e) => {
                        const next = [...data.certifications];
                        next[idx].name = e.target.value;
                        setData({ ...data, certifications: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                    <input
                      placeholder="Issuing Organization"
                      value={cert.organization}
                      onChange={(e) => {
                        const next = [...data.certifications];
                        next[idx].organization = e.target.value;
                        setData({ ...data, certifications: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                    <input
                      placeholder="Completion Date"
                      value={cert.completion_date}
                      onChange={(e) => {
                        const next = [...data.certifications];
                        next[idx].completion_date = e.target.value;
                        setData({ ...data, certifications: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">Additional Information</h2>
              <p className="text-xs text-slate-500">Comma-separated items for any applicable categories.</p>
              {[
                ['Achievements', 'achievements'],
                ['Awards', 'awards'],
                ['Publications', 'publications'],
                ['Languages', 'languages'],
                ['Volunteer Experience', 'volunteer_experience'],
              ].map(([label, key]) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
                  <input
                    type="text"
                    defaultValue={((data.additional as unknown as Record<string, string[]>)[key] || []).join(', ')}
                    onBlur={(e) =>
                      setData({
                        ...data,
                        additional: { ...data.additional, [key]: splitComma(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              ))}
            </div>
          )}

          {step === 8 && (
            <div className="space-y-5">
              <h2 className="text-base font-bold text-slate-900">Review, AI Optimize & Export</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Role Optimization
                </label>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {TARGET_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleGenerateWithAI}
                    disabled={aiLoading}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold hover:bg-blue-900 disabled:opacity-60"
                  >
                    {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>Optimize with AI</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Resume Template
                </label>
                <select
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {(templates.length > 0
                    ? templates
                    : [
                        { id: 'modern-professional', name: 'Modern Professional' },
                        { id: 'minimal-ats', name: 'Minimal ATS' },
                        { id: 'classic-corporate', name: 'Classic Corporate' },
                        { id: 'software-developer', name: 'Software Developer' },
                        { id: 'engineering-fresher', name: 'Engineering Fresher' },
                        { id: 'experienced-professional', name: 'Experienced Professional' },
                      ]
                  ).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleDownload('pdf')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('docx')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-semibold hover:bg-slate-50"
                >
                  <Download className="w-4 h-4 text-[#1E3A8A]" />
                  <span>Download DOCX</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/my-resumes')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold text-[#1E3A8A] hover:underline"
                >
                  View in My Resumes
                </button>
              </div>
            </div>
          )}

          {/* Prev / Next Navigation */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            {step < STEPS.length - 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold hover:bg-blue-900"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Live Preview */}
        <div className="lg:col-span-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Live ATS Preview ({templateName})
            </span>
          </div>
          <ResumePreview data={data} templateName={templateName} />
        </div>
      </div>
    </div>
  );
};
