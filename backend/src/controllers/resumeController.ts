import { Request, Response, NextFunction } from 'express';
import Resume from '../models/Resume.model';
import { uploadPdfToCloudinary, uploadImageToCloudinary } from '../services/cloudinaryService';
import { extractResumeFromPdf } from '../services/pdfParserService';
import { generateAtsHtml } from '../services/pdfGeneratorService';
import { analyzeAtsScore } from '../services/atsAnalyzerService';
import { SectionName } from '../types/resume.types';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import puppeteer from 'puppeteer';
import { PDFDocument } from 'pdf-lib';
import { execSync } from 'child_process';

const VALID_SECTIONS: SectionName[] = [
  'personalInfo', 'profile', 'workExperience', 'technicalSkills',
  'personalProjects', 'workCertificates', 'languages', 'education',
];

export const uploadResume = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.file) return next(new AppError('No file uploaded', 400));

  const [cloudinaryUrl, sections] = await Promise.all([
    uploadPdfToCloudinary(req.file.buffer, req.file.originalname),
    extractResumeFromPdf(req.file.buffer),
  ]);

  const resume = await Resume.create({
    originalFileUrl: cloudinaryUrl,
    originalFileName: req.file.originalname,
    sections,
  });

  res.status(201).json({ success: true, data: resume });
});

export const getAllResumes = asyncHandler(async (_req: Request, res: Response) => {
  const resumes = await Resume.find({}, '_id originalFileName updatedAt createdAt').sort({ updatedAt: -1 });
  res.json({ success: true, data: resumes });
});

export const getResumeById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const resume = await Resume.findById(req.params.id);
  if (!resume) return next(new AppError('Resume not found', 404));
  res.json({ success: true, data: resume });
});

export const updateSection = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id, sectionName } = req.params as { id: string; sectionName: SectionName };

  if (!VALID_SECTIONS.includes(sectionName)) {
    return next(new AppError('Invalid section name', 400));
  }

  const resume = await Resume.findByIdAndUpdate(
    id,
    { $set: { [`sections.${sectionName}`]: req.body.data } },
    { new: true, runValidators: true }
  );

  if (!resume) return next(new AppError('Resume not found', 404));

  res.json({ success: true, section: sectionName, data: (resume.sections as any)[sectionName] });
});

export const uploadPhoto = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.file) return next(new AppError('No image uploaded', 400));
  const resume = await Resume.findById(req.params.id);
  if (!resume) return next(new AppError('Resume not found', 404));
  const photoUrl = await uploadImageToCloudinary(req.file.buffer, req.file.originalname);
  resume.sections.personalInfo.photoUrl = photoUrl;
  await resume.save();
  res.json({ success: true, data: { photoUrl } });
});

export const renameResume = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { name } = req.body as { name?: string };
  if (!name?.trim()) return next(new AppError('Name is required', 400));
  const safeName = name.trim().replace(/\.pdf$/i, '') + '.pdf';
  const resume = await Resume.findByIdAndUpdate(
    req.params.id,
    { originalFileName: safeName },
    { new: true }
  );
  if (!resume) return next(new AppError('Resume not found', 404));
  res.json({ success: true, data: { originalFileName: resume.originalFileName } });
});

export const deleteResume = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const result = await Resume.findByIdAndDelete(req.params.id);
  if (!result) return next(new AppError('Resume not found', 404));
  res.json({ success: true, message: 'Resume deleted' });
});

function findChromium(): string | undefined {
  for (const bin of ['chromium', 'chromium-browser', 'google-chrome-stable', 'google-chrome']) {
    try {
      const p = execSync(`which ${bin} 2>/dev/null`).toString().trim();
      if (p) return p;
    } catch { /* not in PATH, try next */ }
  }
  return undefined; // fall back to Puppeteer's bundled Chrome
}

async function htmlToPdfBuffer(html: string): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: findChromium(),
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--disable-gpu',
      '--no-first-run',
      '--no-zygote',
      '--disable-extensions',
    ],
  });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '0.65in', right: '0.75in', bottom: '0.65in', left: '0.75in' } });
  await browser.close();

  // Overwrite HeadlessChrome/Skia creator metadata so enterprise ATS systems don't flag it
  const pdfDoc = await PDFDocument.load(pdfBuffer);
  pdfDoc.setCreator('ATS Resume Builder');
  pdfDoc.setProducer('ATS Resume Builder');
  pdfDoc.setModificationDate(new Date());
  return Buffer.from(await pdfDoc.save());
}

export const downloadResumePdf = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const resume = await Resume.findById(req.params.id);
  if (!resume) return next(new AppError('Resume not found', 404));

  const fileName = (req.body.fileName as string | undefined)?.trim()
    || resume.originalFileName.replace('.pdf', '');
  const safeFileName = fileName.replace(/[^a-zA-Z0-9_\-. ]/g, '_');

  const pdfBuffer = await htmlToPdfBuffer(generateAtsHtml(resume.sections));

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}.pdf"`);
  res.send(pdfBuffer);
});

export const checkAtsScore = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { jobDescription } = req.body as { jobDescription?: string };
  if (!jobDescription?.trim()) return next(new AppError('Job description is required', 400));

  const resume = await Resume.findOne().sort({ updatedAt: -1 });
  if (!resume) return next(new AppError('No resume found. Please upload a CV first.', 404));

  const analysis = await analyzeAtsScore(resume.sections, jobDescription.trim());
  res.json({ success: true, data: analysis });
});

export const previewResumePdf = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const resume = await Resume.findById(req.params.id);
  if (!resume) return next(new AppError('Resume not found', 404));

  const pdfBuffer = await htmlToPdfBuffer(generateAtsHtml(resume.sections));

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'inline; filename="preview.pdf"');
  res.send(pdfBuffer);
});
