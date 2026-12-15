import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import type { ResumeData, TemplateInfo } from '../types';
import { ResumePreview } from '../components/ResumePreview';

const SAMPLE_PREVIEW_DATA: ResumeData = {
  personal_info: {
    full_name: 'Aarav Sharma',
    professional_title: 'Software & Embedded Systems Engineer',
    email: 'aarav.sharma@example.com',
    phone: '+91-9876543210',
    location: 'Bengaluru, India',
    linkedin: 'linkedin.com/in/aaravsharma',
    github: 'github.com/aaravsharma',
    portfolio: '',
  },
  summary: {
    career_objective: '',
    professional_summary:
      'Detail-oriented engineer experienced in Python, C++, FastAPI, and embedded Linux. Built reliable REST services and real-time telemetry firmware.',
  },
  education: [
    {
      institution: 'National Institute of Technology',
      degree: 'B.Tech',
      department: 'Electronics & Communication Engineering',
      start_year: '2022',
      graduation_year: '2026',
      score: '8.8 CGPA',
      coursework: 'Data Structures, Embedded Systems, Operating Systems',
    },
  ],
  skills: {
    programming_languages: ['Python', 'C', 'C++', 'TypeScript', 'SQL'],
    frameworks: ['FastAPI', 'React'],
    software_tools: ['Git', 'Docker', 'Linux'],
    technologies: ['PostgreSQL', 'REST APIs', 'MQTT'],
    soft_skills: ['Problem Solving', 'Technical Documentation'],
    domain_skills: ['STM32', 'RTOS'],
  },
  experience: [
    {
      company_name: 'Apex IoT Labs',
      job_title: 'Software Engineering Intern',
      duration: 'May 2025 – Jul 2025',
      responsibilities: [
        'Developed FastAPI telemetry endpoints handling 500+ sensor payloads per minute.',
        'Automated regression test suites with pytest, reducing manual QA effort.',
      ],
      achievements: [],
      technologies: ['Python', 'FastAPI', 'PostgreSQL'],
    },
  ],
  projects: [
    {
      title: 'Real-Time Environmental Telemetry Node',
      description: 'Engineered low-power STM32 firmware and cloud ingestion dashboard.',
      technologies: ['C', 'STM32', 'Python', 'React'],
      contribution: 'Designed firmware state machine and backend API.',
      outcomes: 'Achieved 99.2% packet delivery across field tests.',
      link: 'github.com/aaravsharma/telemetry',
    },
  ],
  internships: [],
  certifications: [
    { name: 'AWS Cloud Practitioner', organization: 'Amazon Web Services', completion_date: '2025' },
  ],
  additional: {
    achievements: ['Finalist, National Robotics Hackathon'],
    awards: [],
    publications: [],
    languages: ['English', 'Hindi'],
    volunteer_experience: [],
  },
};

export const TemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<TemplateInfo[]>([]);
  const [selected, setSelected] = useState('modern-professional');

  useEffect(() => {
    api.getTemplates().then((res) => setTemplates(res.templates)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">ATS-Friendly Resume Templates</h1>
        <p className="text-sm text-slate-500">
          Single-column, standard-heading templates designed to parse cleanly in enterprise ATS systems.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          {templates.map((t) => (
            <div
              key={t.id}
              onClick={() => setSelected(t.id)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                selected === t.id
                  ? 'border-[#1E3A8A] bg-blue-50/50 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-blue-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">{t.name}</h3>
                {selected === t.id && <CheckCircle2 className="w-4 h-4 text-[#1E3A8A]" />}
              </div>
              <p className="text-xs text-slate-600 mt-1">{t.description}</p>
              <p className="text-[11px] font-semibold text-[#1E3A8A] mt-2">Best for: {t.best_for}</p>
            </div>
          ))}

          <button
            onClick={() => navigate(`/create-resume?template=${selected}`)}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-blue-900"
          >
            <span>Use Selected Template</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="lg:col-span-7">
          <ResumePreview data={SAMPLE_PREVIEW_DATA} templateName={selected} />
        </div>
      </div>
    </div>
  );
};
