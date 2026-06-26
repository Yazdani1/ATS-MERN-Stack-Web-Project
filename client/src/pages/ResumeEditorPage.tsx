import React, { useState } from 'react';
import {
  Box, Container, Typography, Skeleton, Alert, List, ListItemButton,
  ListItemText, Paper, Button, Fab, Tooltip,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useParams, useNavigate } from 'react-router-dom';
import { useResume, useUpdateSection } from '../hooks/useResume';
import { ResumeSections, SectionName } from '../types/resume';
import PageWrapper from '../components/layout/PageWrapper';
import SnackbarAlert from '../components/shared/SnackbarAlert';
import PersonalInfoEditor from '../components/editors/PersonalInfoEditor';
import ProfileEditor from '../components/editors/ProfileEditor';
import WorkExperienceEditor from '../components/editors/WorkExperienceEditor';
import TechnicalSkillsEditor from '../components/editors/TechnicalSkillsEditor';
import PersonalProjectsEditor from '../components/editors/PersonalProjectsEditor';
import CertificatesEditor from '../components/editors/CertificatesEditor';
import LanguagesEditor from '../components/editors/LanguagesEditor';
import EducationEditor from '../components/editors/EducationEditor';

const SECTIONS = [
  { key: 'personalInfo', label: 'Personal Info' },
  { key: 'profile', label: 'Profile' },
  { key: 'workExperience', label: 'Work Experience' },
  { key: 'technicalSkills', label: 'Technical Skills' },
  { key: 'personalProjects', label: 'Projects' },
  { key: 'workCertificates', label: 'Certificates' },
  { key: 'languages', label: 'Languages' },
  { key: 'education', label: 'Education' },
] as const;

export default function ResumeEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: resume, isLoading, error } = useResume(id!);
  const updateSection = useUpdateSection(id!);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const handleSave = async (sectionName: SectionName, data: ResumeSections[SectionName]) => {
    try {
      await updateSection.mutateAsync({ sectionName, data } as Parameters<typeof updateSection.mutateAsync>[0]);
      setSnack({ open: true, message: 'Section saved successfully!', severity: 'success' });
    } catch {
      setSnack({ open: true, message: 'Failed to save. Please try again.', severity: 'error' });
      throw new Error('Save failed');
    }
  };

  const scrollTo = (key: string) => {
    document.getElementById(`section-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (isLoading) return (
    <PageWrapper>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Skeleton variant="rectangular" height={60} sx={{ mb: 2, borderRadius: 2 }} />
        {[1, 2, 3].map((i) => <Skeleton key={i} variant="rectangular" height={200} sx={{ mb: 2, borderRadius: 2 }} />)}
      </Container>
    </PageWrapper>
  );

  if (error || !resume) return (
    <PageWrapper>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">Failed to load resume. <Button onClick={() => navigate('/')}>Go Home</Button></Alert>
      </Container>
    </PageWrapper>
  );

  const { sections } = resume;

  return (
    <PageWrapper>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>{resume.originalFileName}</Typography>
            <Typography variant="body2" color="text.secondary">Last updated: {new Date(resume.updatedAt).toLocaleString()}</Typography>
          </Box>
          <Button variant="contained" startIcon={<VisibilityIcon />} onClick={() => navigate(`/preview/${id}`)}>
            Preview &amp; Download
          </Button>
        </Box>

        <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
          {/* Sticky sidebar */}
          <Paper elevation={0} sx={{ width: 200, flexShrink: 0, position: 'sticky', top: 80, border: '1px solid #e5e7eb', borderRadius: 2 }}>
            <List dense disablePadding>
              {SECTIONS.map(({ key, label }) => (
                <ListItemButton key={key} onClick={() => scrollTo(key)} sx={{ borderRadius: 1 }}>
                  <ListItemText primary={label} slotProps={{ primary: { style: { fontSize: '0.875rem' } } }} />
                </ListItemButton>
              ))}
            </List>
          </Paper>

          {/* Editor sections */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box id="section-personalInfo"><PersonalInfoEditor data={sections.personalInfo} onSave={(d) => handleSave('personalInfo', d)} /></Box>
            <Box id="section-profile"><ProfileEditor data={sections.profile} onSave={(d) => handleSave('profile', d)} /></Box>
            <Box id="section-workExperience"><WorkExperienceEditor data={sections.workExperience} onSave={(d) => handleSave('workExperience', d)} /></Box>
            <Box id="section-technicalSkills"><TechnicalSkillsEditor data={sections.technicalSkills} onSave={(d) => handleSave('technicalSkills', d)} /></Box>
            <Box id="section-personalProjects"><PersonalProjectsEditor data={sections.personalProjects} onSave={(d) => handleSave('personalProjects', d)} /></Box>
            <Box id="section-workCertificates"><CertificatesEditor data={sections.workCertificates} onSave={(d) => handleSave('workCertificates', d)} /></Box>
            <Box id="section-languages"><LanguagesEditor data={sections.languages} onSave={(d) => handleSave('languages', d)} /></Box>
            <Box id="section-education"><EducationEditor data={sections.education} onSave={(d) => handleSave('education', d)} /></Box>
          </Box>
        </Box>
      </Container>

      <Tooltip title="Preview & Download">
        <Fab color="primary" sx={{ position: 'fixed', bottom: 24, right: 24 }} onClick={() => navigate(`/preview/${id}`)}>
          <VisibilityIcon />
        </Fab>
      </Tooltip>

      <SnackbarAlert open={snack.open} message={snack.message} severity={snack.severity} onClose={() => setSnack((s) => ({ ...s, open: false }))} />
    </PageWrapper>
  );
}
