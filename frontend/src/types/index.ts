export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface PersonalInfo {
  full_name: string;
  professional_title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
}

export interface SummarySection {
  career_objective: string;
  professional_summary: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  department: string;
  start_year: string;
  graduation_year: string;
  score: string;
  coursework: string;
}

export interface TechnicalSkills {
  programming_languages: string[];
  frameworks: string[];
  software_tools: string[];
  technologies: string[];
  soft_skills: string[];
  domain_skills: string[];
}

export interface WorkExperienceItem {
  company_name: string;
  job_title: string;
  duration: string;
  responsibilities: string[];
  achievements: string[];
  technologies: string[];
}

export interface ProjectItem {
  title: string;
  description: string;
  technologies: string[];
  contribution: string;
  outcomes: string;
  link: string;
}

export interface InternshipItem {
  role: string;
  organization: string;
  duration: string;
  description: string;
}

export interface CertificationItem {
  name: string;
  organization: string;
  completion_date: string;
}

export interface AdditionalInfo {
  achievements: string[];
  awards: string[];
  publications: string[];
  languages: string[];
  volunteer_experience: string[];
}

export interface ResumeData {
  personal_info: PersonalInfo;
  summary: SummarySection;
  education: EducationItem[];
  skills: TechnicalSkills;
  experience: WorkExperienceItem[];
  projects: ProjectItem[];
  internships: InternshipItem[];
  certifications: CertificationItem[];
  additional: AdditionalInfo;
}

export interface ResumeRecord {
  id: number;
  user_id: number;
  resume_title: string;
  resume_data: ResumeData;
  template_name: string;
  created_at: string;
  updated_at: string;
}

export interface CategoryScores {
  keyword_match: number;
  skills_match: number;
  experience_relevance: number;
  resume_structure: number;
  education: number;
  readability: number;
}

export interface ATSAnalysisResult {
  id?: number;
  overall_score: number;
  score_label: string;
  mode: 'job_specific' | 'general_quality';
  category_scores: CategoryScores;
  matched_keywords: string[];
  missing_keywords: string[];
  missing_skills: string[];
  weak_sections: string[];
  formatting_issues: string[];
  grammar_issues: string[];
  recommendations: string[];
  methodology: string;
  disclaimer: string;
  extracted_text_preview?: string;
  created_at?: string;
}

export interface ATSHistoryItem {
  id: number;
  resume_id: number | null;
  job_title: string;
  overall_score: number;
  score_label: string;
  mode: string;
  category_scores: CategoryScores;
  matched_keywords: string[];
  missing_keywords: string[];
  recommendations: string[];
  created_at: string;
}

export interface JobMatchResult {
  compatibility_score: number;
  score_label: string;
  required_skills: string[];
  preferred_skills: string[];
  important_keywords: string[];
  responsibilities: string[];
  qualifications: string[];
  matched_keywords: string[];
  missing_skills: string[];
  missing_keywords: string[];
  highlight_suggestions: string[];
  tailored_summary?: string | null;
}

export interface TemplateInfo {
  id: string;
  name: string;
  description: string;
  best_for: string;
  accent_color: string;
  ats_friendly: boolean;
  section_order: string[];
}

export interface JobApplicationItem {
  id: number;
  user_id: number;
  company_name: string;
  job_title: string;
  resume_id: number | null;
  application_status: string;
  created_at: string;
}

export const EMPTY_RESUME_DATA: ResumeData = {
  personal_info: {
    full_name: '',
    professional_title: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    portfolio: '',
  },
  summary: {
    career_objective: '',
    professional_summary: '',
  },
  education: [
    {
      institution: '',
      degree: '',
      department: '',
      start_year: '',
      graduation_year: '',
      score: '',
      coursework: '',
    },
  ],
  skills: {
    programming_languages: [],
    frameworks: [],
    software_tools: [],
    technologies: [],
    soft_skills: [],
    domain_skills: [],
  },
  experience: [],
  projects: [],
  internships: [],
  certifications: [],
  additional: {
    achievements: [],
    awards: [],
    publications: [],
    languages: [],
    volunteer_experience: [],
  },
};
