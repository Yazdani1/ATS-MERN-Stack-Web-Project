import { ResumeSections } from '../types/resume.types';

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function generateAtsHtml(sections: ResumeSections): string {
  const { personalInfo, profile, workExperience, technicalSkills, personalProjects, workCertificates, languages, education } = sections;

  const sectionHeader = (title: string) => `
    <div class="section-header">${escapeHtml(title)}</div>
  `;

  const bullets = (items: string[]) =>
    items.length > 0
      ? `<ul>${items.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
      : '';

  const workExpHtml = workExperience
    .map(
      (w) => `
      <div class="entry">
        <div class="entry-header">
          <span class="entry-title">${escapeHtml(w.jobTitle)}</span>
        </div>
        <div class="entry-meta">
          ${[w.company, w.location].filter(Boolean).map(escapeHtml).join(' | ')}
          ${w.startDate ? ` | ${escapeHtml(w.startDate)} – ${escapeHtml(w.endDate || 'Present')}` : ''}
          ${w.employmentType ? ` | ${escapeHtml(w.employmentType)}` : ''}
        </div>
        ${bullets(w.bullets)}
        ${w.companyWebsite ? `<div class="website">Company website: ${escapeHtml(w.companyWebsite)}</div>` : ''}
      </div>`
    )
    .join('');

  const skillsHtml = technicalSkills
    .map(
      (s) => `<div class="skill-row"><strong>${escapeHtml(s.category)}:</strong> ${escapeHtml(s.skills)}</div>`
    )
    .join('');

  const projectsHtml = personalProjects
    .map(
      (p) => `
      <div class="entry">
        <div class="entry-title">${escapeHtml(p.title)}</div>
        ${bullets(p.bullets)}
        ${p.liveDemo ? `<div class="project-link"><strong>Live Demo:</strong> ${escapeHtml(p.liveDemo)}</div>` : ''}
        ${p.sourceCodeLinks.map((l) => `<div class="project-link"><strong>${escapeHtml(l.label)}:</strong> ${escapeHtml(l.url)}</div>`).join('')}
      </div>`
    )
    .join('');

  const certsHtml = workCertificates
    .map((c) => `<div class="cert-row"><strong>${escapeHtml(c.company)}:</strong> ${escapeHtml(c.certificateUrl)}</div>`)
    .join('');

  const eduHtml = education
    .map(
      (e) => `
      <div class="entry">
        <div class="entry-title">${escapeHtml(e.degree)}</div>
        <div class="entry-meta">
          ${[e.institution, e.location].filter(Boolean).map(escapeHtml).join(' | ')}
          ${e.startDate ? ` | ${escapeHtml(e.startDate)} – ${escapeHtml(e.endDate)}` : ''}
        </div>
      </div>`
    )
    .join('');

  const profileText = stripHtml(profile.content);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: Arial, sans-serif;
    font-size: 10.5pt;
    line-height: 1.45;
    color: #000;
    padding: 0.75in;
    background: #fff;
  }
  .name {
    font-size: 20pt;
    font-weight: bold;
    text-align: center;
    margin-bottom: 2px;
  }
  .job-title {
    font-size: 12pt;
    font-weight: bold;
    text-align: center;
    margin-bottom: 6px;
  }
  .contact-row {
    text-align: center;
    font-size: 9.5pt;
    margin-bottom: 3px;
    color: #222;
  }
  .work-auth {
    text-align: center;
    font-size: 9pt;
    color: #444;
    margin-bottom: 14px;
  }
  .section-header {
    font-size: 11pt;
    font-weight: bold;
    text-transform: uppercase;
    border-bottom: 1.5px solid #000;
    padding-bottom: 2px;
    margin-top: 14px;
    margin-bottom: 6px;
    letter-spacing: 0.5px;
  }
  .entry { margin-bottom: 8px; }
  .entry-header { display: flex; justify-content: space-between; }
  .entry-title { font-weight: bold; font-size: 10.5pt; }
  .entry-meta { font-size: 9.5pt; color: #333; margin-bottom: 2px; }
  ul { padding-left: 18px; margin: 3px 0; }
  li { margin-bottom: 2px; }
  .skill-row { margin-bottom: 3px; font-size: 10pt; }
  .project-link { font-size: 9.5pt; color: #333; margin-top: 2px; }
  .cert-row { margin-bottom: 3px; }
  .website { font-size: 9pt; color: #555; }
</style>
</head>
<body>
  <div class="name">${escapeHtml(personalInfo.fullName)}</div>
  <div class="job-title">${escapeHtml(personalInfo.jobTitle)}</div>
  <div class="contact-row">
    ${[personalInfo.address, personalInfo.email, personalInfo.phone].filter(Boolean).map(escapeHtml).join(' | ')}
  </div>
  ${personalInfo.github || personalInfo.linkedin ? `
  <div class="contact-row">
    ${[personalInfo.github, personalInfo.linkedin].filter(Boolean).map(escapeHtml).join(' | ')}
  </div>` : ''}
  ${personalInfo.workAuthorization ? `<div class="work-auth">${escapeHtml(personalInfo.workAuthorization)}</div>` : ''}

  ${profileText ? `${sectionHeader('PROFILE')}<p>${escapeHtml(profileText)}</p>` : ''}

  ${workExpHtml ? `${sectionHeader('WORK EXPERIENCE')}${workExpHtml}` : ''}

  ${skillsHtml ? `${sectionHeader('TECHNICAL SKILLS')}${skillsHtml}` : ''}

  ${projectsHtml ? `${sectionHeader('PERSONAL PROJECTS')}${projectsHtml}` : ''}

  ${certsHtml ? `${sectionHeader('WORK EXPERIENCE CERTIFICATES')}${certsHtml}` : ''}

  ${personalInfo.workAuthorization ? `${sectionHeader('WORK AUTHORISATION')}<p>${escapeHtml(personalInfo.workAuthorization)}</p>` : ''}

  ${languages.length > 0 ? `${sectionHeader('LANGUAGES')}<p>${languages.map(escapeHtml).join(' | ')}</p>` : ''}

  ${eduHtml ? `${sectionHeader('EDUCATION')}${eduHtml}` : ''}
</body>
</html>`;
}
