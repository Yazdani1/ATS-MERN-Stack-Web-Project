import mongoose, { Document, Schema } from 'mongoose';
import { ResumeSections } from '../types/resume.types';

export interface IResume extends Document {
  originalFileUrl: string;
  originalFileName: string;
  sections: ResumeSections;
  createdAt: Date;
  updatedAt: Date;
}

const PersonalInfoSchema = new Schema({
  fullName: { type: String, default: '' },
  jobTitle: { type: String, default: '' },
  address: { type: String, default: '' },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  github: { type: String, default: '' },
  linkedin: { type: String, default: '' },
  portfolioUrl: { type: String, default: '' },
  portfolioLabel: { type: String, default: '' },
  workAuthorization: { type: String, default: '' },
  photoUrl: { type: String, default: '' },
}, { _id: false });

const WorkExperienceSchema = new Schema({
  id: { type: String, required: true },
  jobTitle: { type: String, default: '' },
  company: { type: String, default: '' },
  location: { type: String, default: '' },
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' },
  employmentType: { type: String, default: '' },
  companyWebsite: { type: String, default: '' },
  companyWebsiteLabel: { type: String, default: '' },
  bullets: [{ type: String }],
}, { _id: false });

const TechnicalSkillSchema = new Schema({
  id: { type: String, required: true },
  category: { type: String, default: '' },
  skills: { type: String, default: '' },
}, { _id: false });

const SourceCodeLinkSchema = new Schema({
  label: { type: String, default: '' },
  url: { type: String, default: '' },
}, { _id: false });

const PersonalProjectSchema = new Schema({
  id: { type: String, required: true },
  title: { type: String, default: '' },
  bullets: [{ type: String }],
  liveDemo: { type: String, default: '' },
  sourceCodeLinks: [SourceCodeLinkSchema],
}, { _id: false });

const WorkCertificateSchema = new Schema({
  id: { type: String, required: true },
  company: { type: String, default: '' },
  certificateUrl: { type: String, default: '' },
}, { _id: false });

const EducationSchema = new Schema({
  id: { type: String, required: true },
  degree: { type: String, default: '' },
  institution: { type: String, default: '' },
  location: { type: String, default: '' },
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' },
}, { _id: false });

const ResumeSectionsSchema = new Schema({
  personalInfo: { type: PersonalInfoSchema, default: () => ({}) },
  profile: {
    content: { type: String, default: '' },
  },
  workExperience: { type: [WorkExperienceSchema], default: [] },
  technicalSkills: { type: [TechnicalSkillSchema], default: [] },
  personalProjects: { type: [PersonalProjectSchema], default: [] },
  workCertificates: { type: [WorkCertificateSchema], default: [] },
  languages: { type: [String], default: [] },
  education: { type: [EducationSchema], default: [] },
}, { _id: false });

const ResumeSchema = new Schema<IResume>(
  {
    originalFileUrl: { type: String, default: '' },
    originalFileName: { type: String, required: true },
    sections: { type: ResumeSectionsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export default mongoose.model<IResume>('Resume', ResumeSchema);
