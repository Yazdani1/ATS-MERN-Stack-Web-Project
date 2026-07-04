import { useState, useCallback } from 'react';
import {
  Box, Container, Typography, Paper, Card, CardContent, Chip,
  CircularProgress, Skeleton, Alert, Menu, MenuItem, IconButton,
  ListItemIcon, ListItemText, TextField, Tooltip,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { useNavigate } from 'react-router-dom';
import { useResumes, useDeleteResume, useRenameResume } from '@/hooks/useResume';
import { uploadResume } from '@/api/resumeApi';
import { ResumeListItem } from '@/types/resume';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import SnackbarAlert from '@/components/shared/SnackbarAlert';
import PageWrapper from '@/components/layout/PageWrapper';

const HomePage = () => {
  const navigate = useNavigate();
  const { data: resumes, isLoading: loadingList, error: listError } = useResumes();
  const deleteMutation = useDeleteResume();

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [menuResumeId, setMenuResumeId] = useState<string | null>(null);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const renameMutation = useRenameResume();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const hasCV = (resumes?.length ?? 0) > 0;

  const startRename = (r: ResumeListItem) => {
    setEditingId(r._id);
    setEditingName(r.originalFileName.replace(/\.pdf$/i, ''));
  };

  const commitRename = async (id: string) => {
    const trimmed = editingName.trim();
    if (!trimmed) return;
    try {
      await renameMutation.mutateAsync({ id, name: trimmed });
      setEditingId(null);
    } catch {
      setSnack({ open: true, message: 'Rename failed. Please try again.', severity: 'error' });
    }
  };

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

  const openMenu = (e: React.MouseEvent<HTMLButtonElement>, id: string) => {
    setMenuAnchor(e.currentTarget);
    setMenuResumeId(id);
  };
  const closeMenu = () => {
    setMenuAnchor(null);
    setMenuResumeId(null);
  };

  return (
    <PageWrapper>
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h3" sx={{ fontWeight: 800 }} gutterBottom>ATS Resume Builder</Typography>
          <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 560, mx: 'auto' }}>
            Upload your CV, edit every section, and download a perfectly formatted ATS-optimised PDF.
          </Typography>
        </Box>

        {listError && <Alert severity="error" sx={{ mb: 3 }}>Failed to load resume.</Alert>}

        {loadingList ? (
          <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 2 }} />
        ) : hasCV ? (
          resumes!.map((r: ResumeListItem) => (
            <Card
              key={r._id}
              variant="outlined"
              sx={{ borderRadius: 2 }}
            >
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <InsertDriveFileIcon sx={{ color: 'primary.main', fontSize: 44, flexShrink: 0 }} />
                <Box sx={{ flex: 1, overflow: 'hidden' }}>
                  {editingId === r._id ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <TextField
                        size="small"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitRename(r._id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        sx={{ flex: 1 }}
                        slotProps={{ input: { endAdornment: <Typography variant="caption" color="text.secondary">.pdf</Typography> } }}
                      />
                      <Tooltip title="Save">
                        <IconButton size="small" color="primary" onClick={() => commitRename(r._id)} disabled={renameMutation.isPending}>
                          <CheckIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Cancel">
                        <IconButton size="small" onClick={() => setEditingId(null)}>
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  ) : (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Typography
                        variant="h6"
                        component="a"
                        href={`/resume/${r._id}`}
                        onClick={(e: React.MouseEvent) => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); navigate(`/resume/${r._id}`); }}
                        noWrap
                        title={r.originalFileName}
                        sx={{
                          fontWeight: 600, display: 'block', textDecoration: 'none', color: 'inherit',
                          '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                        }}
                      >
                        {r.originalFileName}
                      </Typography>
                      <Tooltip title="Rename CV">
                        <IconButton size="small" onClick={() => startRename(r)} sx={{ flexShrink: 0 }}>
                          <DriveFileRenameOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  )}
                  <Typography variant="body2" color="text.secondary">
                    Last updated{' '}
                    {new Date(r.updatedAt).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'long', year: 'numeric',
                    })}
                  </Typography>
                </Box>
                <IconButton onClick={(e) => openMenu(e, r._id)} size="small" aria-label="CV actions">
                  <MoreVertIcon />
                </IconButton>
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <Paper
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              elevation={0}
              sx={{
                border: `2px dashed ${dragOver ? '#1a56db' : '#d1d5db'}`,
                borderRadius: 3, p: 6, textAlign: 'center',
                bgcolor: dragOver ? 'primary.50' : 'background.paper',
                cursor: 'pointer', transition: 'all 0.2s', mb: 3,
              }}
              onClick={() => !uploading && document.getElementById('cv-upload')?.click()}
            >
              <input
                id="cv-upload"
                type="file"
                accept="application/pdf"
                hidden
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ''; }}
              />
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
            {uploadError && <Alert severity="error">{uploadError}</Alert>}
          </>
        )}
      </Container>

      <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={closeMenu}>
        <MenuItem
          onClick={() => { closeMenu(); if (menuResumeId) navigate(`/resume/${menuResumeId}`); }}
        >
          <ListItemIcon><EditIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => { closeMenu(); if (menuResumeId) setDeleteId(menuResumeId); }}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon><DeleteIcon fontSize="small" color="error" /></ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Resume"
        message="This will permanently delete the resume. Are you sure?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
      <SnackbarAlert
        open={snack.open}
        message={snack.message}
        severity={snack.severity}
        onClose={() => setSnack((s) => ({ ...s, open: false }))}
      />
    </PageWrapper>
  );
};

export default HomePage;
