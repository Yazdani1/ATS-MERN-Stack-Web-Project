import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, CircularProgress, Paper,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useParams, useNavigate } from 'react-router-dom';
import { useResume } from '@/hooks/useResume';
import { downloadResumePdf } from '@/api/resumeApi';
import client from '@/api/client';
import PageWrapper from '@/components/layout/PageWrapper';
import SnackbarAlert from '@/components/shared/SnackbarAlert';

const PreviewPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: resume, isLoading } = useResume(id!);

  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [pdfLoading, setPdfLoading] = useState(!!id);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [fileName, setFileName] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    if (!id) return;
    let objectUrl = '';
    client.get(`/resume/${id}/preview`, { responseType: 'blob' })
      .then((res) => {
        objectUrl = URL.createObjectURL(res.data);
        setPdfUrl(objectUrl);
      })
      .catch(() => {
        setSnack({ open: true, message: 'Failed to load PDF preview.', severity: 'error' });
      })
      .finally(() => setPdfLoading(false));

    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [id]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const blob = await downloadResumePdf(id!, fileName || resume?.originalFileName?.replace('.pdf', '') || 'my-resume');
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${fileName || 'resume'}_${ts}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDialogOpen(false);
      setSnack({ open: true, message: 'PDF downloaded successfully!', severity: 'success' });
    } catch {
      setSnack({ open: true, message: 'Download failed. Please try again.', severity: 'error' });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <PageWrapper>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(`/resume/${id}`)}>Back to Editor</Button>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>ATS Preview</Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            size="large"
            onClick={() => { setFileName(resume?.originalFileName?.replace('.pdf', '') ?? 'my-resume'); setDialogOpen(true); }}
          >
            Download PDF
          </Button>
        </Box>

        {isLoading || pdfLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Paper elevation={2} sx={{ borderRadius: 2, overflow: 'hidden', height: 'calc(100vh - 200px)', minHeight: 600 }}>
            <iframe
              src={pdfUrl}
              title="Resume Preview"
              style={{ width: '100%', height: '100%', border: 'none' }}
            />
          </Paper>
        )}
      </Container>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Download Resume PDF</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Enter a filename for your downloaded PDF (without extension).
          </Typography>
          <TextField
            fullWidth
            label="File Name"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="e.g. John_Doe_Senior_Developer"
            helperText="Special characters will be replaced with underscores"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            startIcon={downloading ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />}
            onClick={handleDownload}
            disabled={downloading || !fileName.trim()}
          >
            {downloading ? 'Generating…' : 'Download'}
          </Button>
        </DialogActions>
      </Dialog>

      <SnackbarAlert open={snack.open} message={snack.message} severity={snack.severity} onClose={() => setSnack((s) => ({ ...s, open: false }))} />
    </PageWrapper>
  );
};

export default PreviewPage;
