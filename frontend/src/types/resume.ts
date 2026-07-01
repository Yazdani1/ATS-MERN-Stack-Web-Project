export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  address: string;
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  portfolioUrl?: string;
  portfolioLabel?: string;
  workAuthorization: string;
  photoUrl?: string;
}

export interface WorkExperienceEntry {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  employmentType: string;
  companyWebsite: string;
  companyWebsiteLabel?: string;
  bullets: string[];
}

export interface TechnicalSkillCategory {
  id: string;
  category: string;
  skills: string;
}

export interface SourceCodeLink {
  label: string;
  url: string;
}

export interface PersonalProject {
  id: string;
  title: string;
  bullets: string[];
  liveDemo: string;
  sourceCodeLinks: SourceCodeLink[];
}

export interface WorkCertificate {
  id: string;
  company: string;
  certificateUrl: string;
}

export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
}

export interface ResumeSections {
  personalInfo: PersonalInfo;
  profile: { content: string };
  workExperience: WorkExperienceEntry[];
  technicalSkills: TechnicalSkillCategory[];
  personalProjects: PersonalProject[];
  workCertificates: WorkCertificate[];
  languages: string[];
  education: EducationEntry[];
}

export type SectionName = keyof ResumeSections;

export interface Resume {
  _id: string;
  originalFileUrl: string;
  originalFileName: string;
  sections: ResumeSections;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeListItem {
  _id: string;
  originalFileName: string;
  createdAt: string;
  updatedAt: string;
}

export interface AtsJobTitleMatch {
  score: number;
  cvTitle: string;
  jobTitle: string;
  note: string;
}

export interface AtsSectionScores {
  technicalSkills: number;
  workExperience: number;
  education: number;
  projects: number;
}

export interface AtsAnalysis {
  overallScore: number;
  shortlistProbability: number;
  jobTitleMatch: AtsJobTitleMatch;
  sectionScores: AtsSectionScores;
  matchedKeywords: string[];
  missingKeywords: string[];
  extraKeywords: string[];
  recommendations: string[];
  summary: string;
}
