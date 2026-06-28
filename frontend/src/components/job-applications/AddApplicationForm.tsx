import { FC, useState, useEffect, useLayoutEffect, useRef } from 'react';
import {
  Box, TextField, MenuItem, Grid, Typography, CircularProgress, Alert,
} from '@mui/material';
import { JOB_CATEGORIES, JobApplicationStatus } from '@/types/jobApplication';
import { useCreateJobApplication } from '@/hooks/useJobApplications';

interface AddApplicationFormProps {
  onSavingChange: (saving: boolean) => void;
  onAdded: () => void;
}

const AddApplicationForm: FC<AddApplicationFormProps> = ({ onSavingChange, onAdded }) => {
  const [companyName, setCompanyName] = useState('');
  const [jobCategory, setJobCategory] = useState('');
  const [jobLink, setJobLink] = useState('');
  const [saveError, setSaveError] = useState(false);

  const mutation = useCreateJobApplication();

  const latestSavingChange = useRef(onSavingChange);
  const latestOnAdded = useRef(onAdded);
  useLayoutEffect(() => {
    latestSavingChange.current = onSavingChange;
    latestOnAdded.current = onAdded;
  });

  const isComplete = companyName.trim() !== '' && jobCategory !== '' && jobLink.trim() !== '';

  useEffect(() => {
    if (!isComplete) return;
    const timer = setTimeout(async () => {
      latestSavingChange.current(true);
      try {
        await mutation.mutateAsync({
          companyName: companyName.trim(),
          jobCategory,
          jobLink: jobLink.trim(),
          status: 'applied' as JobApplicationStatus,
        });
        setCompanyName('');
        setJobCategory('');
        setJobLink('');
        latestOnAdded.current();
      } catch {
        setSaveError(true);
      } finally {
        latestSavingChange.current(false);
      }
    }, 1500);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyName, jobCategory, jobLink]);

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.08em' }}>
        New Application
        {isComplete && (
          <Box component="span" sx={{ ml: 1, display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'success.main' }}>
            <CircularProgress size={10} thickness={5} color="inherit" />
            <Typography component="span" sx={{ fontSize: '0.7rem', fontWeight: 500 }}>auto-saving…</Typography>
          </Box>
        )}
      </Typography>

      {saveError && (
        <Alert severity="error" sx={{ mb: 1.5, py: 0.5 }} onClose={() => setSaveError(false)}>
          Failed to save. Please check your connection and try again.
        </Alert>
      )}

      <Grid container spacing={1.5}>
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            size="small"
            label="Company Name *"
            value={companyName}
            onChange={(e) => { setCompanyName(e.target.value); setSaveError(false); }}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            size="small"
            label="Job Application Link *"
            placeholder="https://..."
            value={jobLink}
            onChange={(e) => { setJobLink(e.target.value); setSaveError(false); }}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            select
            fullWidth
            size="small"
            label="Job Category *"
            value={jobCategory}
            onChange={(e) => { setJobCategory(e.target.value); setSaveError(false); }}
          >
            <MenuItem value=""><em>— Select category —</em></MenuItem>
            {JOB_CATEGORIES.map((c) => (
              <MenuItem key={c} value={c}>{c}</MenuItem>
            ))}
          </TextField>
        </Grid>
      </Grid>

      <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 1 }}>
        {isComplete ? 'Saving in 1.5 s…' : 'Fill all 3 fields to auto-save'}
      </Typography>
    </Box>
  );
};

export default AddApplicationForm;
