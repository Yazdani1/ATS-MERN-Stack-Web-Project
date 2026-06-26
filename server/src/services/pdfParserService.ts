import * as pdfParseModule from 'pdf-parse';
const pdfParse = (pdfParseModule as any).default ?? pdfParseModule;
import { v4 as uuidv4 } from 'uuid';
import {
  ResumeSections,
  WorkExperienceEntry,
  TechnicalSkillCategory,
  PersonalProject,
  EducationEntry,
} from '../types/resume.types';

export async function extractResumeFromPdf(buffer: Buffer): Promise<ResumeSections> {
  const data = await pdfParse(buffer);
  const text = data.text;
  const lines = text.split('\n').map((l: string) => l.trim()).filter(Boolean);

  return {
    personalInfo: extractPersonalInfo(lines),
    profile: { content: extractProfile(lines) },
    workExperience: extractWorkExperience(lines),
    technicalSkills: extractTechnicalSkills(lines),
    personalProjects: extractProjects(lines),
    workCertificates: [],
    languages: extractLanguages(lines),
    education: extractEducation(lines),
  };
}

function extractPersonalInfo(lines: string[]) {
  const emailMatch = lines.join(' ').match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
  const phoneMatch = lines.join(' ').match(/\+?\d[\d\s\-().]{7,}/);
  const githubLine = lines.find((l) => /github\.com/i.test(l));
  const linkedinLine = lines.find((l) => /linkedin\.com/i.test(l));

  const addressLine = lines.find((l) =>
    /\d{4,5}\s+\w/.test(l) || /Germany|USA|UK|Berlin|Dortmund/i.test(l)
  );

  const workAuthLine = lines.find((l) => /blue card|visa|work permit|authoris/i.test(l));

  return {
    fullName: lines[0] ?? '',
    jobTitle: lines[1] ?? '',
    address: addressLine ?? '',
    email: emailMatch?.[0] ?? '',
    phone: phoneMatch?.[0]?.trim() ?? '',
    github: githubLine ?? '',
    linkedin: linkedinLine ?? '',
    workAuthorization: workAuthLine ?? '',
  };
}

function extractProfile(lines: string[]): string {
  const profileIdx = lines.findIndex((l) => /^PROFILE$/i.test(l));
  const nextSectionIdx = lines.findIndex(
    (l, i) => i > profileIdx && /^(WORK EXPERIENCE|TECHNICAL SKILLS|EDUCATION|PROJECTS)/i.test(l)
  );
  if (profileIdx === -1) return '';
  const slice = lines.slice(profileIdx + 1, nextSectionIdx === -1 ? profileIdx + 10 : nextSectionIdx);
  return slice.map((l) => `<p>${l}</p>`).join('');
}

function extractWorkExperience(lines: string[]): WorkExperienceEntry[] {
  const entries: WorkExperienceEntry[] = [];
  const startIdx = lines.findIndex((l) => /^WORK EXPERIENCE$/i.test(l));
  const endIdx = lines.findIndex(
    (l, i) => i > startIdx && /^(TECHNICAL SKILLS|EDUCATION|PROJECTS|PERSONAL PROJECTS)/i.test(l)
  );
  if (startIdx === -1) return entries;

  const section = lines.slice(startIdx + 1, endIdx === -1 ? undefined : endIdx);
  let current: Partial<WorkExperienceEntry> | null = null;

  const dateRangeRe = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}\s*[–\-]\s*(Present|\d{4})/i;
  const employmentTypeRe = /Full-Time|Part-Time|Working Student|Contract|Freelance/i;

  for (const line of section) {
    if (!line) continue;

    if (dateRangeRe.test(line) || employmentTypeRe.test(line)) {
      const dateMatch = line.match(dateRangeRe);
      const typeMatch = line.match(employmentTypeRe);
      if (current) {
        if (dateMatch) {
          const parts = dateMatch[0].split(/[–\-]/);
          current.startDate = parts[0]?.trim() ?? '';
          current.endDate = parts[1]?.trim() ?? '';
        }
        if (typeMatch) current.employmentType = typeMatch[0];
      }
      continue;
    }

    if (/^www\.|^http/i.test(line)) {
      if (current) current.companyWebsite = line;
      continue;
    }

    if (/^[•\-\*]/.test(line)) {
      if (current) {
        current.bullets = current.bullets ?? [];
        current.bullets.push(line.replace(/^[•\-\*]\s*/, ''));
      }
      continue;
    }

    if (line.length < 60 && /[A-Z]/.test(line[0])) {
      if (current) entries.push({ id: uuidv4(), bullets: [], companyWebsite: '', employmentType: '', startDate: '', endDate: '', location: '', ...current } as WorkExperienceEntry);
      current = { jobTitle: line, company: '', location: '', bullets: [] };
    } else if (current && !current.company) {
      const parts = line.split('|').map((p) => p.trim());
      current.company = parts[0] ?? '';
      current.location = parts[1] ?? '';
    }
  }

  if (current) entries.push({ id: uuidv4(), bullets: [], companyWebsite: '', employmentType: '', startDate: '', endDate: '', location: '', ...current } as WorkExperienceEntry);
  return entries;
}

