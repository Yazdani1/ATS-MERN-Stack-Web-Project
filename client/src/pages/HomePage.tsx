import React, { useState, useCallback } from 'react';
import {
  Box, Container, Typography, Button, Paper, Grid, Card, CardContent,
  CardActions, Chip, IconButton, CircularProgress, Skeleton, Alert,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import { useNavigate } from 'react-router-dom';
import { useResumes, useDeleteResume } from '../hooks/useResume';
import { uploadResume } from '../api/resumeApi';
import { ResumeListItem } from '../types/resume';
import ConfirmDialog from '../components/shared/ConfirmDialog';
import SnackbarAlert from '../components/shared/SnackbarAlert';
import PageWrapper from '../components/layout/PageWrapper';

export default function HomePage() {
  const navigate = useNavigate();
  const { data: resumes, isLoading: loadingList, error: listError } = useResumes();
  const deleteMutation = useDeleteResume();

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const handleFile = useCallback(async (file: File) => {
    if (file.type !== 'application/pdf') { setUploadError('Only PDF files are allowed.'); return; }
    setUploadError('');
    setUploading(true);
    try {
      const resume = await uploadResume(file);
      navigate(`/resume/${resume._id}`);
    } catch {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }, [navigate]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      setSnack({ open: true, message: 'Resume deleted', severity: 'success' });
    } catch {
      setSnack({ open: true, message: 'Delete failed', severity: 'error' });
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <PageWrapper>
      <Container maxWidth="lg" sx={{ py: 6 }}>
        {/* Hero */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h3" sx={{ fontWeight: 800 }} gutterBottom>
            ATS Resume Builder
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 560, mx: 'auto' }}>
            Upload your CV, edit every section, and download a perfectly formatted ATS-optimised PDF.
          </Typography>
        </Box>

        {/* Upload Zone */}
        <Paper
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          elevation={0}
          sx={{
            border: `2px dashed ${dragOver ? '#1a56db' : '#d1d5db'}`,
            borderRadius: 3,
            p: 6,
            textAlign: 'center',
            bgcolor: dragOver ? 'primary.50' : 'background.paper',
            cursor: 'pointer',
            transition: 'all 0.2s',
            mb: 3,
          }}
          onClick={() => !uploading && document.getElementById('cv-upload')?.click()}
        >
          <input id="cv-upload" type="file" accept="application/pdf" hidden onChange={handleInputChange} />
          {uploading ? (
            <Box>
              <CircularProgress size={48} sx={{ mb: 2 }} />
              <Typography variant="h6" color="text.secondary">Uploading and parsing your CV…</Typography>
            </Box>
          ) : (
            <Box>
              <UploadFileIcon sx={{ fontSize: 56, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }} gutterBottom>
                Drag &amp; drop your CV here
              </Typography>
              <Typography color="text.secondary" gutterBottom>or click to browse files</Typography>
              <Chip label="PDF only · Max 10 MB" size="small" sx={{ mt: 1 }} />
            </Box>
          )}
        </Paper>

        {uploadError && <Alert severity="error" sx={{ mb: 3 }}>{uploadError}</Alert>}

        {/* Resume List */}
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }} gutterBottom>
            Saved Resumes
          </Typography>

          {listError && <Alert severity="error">Failed to load resumes.</Alert>}

          {loadingList ? (
            <Grid container spacing={2}>
              {[1, 2, 3].map((i) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
                  <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 2 }} />
                </Grid>
              ))}
            </Grid>
          ) : resumes && resumes.length > 0 ? (
            <Grid container spacing={2}>
              {resumes.map((r: ResumeListItem) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={r._id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                        <InsertDriveFileIcon sx={{ color: 'primary.main', mt: 0.3, flexShrink: 0 }} />
                        <Box sx={{ overflow: 'hidden' }}>
                          <Typography sx={{ fontWeight: 600 }} noWrap title={r.originalFileName}>
                            {r.originalFileName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Updated {new Date(r.updatedAt).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                    <CardActions sx={{ pt: 0, justifyContent: 'flex-end' }}>
                      <IconButton size="small" color="error" onClick={() => setDeleteId(r._id)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                      <Button size="small" variant="contained" startIcon={<EditIcon />} onClick={() => navigate(`/resume/${r._id}`)}>
                        Edit
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Paper elevation={0} sx={{ p: 4, textAlign: 'center', border: '1px solid #e5e7eb', borderRadius: 2 }}>
              <Typography color="text.secondary">No resumes yet. Upload your first CV above.</Typography>
            </Paper>
          )}
        </Box>
      </Container>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Resume"
        message="This will permanently delete the resume. Are you sure?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
      <SnackbarAlert open={snack.open} message={snack.message} severity={snack.severity} onClose={() => setSnack((s) => ({ ...s, open: false }))} />
    </PageWrapper>
  );
}
