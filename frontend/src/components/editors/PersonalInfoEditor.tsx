import { FC, useState } from 'react';
import { Box, Card, CardContent, TextField, Typography, Button, Grid } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import { PersonalInfo } from '@/types/resume';

interface PersonalInfoEditorProps {
  data: PersonalInfo;
  onSave: (data: PersonalInfo) => Promise<void>;
}

const PersonalInfoEditor: FC<PersonalInfoEditorProps> = ({ data, onSave }) => {
  const [form, setForm] = useState<PersonalInfo>(data);
  const [saving, setSaving] = useState(false);

  const field = (key: keyof PersonalInfo, label: string, half = false) => (
    <Grid size={{ xs: 12, sm: half ? 6 : 12 }}>
      <TextField
        fullWidth size="small" label={label}
        value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
      />
    </Grid>
  );

  const handleSave = async () => {
    setSaving(true);
    try { await onSave(form); } finally { setSaving(false); }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Personal Information</Typography>
        <Grid container spacing={2}>
          {field('fullName', 'Full Name')}
          {field('jobTitle', 'Job Title')}
          {field('address', 'Address')}
          {field('email', 'Email', true)}
          {field('phone', 'Phone', true)}
          {field('github', 'GitHub URL')}
          {field('linkedin', 'LinkedIn URL')}
          {field('workAuthorization', 'Work Authorization')}
        </Grid>
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Personal Info'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PersonalInfoEditor;
