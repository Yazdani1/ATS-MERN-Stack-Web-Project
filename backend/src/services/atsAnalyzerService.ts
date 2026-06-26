import { ResumeSections } from '../types/resume.types';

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

// ─── Comprehensive stop words ──────────────────────────────────────────────────
const STOP_WORDS = new Set([
  // Articles / conjunctions / prepositions
  'a','an','the','and','or','but','in','on','at','to','for','of','with','by',
  'from','into','through','during','before','after','above','below','between',
  'as','if','not','no','nor','so','yet','both','either','neither','than',
  'up','about','such','too','very','just','any','all','each','few','more',
  'most','other','this','that','these','those','our','your','their','its',
  'we','you','they','us','them','who','what','how','why','when','where',
  // Common verbs
  'is','are','was','were','be','been','being','have','has','had','do','does',
  'did','will','would','could','should','may','might','shall','can','get',
  'make','take','use','using','used','work','working','worked','build','building',
  'built','set','setting','combine','combines','ensure','ensuring','know','knowing',
  'move','moving','ship','shipping','shipped','own','owning','owned','find',
  'think','want','need','help','helps','include','including','included','add',
  // Generic job-posting words
  'role','position','candidate','opportunity','responsibilities','requirements',
  'qualifications','experience','minimum','required','must','preferred','plus',
  'years','year','day','one','two','three','four','five','six','seven','eight',
  'nine','ten','least','least','most','best','well','clear','fast','high','low',
  // Generic business / culture words
  'team','teams','company','startup','product','products','business','office',
  'culture','ownership','mission','ambition','standard','standards','global',
  'international','growing','growth','scaling','scaled','flat','hierarchy',
  'decision','decisions','process','speed','priority','velocity','debt',
  'former','founder','founders','founding','deep','strong','good','great',
  'right','wrong','simple','clever','serious','seriously','hard','easy',
  'new','old','next','last','first','second','different','same','full','open',
  'end','ends','idea','ideas','outcome','outcomes','goal','goals','day','week',
  'month','fast','faster','big','small','large','short','long','real','actual',
  'deal','advisory','corporate','finance','strategy','strategies','focused',
  'focus','combine','competitive','compensation','bonus','benefits','events',
  'modern','steep','empty','claim','ask','argue','commit','trade','kill','leave',
  'find','gift','mistake','mistakes','twice','once','less','lose','gain','share',
  'basis','base','upside','workload','resources','resourcefulness','ambiguity',
  'setup','hybrid','relocation','request','available','tax','free','flat',
  'equal','opportunity','employer','genders','diverse','backgrounds','qualified',
  'applications','welcome','value','perspectives','poster','added','authorized',
  'impressive','impressive','comfortable','comfort','drive',
]);

// ─── Synonym groups ────────────────────────────────────────────────────────────
const SYNONYM_GROUPS: string[][] = [
  // Frontend frameworks
  ['react','react.js','reactjs'],
  ['next','next.js','nextjs'],
  ['vue','vue.js','vuejs'],
  ['angular','angularjs'],
  ['svelte','sveltekit'],
  ['remix'],
  ['react native'],
  // State management
  ['redux','redux toolkit'],
  ['zustand'],
  ['mobx'],
  ['react query','tanstack query'],
  ['context api'],
  // Styling
  ['tailwind','tailwindcss','tailwind css'],
  ['bootstrap'],
  ['sass','scss'],
  ['styled-components','styled components'],
  ['material ui','mui','material-ui'],
  ['shadcn'],
  // Languages
  ['typescript','ts'],
  ['javascript','js'],
  ['python'],
  ['go','golang'],
  ['java'],
  ['.net','dotnet','c#'],
  ['rust'],
  ['kotlin'],
  ['swift'],
  ['html'],
  ['css'],
  // Backend frameworks
  ['node','node.js','nodejs'],
  ['express','express.js','expressjs'],
  ['fastapi'],
  ['django'],
  ['flask'],
  ['graphql'],
  ['rest','restful','rest api','rest apis'],
  ['websocket','websockets','socket.io'],
  ['grpc'],
  // Databases
  ['postgresql','postgres','psql'],
  ['mongodb','mongo'],
  ['mysql'],
  ['redis'],
  ['sql'],
  ['elasticsearch'],
  ['sqlite'],
  // Cloud / DevOps
  ['aws','amazon web services'],
  ['gcp','google cloud'],
  ['azure'],
  ['docker'],
  ['kubernetes','k8s'],
  ['ci/cd','cicd','github actions','azure devops'],
  ['nginx'],
  ['linux'],
  ['vercel'],
  ['netlify'],
  ['heroku'],
  ['cloudflare'],
  // Auth
  ['jwt','json web token'],
  ['oauth','oauth2'],
  // Testing
  ['jest'],
  ['vitest'],
  ['cypress'],
  ['playwright'],
  ['mocha'],
  ['chai'],
  ['react testing library'],
  ['pytest'],
  // Tools / Practices
  ['git','github','gitlab'],
  ['jira'],
  ['figma'],
  ['storybook'],
  ['webpack'],
  ['vite'],
  ['agile','scrum'],
  ['microservices','microservice'],
  ['llm','llms','large language model'],
  ['ai','artificial intelligence'],
  ['chart.js','chartjs'],
  ['mapbox'],
  ['d3','d3.js'],
  ['react native'],
];

