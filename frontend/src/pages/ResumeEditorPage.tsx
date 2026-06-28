import { useState, useCallback } from 'react';
import {
  Box, Container, Typography, Skeleton, Alert, Button, Fab, Tooltip,
  CircularProgress,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SaveIcon from '@mui/icons-material/Save';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useParams, useNavigate } from 'react-router-dom';
import { useResume, useUpdateSection } from '@/hooks/useResume';
import { ResumeSections, SectionName } from '@/types/resume';
import PageWrapper from '@/components/layout/PageWrapper';
import SnackbarAlert from '@/components/shared/SnackbarAlert';
import PersonalInfoEditor from '@/components/editors/PersonalInfoEditor';
import ProfileEditor from '@/components/editors/ProfileEditor';
import WorkExperienceEditor from '@/components/editors/WorkExperienceEditor';
import TechnicalSkillsEditor from '@/components/editors/TechnicalSkillsEditor';
import PersonalProjectsEditor from '@/components/editors/PersonalProjectsEditor';
import CertificatesEditor from '@/components/editors/CertificatesEditor';
import LanguagesEditor from '@/components/editors/LanguagesEditor';
import EducationEditor from '@/components/editors/EducationEditor';

const ResumeEditorPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: resume, isLoading, error } = useResume(id!);
  const updateSection = useUpdateSection(id!);

  const [snack, setSnack] = useState({ open: false, message: '', severity: 'error' as 'success' | 'error' });
  const [saveToken, setSaveToken] = useState(0);
  const [savingCount, setSavingCount] = useState(0);

  const isSaving = savingCount > 0;

  const onSavingChange = useCallback((saving: boolean) => {
    setSavingCount((c) => saving ? c + 1 : Math.max(0, c - 1));
  }, []);

  const handleSave = async (sectionName: SectionName, data: ResumeSections[SectionName]) => {
    try {
      await updateSection.mutateAsync({ sectionName, data } as Parameters<typeof updateSection.mutateAsync>[0]);
    } catch {
      setSnack({ open: true, message: 'Failed to save. Please try again.', severity: 'error' });
      throw new Error('Save failed');
    }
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
      {/* Saving status bar — sticky inside content column, always visible */}
      <Box sx={{
        position: 'sticky', top: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5,
        py: 1.25,
        bgcolor: isSaving ? '#7c3aed' : '#059669',
        transition: 'background-color 0.4s',
      }}>
        {isSaving ? (
          <>
            <CircularProgress size={16} sx={{ color: '#fff' }} />
            <Typography sx={{ color: '#fff', fontWeight: 600, fontSize: '0.92rem', letterSpacing: 0.2 }}>Saving changes…</Typography>
          </>
        ) : (
          <>
            <CheckCircleIcon sx={{ fontSize: 18, color: '#fff' }} />
            <Typography sx={{ color: '#fff', fontWeight: 600, fontSize: '0.92rem', letterSpacing: 0.2 }}>All changes saved</Typography>
          </>
        )}
      </Box>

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

        <Box id="section-personalInfo"><PersonalInfoEditor resumeId={id!} data={sections.personalInfo} onSave={(d) => handleSave('personalInfo', d)} saveToken={saveToken} onSavingChange={onSavingChange} /></Box>
        <Box id="section-profile"><ProfileEditor data={sections.profile} onSave={(d) => handleSave('profile', d)} saveToken={saveToken} onSavingChange={onSavingChange} /></Box>
        <Box id="section-workExperience"><WorkExperienceEditor data={sections.workExperience} onSave={(d) => handleSave('workExperience', d)} saveToken={saveToken} onSavingChange={onSavingChange} /></Box>
        <Box id="section-technicalSkills"><TechnicalSkillsEditor data={sections.technicalSkills} onSave={(d) => handleSave('technicalSkills', d)} saveToken={saveToken} onSavingChange={onSavingChange} /></Box>
        <Box id="section-personalProjects"><PersonalProjectsEditor data={sections.personalProjects} onSave={(d) => handleSave('personalProjects', d)} saveToken={saveToken} onSavingChange={onSavingChange} /></Box>
        <Box id="section-workCertificates"><CertificatesEditor data={sections.workCertificates} onSave={(d) => handleSave('workCertificates', d)} saveToken={saveToken} onSavingChange={onSavingChange} /></Box>
        <Box id="section-languages"><LanguagesEditor data={sections.languages} onSave={(d) => handleSave('languages', d)} saveToken={saveToken} onSavingChange={onSavingChange} /></Box>
        <Box id="section-education"><EducationEditor data={sections.education} onSave={(d) => handleSave('education', d)} saveToken={saveToken} onSavingChange={onSavingChange} /></Box>
      </Container>

      {/* Save All FAB */}
      <Tooltip title="Save all sections">
        <Fab
          color="success"
          size="medium"
          sx={{ position: 'fixed', bottom: 88, right: 24 }}
          onClick={() => setSaveToken((t) => t + 1)}
        >
          <SaveIcon />
        </Fab>
      </Tooltip>

      {/* Preview FAB */}
      <Tooltip title="Preview & Download">
        <Fab color="primary" sx={{ position: 'fixed', bottom: 24, right: 24 }} onClick={() => navigate(`/preview/${id}`)}>
          <VisibilityIcon />
        </Fab>
      </Tooltip>

      <SnackbarAlert open={snack.open} message={snack.message} severity={snack.severity} onClose={() => setSnack((s) => ({ ...s, open: false }))} />
    </PageWrapper>
  );
};

export default ResumeEditorPage;
