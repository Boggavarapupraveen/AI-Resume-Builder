import React from 'react';
import type { ResumeData } from '../types';

interface ResumePreviewProps {
  data: ResumeData;
  templateName?: string;
}

const TEMPLATE_CONFIG: Record<
  string,
  { accent: string; order: string[]; fontClass: string }
> = {
  'modern-professional': {
    accent: '#1E3A8A',
    order: ['summary', 'skills', 'experience', 'projects', 'internships', 'education', 'certifications', 'additional'],
    fontClass: 'font-sans',
  },
  'minimal-ats': {
    accent: '#0F172A',
    order: ['summary', 'experience', 'projects', 'skills', 'education', 'internships', 'certifications', 'additional'],
    fontClass: 'font-sans',
  },
  'classic-corporate': {
    accent: '#1E293B',
    order: ['summary', 'experience', 'education', 'skills', 'projects', 'internships', 'certifications', 'additional'],
    fontClass: 'font-serif',
  },
  'software-developer': {
    accent: '#1D4ED8',
    order: ['summary', 'skills', 'experience', 'projects', 'education', 'internships', 'certifications', 'additional'],
    fontClass: 'font-sans',
  },
  'engineering-fresher': {
    accent: '#0F4C81',
    order: ['summary', 'education', 'skills', 'projects', 'internships', 'certifications', 'experience', 'additional'],
    fontClass: 'font-sans',
  },
  'experienced-professional': {
    accent: '#172554',
    order: ['summary', 'experience', 'skills', 'projects', 'certifications', 'education', 'internships', 'additional'],
    fontClass: 'font-sans',
  },
};

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  data,
  templateName = 'modern-professional',
}) => {
  const cfg = TEMPLATE_CONFIG[templateName] || TEMPLATE_CONFIG['modern-professional'];
  const pi = data.personal_info;
  const contacts = [pi.email, pi.phone, pi.location, pi.linkedin, pi.github, pi.portfolio].filter(
    (x) => x && x.trim()
  );

  const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
    <div className="mt-4 mb-1.5">
      <h3
        className="text-xs font-bold uppercase tracking-wider"
        style={{ color: cfg.accent }}
      >
        {title}
      </h3>
      <div className="h-[1.5px] w-full mt-0.5" style={{ backgroundColor: cfg.accent }} />
    </div>
  );

  const renderSection = (key: string) => {
    switch (key) {
      case 'summary': {
        const text = (data.summary.professional_summary || data.summary.career_objective || '').trim();
        if (!text) return null;
        return (
          <div key="summary">
            <SectionHeader title="Professional Summary" />
            <p className="text-[11px] leading-relaxed text-slate-800">{text}</p>
          </div>
        );
      }
      case 'skills': {
        const sk = data.skills;
        const rows = [
          ['Programming Languages', sk.programming_languages],
          ['Frameworks', sk.frameworks],
          ['Software & Tools', sk.software_tools],
          ['Technologies', sk.technologies],
          ['Domain Skills', sk.domain_skills],
          ['Soft Skills', sk.soft_skills],
        ].filter(([, list]) => Array.isArray(list) && list.length > 0) as [string, string[]][];
        if (!rows.length) return null;
        return (
          <div key="skills">
            <SectionHeader title="Technical Skills" />
            <div className="space-y-0.5 text-[11px] text-slate-800">
              {rows.map(([label, list]) => (
                <div key={label}>
                  <span className="font-semibold text-slate-900">{label}: </span>
                  <span>{list.join(', ')}</span>
                </div>
              ))}
            </div>
          </div>
        );
      }
      case 'experience': {
        if (!data.experience.length) return null;
        return (
          <div key="experience">
            <SectionHeader title="Work Experience" />
            <div className="space-y-2.5">
              {data.experience.map((exp, idx) => (
                <div key={idx}>
                  <div className="flex flex-wrap justify-between text-[11px] font-bold text-slate-900">
                    <span>
                      {exp.job_title}
                      {exp.company_name ? ` — ${exp.company_name}` : ''}
                    </span>
                    <span className="font-medium text-slate-600">{exp.duration}</span>
                  </div>
                  <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-[11px] text-slate-800">
                    {[...exp.responsibilities, ...exp.achievements]
                      .filter((b) => b.trim())
                      .map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                  </ul>
                  {exp.technologies.length > 0 && (
                    <p className="text-[10.5px] italic text-slate-600 mt-0.5">
                      Technologies: {exp.technologies.join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }
      case 'projects': {
        if (!data.projects.length) return null;
        return (
          <div key="projects">
            <SectionHeader title="Projects" />
            <div className="space-y-2">
              {data.projects.map((proj, idx) => (
                <div key={idx}>
                  <div className="flex flex-wrap justify-between text-[11px] font-bold text-slate-900">
                    <span>{proj.title || 'Project'}</span>
                    {proj.link && <span className="font-normal text-blue-700">{proj.link}</span>}
                  </div>
                  <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-[11px] text-slate-800">
                    {proj.description && <li>{proj.description}</li>}
                    {proj.contribution && (
                      <li>
                        <span className="font-semibold">Contribution: </span>
                        {proj.contribution}
                      </li>
                    )}
                    {proj.outcomes && (
                      <li>
                        <span className="font-semibold">Outcome: </span>
                        {proj.outcomes}
                      </li>
                    )}
                  </ul>
                  {proj.technologies.length > 0 && (
                    <p className="text-[10.5px] italic text-slate-600 mt-0.5">
                      Technologies: {proj.technologies.join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }
      case 'internships': {
        if (!data.internships.length) return null;
        return (
          <div key="internships">
            <SectionHeader title="Internships" />
            <div className="space-y-2">
              {data.internships.map((intern, idx) => (
                <div key={idx}>
                  <div className="flex flex-wrap justify-between text-[11px] font-bold text-slate-900">
                    <span>
                      {intern.role}
                      {intern.organization ? ` — ${intern.organization}` : ''}
                    </span>
                    <span className="font-medium text-slate-600">{intern.duration}</span>
                  </div>
                  {intern.description && (
                    <ul className="list-disc pl-4 mt-0.5 text-[11px] text-slate-800">
                      <li>{intern.description}</li>
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }
      case 'education': {
        const valid = data.education.filter((e) => e.institution || e.degree);
        if (!valid.length) return null;
        return (
          <div key="education">
            <SectionHeader title="Education" />
            <div className="space-y-1.5">
              {valid.map((edu, idx) => (
                <div key={idx} className="text-[11px]">
                  <div className="flex flex-wrap justify-between font-bold text-slate-900">
                    <span>
                      {edu.degree}
                      {edu.department ? ` in ${edu.department}` : ''}
                    </span>
                    <span className="font-medium text-slate-600">
                      {[edu.start_year, edu.graduation_year].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between text-slate-700">
                    <span>{edu.institution}</span>
                    {edu.score && <span className="font-medium">{edu.score}</span>}
                  </div>
                  {edu.coursework && (
                    <p className="text-[10.5px] italic text-slate-600">
                      Coursework: {edu.coursework}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }
      case 'certifications': {
        if (!data.certifications.length) return null;
        return (
          <div key="certifications">
            <SectionHeader title="Certifications" />
            <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-800">
              {data.certifications.map((c, idx) => (
                <li key={idx}>
                  {[c.name, c.organization, c.completion_date].filter(Boolean).join(' — ')}
                </li>
              ))}
            </ul>
          </div>
        );
      }
      case 'additional': {
        const add = data.additional;
        const rows = [
          ['Achievements', add.achievements],
          ['Awards', add.awards],
          ['Publications', add.publications],
          ['Languages', add.languages],
          ['Volunteer Experience', add.volunteer_experience],
        ].filter(([, list]) => Array.isArray(list) && list.length > 0) as [string, string[]][];
        if (!rows.length) return null;
        return (
          <div key="additional">
            <SectionHeader title="Additional Information" />
            <div className="space-y-0.5 text-[11px] text-slate-800">
              {rows.map(([label, list]) => (
                <div key={label}>
                  <span className="font-semibold text-slate-900">{label}: </span>
                  <span>{list.join(', ')}</span>
                </div>
              ))}
            </div>
          </div>
        );
      }
      default:
        return null;
    }
  };

  return (
    <div
      className={`bg-white border border-slate-200 shadow-sm rounded-lg p-7 text-slate-900 min-h-[680px] ${cfg.fontClass}`}
    >
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-extrabold tracking-tight" style={{ color: cfg.accent }}>
          {pi.full_name || 'Your Full Name'}
        </h1>
        {pi.professional_title && (
          <p className="text-xs font-semibold text-slate-700 mt-0.5">{pi.professional_title}</p>
        )}
        {contacts.length > 0 && (
          <p className="text-[10.5px] text-slate-600 mt-1.5 leading-snug">
            {contacts.join('  |  ')}
          </p>
        )}
      </div>
      <div>{cfg.order.map((sec) => renderSection(sec))}</div>
    </div>
  );
};