// Build synonym lookup: any variant → canonical (first item in group)
const SYNONYM_MAP = new Map<string, string>();
for (const group of SYNONYM_GROUPS) {
  const canonical = group[0];
  for (const variant of group) {
    SYNONYM_MAP.set(variant.toLowerCase(), canonical);
  }
}

// ─── Extract TECHNICAL keywords only ─────────────────────────────────────────
function extractTechKeywords(text: string): Set<string> {
  const lower = text.toLowerCase();
  const result = new Set<string>();

  // 1. Check multi-word synonym variants first
  for (const group of SYNONYM_GROUPS) {
    const canonical = group[0];
    for (const variant of group) {
      if (lower.includes(variant.toLowerCase())) {
        result.add(canonical);
        break;
      }
    }
  }

  // 2. Single-word tokens that map to a synonym canonical
  const words = lower.replace(/[^a-z0-9.#+/\s-]/g, ' ').split(/\s+/);
  for (const w of words) {
    const clean = w.replace(/^[^a-z0-9]+|[^a-z0-9.#+/-]+$/g, '');
    if (clean.length < 2) continue;
    const canonical = SYNONYM_MAP.get(clean);
    if (canonical) result.add(canonical);
  }

  // 3. CamelCase / PascalCase technical names not in synonym list (e.g. Zustand, Prisma, Storybook)
  const camelMatches = text.match(/\b[A-Z][a-z]+(?:[A-Z][a-z]+)+\b|\b[A-Z]{2,}\b/g) ?? [];
  for (const term of camelMatches) {
    const t = term.toLowerCase();
    if (t.length >= 3 && !STOP_WORDS.has(t) && !SYNONYM_MAP.has(t)) {
      result.add(t);
    }
  }

  return result;
}

// ─── Soft skills / important non-tech JD keywords ─────────────────────────────
const SOFT_SKILL_PATTERNS = [
  /communication/i, /problem.solv/i, /ownership/i, /leadership/i,
  /collaboration/i, /cross.functional/i, /analytical/i, /proactive/i,
  /data.driven/i, /detail.oriented/i, /self.starter/i,
];

// ─── Extract section text ──────────────────────────────────────────────────────
function skillsText(s: ResumeSections): string {
  return s.technicalSkills.map((sk) => `${sk.category} ${sk.skills}`).join(' ');
}
function expText(s: ResumeSections): string {
  return s.workExperience.map((w) =>
    `${w.jobTitle} ${w.company} ${w.bullets.join(' ')} ${w.employmentType}`
  ).join(' ');
}
function projectsText(s: ResumeSections): string {
  return s.personalProjects.map((p) => `${p.title} ${p.bullets.join(' ')}`).join(' ');
}
function eduText(s: ResumeSections): string {
  return s.education.map((e) => `${e.degree} ${e.institution}`).join(' ');
}
function fullCvText(s: ResumeSections): string {
  return [
    s.personalInfo.jobTitle,
    s.profile.content.replace(/<[^>]+>/g, ' '),
    skillsText(s), expText(s), projectsText(s), eduText(s),
  ].join(' ');
}

// ─── Education score ──────────────────────────────────────────────────────────
function educationScore(s: ResumeSections, jd: string): number {
  const jdLower = jd.toLowerCase();
  const hasMsc = s.education.some((e) => /master|msc|m\.sc/i.test(e.degree));
  const hasBsc = s.education.some((e) => /bachelor|bsc|b\.sc/i.test(e.degree));
  const requiresMaster = /master'?s?|msc|m\.sc/i.test(jdLower);
  const requiresBachelor = /bachelor'?s?|bsc|b\.sc|degree|cs|math|physics/i.test(jdLower);
  if (requiresMaster && hasMsc) return 100;
  if (requiresMaster && hasBsc) return 70;
  if (requiresBachelor && (hasBsc || hasMsc)) return 100;
  if (!requiresMaster && !requiresBachelor) return 85;
  return hasBsc || hasMsc ? 80 : 50;
}

// ─── Job title extractor ───────────────────────────────────────────────────────
function extractJobTitle(jd: string): string {
  const patterns = [
    /the role[:\s]+([^\n.]+)/i,
    /position[:\s]+([^\n.]+)/i,
    /(?:frontend|backend|fullstack|full.stack|software|data|devops|cloud|ml|ai)\s+(?:engineer|developer|architect|lead|manager|analyst|scientist)/i,
    /hiring\s+(?:a\s+|an\s+)?([^\n.]+?engineer|[^\n.]+?developer)/i,
  ];
  for (const pattern of patterns) {
    const m = jd.match(pattern);
    if (m?.[1]) return m[1].trim().slice(0, 70);
    if (m?.[0]) return m[0].trim().slice(0, 70);
  }
  const firstLine = jd.split('\n').find((l) => {
    const t = l.trim();
    return t.length > 5 && t.length < 80 && /engineer|developer|designer|analyst|architect|lead|manager/i.test(t);
  });
  return firstLine?.trim() ?? jd.split('\n')[0]?.trim().slice(0, 70) ?? 'Not specified';
}

function titleMatchScore(cvTitle: string, jdTitle: string): number {
  const cvKw = extractTechKeywords(cvTitle);
  const jdKw = extractTechKeywords(jdTitle);
  // Also do simple word overlap for role words
  const cvWords = new Set(cvTitle.toLowerCase().split(/\s+/).filter((w) => w.length > 3 && !STOP_WORDS.has(w)));
  const jdWords = new Set(jdTitle.toLowerCase().split(/\s+/).filter((w) => w.length > 3 && !STOP_WORDS.has(w)));
  const combined = new Set([...cvKw, ...cvWords]);
  const jdCombined = new Set([...jdKw, ...jdWords]);
  if (jdCombined.size === 0) return 70;
  const overlap = [...jdCombined].filter((t) => combined.has(t)).length;
  return Math.min(100, Math.round((overlap / jdCombined.size) * 100));
}

// ─── Recommendations ──────────────────────────────────────────────────────────
function buildRecommendations(
  missing: string[],
  extra: string[],
  scores: AtsSectionScores,
  jd: string,
  sections: ResumeSections,
): string[] {
  const recs: string[] = [];

  if (missing.length > 0) {
    recs.push(`Add these missing keywords to your CV where you have genuine experience: ${missing.slice(0, 6).join(', ')}.`);
  }

  if (scores.technicalSkills < 60) {
    recs.push('Expand your Technical Skills section to include every technology explicitly listed in the job description that you know.');
  }

  if (scores.workExperience < 60) {
    recs.push('Rewrite your work experience bullets to mirror the exact language in the job description — use the same technology names and action verbs.');
  }

  if (extra.length > 5) {
    recs.push(`Consider removing or de-emphasising these skills for this specific application as they are not mentioned in the JD: ${extra.slice(0, 5).join(', ')}.`);
  }

  if (/zustand|state management/i.test(jd) && !/zustand/i.test(fullCvText(sections))) {
    recs.push('The role requires Zustand for state management — add it to Technical Skills if you have experience with it.');
  }

  if (/llm|large language model/i.test(jd) && !/llm|openai|anthropic|langchain/i.test(fullCvText(sections))) {
    recs.push('The JD specifically asks for LLM/AI production experience. Add any AI tool integrations you have built to your projects section.');
  }

  if (/fintech|financial|data.heavy|complex data/i.test(jd)) {
    recs.push('Highlight any data-intensive or financial domain experience in your bullets — the role values experience with complex, data-heavy frontends.');
  }

  if (SOFT_SKILL_PATTERNS.some((p) => p.test(jd)) && sections.workExperience.every((w) => w.bullets.length < 3)) {
    recs.push('Add more achievement-focused bullet points per role (aim for 3-5). This improves keyword density and shows depth of contribution.');
  }

  recs.push('After updating your CV, re-run this analysis to confirm your score improved before submitting your application.');

  return recs.slice(0, 7);
}

// ─── Main analyser ─────────────────────────────────────────────────────────────
export async function analyzeAtsScore(sections: ResumeSections, jobDescription: string): Promise<AtsAnalysis> {
  // Extract ONLY technical keywords from JD (not generic words)
  const jdTechKw = extractTechKeywords(jobDescription);

  // Extract technical keywords from each CV section
  const cvAllKw     = extractTechKeywords(fullCvText(sections));
  const cvSkillsKw  = extractTechKeywords(skillsText(sections));
  const cvExpKw     = extractTechKeywords(expText(sections));
  const cvProjKw    = extractTechKeywords(projectsText(sections));

  const jdKwList = [...jdTechKw];

  const matched = jdKwList.filter((k) => cvAllKw.has(k));
  const missing = jdKwList.filter((k) => !cvAllKw.has(k));

  // Not relevant: CV tech skills NOT in JD AND not foundational web skills
  const foundational = new Set(['html','css','javascript','typescript','git','sql','rest','http','linux']);
  const extraKw = [...cvSkillsKw].filter((k) => !jdTechKw.has(k) && !foundational.has(k));

  // Section scores — divide by JD TECH keyword count, not total tokens
  const jdSize = Math.max(jdKwList.length, 1);
  const skillsMatched = jdKwList.filter((k) => cvSkillsKw.has(k)).length;
  const expMatched    = jdKwList.filter((k) => cvExpKw.has(k)).length;
  const projMatched   = jdKwList.filter((k) => cvProjKw.has(k)).length;

  const sectionScores: AtsSectionScores = {
    technicalSkills: Math.min(100, Math.round((skillsMatched / jdSize) * 100)),
    workExperience:  Math.min(100, Math.round((expMatched  / jdSize) * 100)),
    education:       educationScore(sections, jobDescription),
    projects:        Math.min(100, Math.round((projMatched / jdSize) * 100)),
  };

  const overallScore = Math.round(
    sectionScores.technicalSkills * 0.40 +
    sectionScores.workExperience  * 0.35 +
    sectionScores.education       * 0.15 +
    sectionScores.projects        * 0.10,
  );

  const shortlistProbability = Math.max(10, Math.min(95,
    Math.round(overallScore * 0.88 + (matched.length >= 8 ? 6 : 0)),
  ));

  const jdTitle = extractJobTitle(jobDescription);
  const titleScore = titleMatchScore(sections.personalInfo.jobTitle, jdTitle);
  const jobTitleMatch: AtsJobTitleMatch = {
    score: titleScore,
    cvTitle: sections.personalInfo.jobTitle,
    jobTitle: jdTitle,
    note: titleScore >= 75
      ? 'Your job title closely matches the role — strong alignment.'
      : titleScore >= 45
        ? 'Partial title match. Consider adjusting your CV title to reflect this specific role.'
        : 'Low title match. Your CV title differs significantly — tailor it to mirror the job title where accurate.',
  };

  const recommendations = buildRecommendations(missing, extraKw, sectionScores, jobDescription, sections);

  const matchRate = Math.round((matched.length / Math.max(jdKwList.length, 1)) * 100);
  const summary = `Your CV matches ${matched.length} of ${jdKwList.length} technical keywords from the job description (${matchRate}%), giving an overall ATS score of ${overallScore}/100. ${
    overallScore >= 75
      ? 'Strong match — your CV is well-positioned to pass ATS filters for this role.'
      : overallScore >= 50
        ? 'Moderate match. Adding the missing technical keywords and tailoring your bullet points will meaningfully improve your score.'
        : 'Below-average match. Focus on the missing keywords and rewrite experience bullets to align with this role before applying.'
  }`;

  return {
    overallScore,
    shortlistProbability,
    jobTitleMatch,
    sectionScores,
    matchedKeywords: matched,
    missingKeywords: missing,
    extraKeywords: extraKw.slice(0, 15),
    recommendations,
    summary,
  };
}