function extractTechnicalSkills(lines: string[]): TechnicalSkillCategory[] {
  const startIdx = lines.findIndex((l) => /^TECHNICAL SKILLS$/i.test(l));
  const endIdx = lines.findIndex(
    (l, i) => i > startIdx && /^(PERSONAL PROJECTS|WORK EXPERIENCE CERTIFICATES|EDUCATION|WORK AUTHORISATION)/i.test(l)
  );
  if (startIdx === -1) return [];

  const section = lines.slice(startIdx + 1, endIdx === -1 ? startIdx + 20 : endIdx);
  const categories: TechnicalSkillCategory[] = [];

  const categoryRe = /^(Frontend|Backend|Databases|Auth & Security|Caching & Performance|Testing|Cloud & DevOps|Collaboration|AI Tools):\s*/i;

  for (const line of section) {
    const match = line.match(categoryRe);
    if (match) {
      categories.push({
        id: uuidv4(),
        category: match[1],
        skills: line.replace(categoryRe, '').trim(),
      });
    }
  }

  return categories;
}

function extractProjects(lines: string[]): PersonalProject[] {
  const projects: PersonalProject[] = [];
  const startIdx = lines.findIndex((l) => /^PERSONAL PROJECTS$/i.test(l));
  const endIdx = lines.findIndex(
    (l, i) => i > startIdx && /^(WORK EXPERIENCE CERTIFICATES|EDUCATION|LANGUAGES|WORK AUTHORIS)/i.test(l)
  );
  if (startIdx === -1) return projects;

  const section = lines.slice(startIdx + 1, endIdx === -1 ? undefined : endIdx);
  let current: Partial<PersonalProject> | null = null;

  for (const line of section) {
    if (!line) continue;
    if (/^Live Demo:/i.test(line)) {
      if (current) current.liveDemo = line.replace(/^Live Demo:\s*/i, '').trim();
      continue;
    }
    if (/^Source Code/i.test(line)) {
      if (current) {
        current.sourceCodeLinks = current.sourceCodeLinks ?? [];
        const label = line.match(/^(Source Code[^:]*)/i)?.[1] ?? 'Source Code';
        const url = line.replace(/^Source Code[^:]*:\s*/i, '').trim();
        current.sourceCodeLinks.push({ label, url });
      }
      continue;
    }
    if (/^[•\-\*]/.test(line)) {
      if (current) {
        current.bullets = current.bullets ?? [];
        current.bullets.push(line.replace(/^[•\-\*]\s*/, ''));
      }
      continue;
    }
    if (line.length < 80) {
      if (current) projects.push({ id: uuidv4(), bullets: [], liveDemo: '', sourceCodeLinks: [], ...current } as PersonalProject);
      current = { title: line, bullets: [], sourceCodeLinks: [] };
    }
  }
  if (current) projects.push({ id: uuidv4(), bullets: [], liveDemo: '', sourceCodeLinks: [], ...current } as PersonalProject);
  return projects;
}

function extractLanguages(lines: string[]): string[] {
  const idx = lines.findIndex((l) => /^LANGUAGES$/i.test(l));
  if (idx === -1) return [];
  const langLine = lines[idx + 1] ?? '';
  return langLine.split(/[|,]/).map((l) => l.trim()).filter(Boolean);
}

function extractEducation(lines: string[]): EducationEntry[] {
  const entries: EducationEntry[] = [];
  const startIdx = lines.findIndex((l) => /^EDUCATION$/i.test(l));
  if (startIdx === -1) return entries;

  const section = lines.slice(startIdx + 1, startIdx + 20);
  const dateRe = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)?\s*\d{4}\s*[–\-]?\s*(\d{4})?/i;

  let i = 0;
  while (i < section.length) {
    const line = section[i];
    if (!line || /^$/.test(line)) { i++; continue; }

    if (/master|bachelor|diploma|msc|bsc/i.test(line)) {
      const degree = line;
      const nextLine = section[i + 1] ?? '';
      const parts = nextLine.split('|').map((p) => p.trim());
      const institution = parts[0] ?? '';
      const location = parts[1] ?? '';
      const dateStr = parts[2] ?? '';
      const dateParts = dateStr.split(/[–\-]/).map((d) => d.trim());

      entries.push({
        id: uuidv4(),
        degree,
        institution,
        location,
        startDate: dateParts[0] ?? '',
        endDate: dateParts[1] ?? dateParts[0] ?? '',
      });
      i += 2;
    } else {
      i++;
    }
  }

  return entries;
}
