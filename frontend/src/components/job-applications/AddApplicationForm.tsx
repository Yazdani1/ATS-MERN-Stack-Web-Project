import { FC, useState } from 'react';
import {
  Box, Button, TextField, MenuItem, Grid, Collapse, Paper, Typography, CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { STATUS_OPTIONS, JOB_CATEGORIES, JobApplicationStatus } from '@/types/jobApplication';
import { useCreateJobApplication } from '@/hooks/useJobApplications';

interface AddApplicationFormProps {
  open: boolean;
  onClose: () => void;
  onAdded: () => void;
}

const AddApplicationForm: FC<AddApplicationFormProps> = ({ open, onClose, onAdded }) => {
  const [companyName, setCompanyName] = useState('');
  const [jobCategory, setJobCategory] = useState('');
  const [jobLink, setJobLink] = useState('');
  const [status, setStatus] = useState<JobApplicationStatus>('applied');
  const [error, setError] = useState('');

  const mutation = useCreateJobApplication();

  const handleSubmit = async () => {
    if (!companyName.trim()) { setError('companyName'); return; }
    if (!jobCategory) { setError('jobCategory'); return; }
    if (!jobLink.trim()) { setError('jobLink'); return; }
    setError('');
    try {
      await mutation.mutateAsync({ companyName: companyName.trim(), jobCategory, jobLink: jobLink.trim(), status });
      setCompanyName('');
      setJobCategory('');
      setJobLink('');
      setStatus('applied');
      onClose();
      onAdded();
    } catch {
      setError('Failed to add application. Please try again.');
    }
  };

  return (
    <Collapse in={open} unmountOnExit>
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, mb: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2.5 }}>New Job Application</Typography>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="Company Name *"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              error={error === 'companyName'}
              helperText={error === 'companyName' ? 'Company name is required.' : ''}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              autoFocus={open}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="Job Application Link *"
              placeholder="https://..."
              value={jobLink}
              onChange={(e) => setJobLink(e.target.value)}
              error={error === 'jobLink'}
              helperText={error === 'jobLink' ? 'Job application link is required.' : ''}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              fullWidth
              label="Job Category *"
              value={jobCategory}
              onChange={(e) => setJobCategory(e.target.value)}
              error={error === 'jobCategory'}
              helperText={error === 'jobCategory' ? 'Job category is required.' : ''}
            >
              <MenuItem value=""><em>— Select category —</em></MenuItem>
              {JOB_CATEGORIES.map((c) => (
                <MenuItem key={c} value={c}>{c}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              fullWidth
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as JobApplicationStatus)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 2.5 }}>
          <Button variant="outlined" color="inherit" onClick={onClose}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={mutation.isPending}
            startIcon={mutation.isPending ? <CircularProgress size={16} color="inherit" /> : <AddIcon />}
          >
            {mutation.isPending ? 'Saving…' : 'Save'}
          </Button>
        </Box>
      </Paper>
    </Collapse>
  );
};

export default AddApplicationForm;
