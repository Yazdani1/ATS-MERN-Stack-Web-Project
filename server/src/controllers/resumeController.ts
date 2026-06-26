import { Request, Response, NextFunction } from 'express';
import Resume from '../models/Resume.model';
import { uploadPdfToCloudinary } from '../services/cloudinaryService';
import { extractResumeFromPdf } from '../services/pdfParserService';
import { generateAtsHtml } from '../services/pdfGeneratorService';
import { SectionName } from '../types/resume.types';
import puppeteer from 'puppeteer';

export async function uploadResume(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) { res.status(400).json({ message: 'No file uploaded' }); return; }

    const buffer = req.file.buffer;
    const originalName = req.file.originalname;

    const [cloudinaryUrl, sections] = await Promise.all([
      uploadPdfToCloudinary(buffer, originalName),
      extractResumeFromPdf(buffer),
    ]);

    const resume = await Resume.create({ originalFileUrl: cloudinaryUrl, originalFileName: originalName, sections });
    res.status(201).json(resume);
  } catch (err) { next(err); }
}

export async function getAllResumes(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resumes = await Resume.find({}, '_id originalFileName updatedAt createdAt').sort({ updatedAt: -1 });
    res.json(resumes);
  } catch (err) { next(err); }
}

export async function getResumeById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) { res.status(404).json({ message: 'Resume not found' }); return; }
    res.json(resume);
  } catch (err) { next(err); }
}

export async function updateSection(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id, sectionName } = req.params as { id: string; sectionName: SectionName };
    const validSections: SectionName[] = [
      'personalInfo', 'profile', 'workExperience', 'technicalSkills',
      'personalProjects', 'workCertificates', 'languages', 'education',
    ];

    if (!validSections.includes(sectionName)) {
      res.status(400).json({ message: 'Invalid section name' }); return;
    }

    const update = { [`sections.${sectionName}`]: req.body.data };
    const resume = await Resume.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true });
    if (!resume) { res.status(404).json({ message: 'Resume not found' }); return; }

    res.json({ section: sectionName, data: (resume.sections as any)[sectionName] });
  } catch (err) { next(err); }
}

export async function deleteResume(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await Resume.findByIdAndDelete(req.params.id);
    if (!result) { res.status(404).json({ message: 'Resume not found' }); return; }
    res.json({ message: 'Resume deleted' });
  } catch (err) { next(err); }
}

export async function downloadResumePdf(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) { res.status(404).json({ message: 'Resume not found' }); return; }

    const fileName = (req.body.fileName as string | undefined)?.trim() || resume.originalFileName.replace('.pdf', '');
    const safeFileName = fileName.replace(/[^a-zA-Z0-9_\-. ]/g, '_');

    const html = generateAtsHtml(resume.sections);

    const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}.pdf"`);
    res.send(Buffer.from(pdfBuffer));
  } catch (err) { next(err); }
}

export async function previewResumePdf(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) { res.status(404).json({ message: 'Resume not found' }); return; }

    const html = generateAtsHtml(resume.sections);
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch (err) { next(err); }
}
