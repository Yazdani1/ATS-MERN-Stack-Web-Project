import { ResumeSections } from '../types/resume.types';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ensureHttp(url: string): string {
  if (!url) return '';
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function linkTag(url: string, label?: string, newTab = false): string {
  const href = escapeHtml(ensureHttp(url));
  const text = escapeHtml(label ?? url);
  const target = newTab ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<a href="${href}"${target}>${text}</a>`;
}

function profileToHtml(html: string): string {
  if (!html) return '';

  if (html.includes('<li>') || html.includes('<ul>')) {
    const items: string[] = [];
    const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
    let m: RegExpExecArray | null;
    while ((m = liRegex.exec(html)) !== null) {
      const text = m[1].replace(/<[^>]+>/g, '').trim();
      if (text) items.push(text);
    }
    if (items.length > 0) {
      return `<ul>${items.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>`;
    }
  }

  if (html.includes('<p>')) {
    const paras: string[] = [];
    const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let m: RegExpExecArray | null;
    while ((m = pRegex.exec(html)) !== null) {
      const text = m[1].replace(/<[^>]+>/g, '').trim();
      if (text) paras.push(text);
    }
    if (paras.length > 1) {
      return `<ul>${paras.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>`;
    }
    if (paras.length === 1) return `<p>${escapeHtml(paras[0])}</p>`;
  }

  const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return plain ? `<ul><li>${escapeHtml(plain)}</li></ul>` : '';
}

function skillsToHtml(technicalSkills: string): string {
  if (!technicalSkills.trim()) return '';

  if (technicalSkills.includes('<')) {
    const rows: string[] = [];
    const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let m: RegExpExecArray | null;
    while ((m = pRegex.exec(technicalSkills)) !== null) {
      const inner = m[1].replace(/<br\s*\/?>/gi, '').trim();
      if (!inner) continue;
      // If user already applied bold/italic manually, render as-is
      if (inner.includes('<strong>') || inner.includes('<em>')) {
        rows.push(`<div class="skill-row">${inner}</div>`);
        continue;
      }
      // Auto-bold the category (text before first colon)
      const text = inner.replace(/<[^>]+>/g, '').trim();
      if (!text) continue;
      const colonIdx = text.indexOf(':');
      if (colonIdx > 0) {
        const category = text.substring(0, colonIdx).trim();
        const skills = text.substring(colonIdx + 1).trim();
        rows.push(`<div class="skill-row"><strong>${escapeHtml(category)}:</strong> ${escapeHtml(skills)}</div>`);
      } else {
        rows.push(`<div class="skill-row">${escapeHtml(text)}</div>`);
      }
    }
    return rows.join('');
  }

  return technicalSkills
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => {
      const colonIdx = line.indexOf(':');
      if (colonIdx > 0) {
        const category = line.substring(0, colonIdx).trim();
        const skills = line.substring(colonIdx + 1).trim();
        return `<div class="skill-row"><strong>${escapeHtml(category)}:</strong> ${escapeHtml(skills)}</div>`;
      }
      return `<div class="skill-row">${escapeHtml(line.trim())}</div>`;
    })
    .join('');
}

export function generateAtsHtml(sections: ResumeSections): string {
  const {
    personalInfo, profile, workExperience, technicalSkills,
    personalProjects, workCertificates, languages, education,
  } = sections;

  const sectionHeader = (title: string) =>
    `<div class="section-header">${escapeHtml(title)}</div>`;

  // Work experience
  const workExpHtml = workExperience.map((w) => {
    // Right side of title row: date range only
    const dateStr = w.startDate
      ? (w.endDate && w.endDate !== w.startDate
          ? `${escapeHtml(w.startDate)} – ${escapeHtml(w.endDate)}`
          : escapeHtml(w.startDate))
      : '';

    // Left side: job title + employment type inline
    const titleHtml = w.employmentType
      ? `${escapeHtml(w.jobTitle)} <span class="emp-type">| ${escapeHtml(w.employmentType)}</span>`
      : escapeHtml(w.jobTitle);

    // Second line: company + location
    const metaParts: string[] = [];
    if (w.company) metaParts.push(`<strong>${escapeHtml(w.company)}</strong>`);
    if (w.location) metaParts.push(escapeHtml(w.location));

    const bulletsHtml = w.bullets.filter(Boolean).length > 0
      ? `<ul>${w.bullets.filter(Boolean).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
      : '';

    return `
      <div class="entry">
        <div class="entry-header">
          <div class="entry-title">${titleHtml}</div>
          ${dateStr ? `<div class="entry-dates">${dateStr}</div>` : ''}
        </div>
        ${metaParts.length > 0 ? `<div class="entry-meta">${metaParts.join(' | ')}</div>` : ''}
        ${bulletsHtml}
        ${w.companyWebsite ? `<div class="website">${escapeHtml(w.companyWebsiteLabel?.trim() || 'Company website')}: ${linkTag(w.companyWebsite)}</div>` : ''}
      </div>`;
  }).join('');

  // Technical skills — TipTap HTML rendered directly (bold categories via <strong>);
  // falls back to line-parsing for legacy plain-text format
  const skillsHtml = skillsToHtml(technicalSkills);

  // Projects: Live Demo + Source Code as bullet points inside the same list
  const projectsHtml = personalProjects.map((p) => {
    const listItems: string[] = [
      ...p.bullets.filter(Boolean).map((b) => `<li>${escapeHtml(b)}</li>`),
    ];
    if (p.liveDemo) {
      listItems.push(`<li><strong>Live Demo:</strong> ${linkTag(p.liveDemo)}</li>`);
    }
    p.sourceCodeLinks.forEach((l) => {
      if (l.url) listItems.push(`<li><strong>${escapeHtml(l.label)}:</strong> ${linkTag(l.url)}</li>`);
    });

    return `
      <div class="entry">
        <div class="entry-title">${escapeHtml(p.title)}</div>
        ${listItems.length > 0 ? `<ul>${listItems.join('')}</ul>` : ''}
      </div>`;
  }).join('');

  // Certificates
  const certsHtml = workCertificates.map((c) => {
    const urlDisplay = c.certificateUrl ? ` ${linkTag(c.certificateUrl, 'View Reference Letter')}` : '';
    return `<div class="cert-row"><strong>${escapeHtml(c.company)}:</strong>${urlDisplay}</div>`;
  }).join('');

  // Education
  const eduHtml = education.map((e) => {
    const metaParts: string[] = [];
    if (e.institution) metaParts.push(escapeHtml(e.institution));
    if (e.location) metaParts.push(escapeHtml(e.location));
    if (e.startDate || e.endDate) {
      const dateStr = e.startDate && e.endDate && e.startDate !== e.endDate
        ? `${escapeHtml(e.startDate)} - ${escapeHtml(e.endDate)}`
        : escapeHtml(e.endDate || e.startDate);
      metaParts.push(dateStr);
    }

    return `
      <div class="entry">
        <div class="entry-title">${escapeHtml(e.degree)}</div>
        ${metaParts.length > 0 ? `<div class="entry-meta">${metaParts.join(' | ')}</div>` : ''}
      </div>`;
  }).join('');

  const profileHtml = profileToHtml(profile.content);
  const hasPhoto = !!(personalInfo.photoUrl?.trim());
  const align = hasPhoto ? 'left' : 'center';

  const addressRow = personalInfo.address ? escapeHtml(personalInfo.address.split('|')[0].trim()) : '';
  const contactRow = [
    personalInfo.email ? escapeHtml(personalInfo.email) : '',
    personalInfo.phone ? escapeHtml(personalInfo.phone) : '',
    personalInfo.github?.match(/github/i) ? linkTag(personalInfo.github, 'GitHub', true) : '',
    personalInfo.linkedin?.match(/linkedin/i) ? linkTag(personalInfo.linkedin, 'LinkedIn', true) : '',
    personalInfo.portfolioUrl ? linkTag(personalInfo.portfolioUrl, personalInfo.portfolioLabel?.trim() || 'Portfolio', true) : '',
  ].filter(Boolean).join(' | ');

  const socialRow = '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(personalInfo.fullName)} — CV</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: Arial, sans-serif;
    font-size: 10.5pt;
    line-height: 1.5;
    color: #000;
    background: #fff;
  }
  .cv-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16pt; margin-bottom: 12pt; }
  .header-text { flex: 1; }
  .header-photo { flex-shrink: 0; }
  .profile-photo { width: 95pt; height: 118pt; object-fit: cover; border-radius: 4pt; display: block; border: 1pt solid #bbb; }
  .name {
    font-size: 22pt;
    font-weight: bold;
    text-align: ${align};
    margin-bottom: 1px;
  }
  .job-title-header {
    font-size: 12pt;
    font-weight: bold;
    text-align: ${align};
    margin-bottom: 5px;
  }
  .address-row {
    text-align: ${align};
    font-size: 9.5pt;
    margin-bottom: 2px;
    margin-top: 7pt;
    color: #111;
  }
  .contact-row {
    text-align: ${align};
    font-size: 9.5pt;
    margin-bottom: 2px;
    color: #111;
  }
  .work-auth-header {
    text-align: ${align};
    font-size: 9.5pt;
    font-weight: bold;
    color: #111;
    margin-bottom: 4px;
    margin-top: 7pt;
  }
  .section-header {
    font-size: 10.5pt;
    font-weight: bold;
    text-transform: uppercase;
    border-bottom: 1px solid #000;
    padding-bottom: 1px;
    margin-top: 11px;
    margin-bottom: 5px;
  }
  .entry { margin-bottom: 8px; }
  .entry-header { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; padding-right: 6pt; }
  .entry-title { font-weight: bold; font-size: 10.5pt; }
  .emp-type { font-size: 9.5pt; font-weight: bold; color: #000; }
  .entry-dates { font-size: 9.5pt; font-weight: bold; white-space: nowrap; text-align: right; flex-shrink: 0; }
  .entry-meta { font-size: 9.5pt; color: #000; margin-bottom: 2px; padding-left: 10pt; }
  .nowrap { white-space: nowrap; }
  ul { padding-left: 22px; margin: 4px 0 2px 12px; list-style-type: disc; }
  li { margin-bottom: 3px; font-size: 10pt; line-height: 1.5; padding-left: 2px; }
  .skill-row { margin-bottom: 3px; font-size: 10pt; line-height: 1.5; }
  .website { font-size: 9pt; color: #333; margin-top: 2px; }
  .cert-row { margin-bottom: 3px; font-size: 10pt; }
  p { margin-bottom: 3px; font-size: 10pt; }
  a { color: #1155CC; text-decoration: underline; }
</style>
</head>
<body>

  <div class="cv-header">
    <div class="header-text">
      <div class="name">${escapeHtml(personalInfo.fullName)}</div>
      <div class="job-title-header">${escapeHtml(personalInfo.jobTitle)}</div>
      ${addressRow ? `<div class="address-row">${addressRow}</div>` : ''}
      ${contactRow ? `<div class="contact-row">${contactRow}</div>` : ''}
      ${socialRow ? `<div class="contact-row">${socialRow}</div>` : ''}
      ${personalInfo.workAuthorization ? `<div class="work-auth-header">${escapeHtml(personalInfo.workAuthorization)}</div>` : ''}
    </div>
    ${hasPhoto ? `<div class="header-photo"><img src="${escapeHtml(personalInfo.photoUrl!)}" class="profile-photo" alt="" /></div>` : ''}
  </div>

  ${profileHtml ? `${sectionHeader('PROFILE')}${profileHtml}` : ''}

  ${workExpHtml ? `${sectionHeader('WORK EXPERIENCE')}${workExpHtml}` : ''}

  ${skillsHtml ? `${sectionHeader('TECHNICAL SKILLS')}${skillsHtml}` : ''}

  ${projectsHtml ? `${sectionHeader('PERSONAL PROJECTS')}${projectsHtml}` : ''}

  ${certsHtml ? `${sectionHeader('REFERENCES')}${certsHtml}` : ''}

  ${languages.length > 0 ? `${sectionHeader('LANGUAGES')}<p>${languages.map(escapeHtml).join(' | ')}</p>` : ''}

  ${eduHtml ? `${sectionHeader('EDUCATION')}${eduHtml}` : ''}

</body>
</html>`;
}
