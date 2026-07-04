import { FC, useState, useRef } from 'react';
import {
  Box, Card, CardContent, TextField, Typography, Button, Grid,
  Avatar, CircularProgress, IconButton, Tooltip, InputAdornment,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonIcon from '@mui/icons-material/Person';
import ClearIcon from '@mui/icons-material/Clear';
import { PersonalInfo } from '@/types/resume';
import { uploadResumePhoto } from '@/api/resumeApi';
import { useAutoSave } from '@/hooks/useAutoSave';

interface PersonalInfoEditorProps {
  resumeId: string;
  data: PersonalInfo;
  onSave: (data: PersonalInfo) => Promise<void>;
  saveToken: number;
  onSavingChange: (saving: boolean) => void;
}

const PersonalInfoEditor: FC<PersonalInfoEditorProps> = ({ resumeId, data, onSave, saveToken, onSavingChange }) => {
  const [form, setForm] = useState<PersonalInfo>(data);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useAutoSave(form, onSave, saveToken, onSavingChange);

  const field = (key: keyof PersonalInfo, label: string, half = false) => (
    <Grid size={{ xs: 12, sm: half ? 6 : 12 }}>
      <TextField
        fullWidth size="small" label={label}
        value={form[key] ?? ''}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
      />
    </Grid>
  );

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const photoUrl = await uploadResumePhoto(resumeId, file);
      setForm((f) => ({ ...f, photoUrl }));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = async () => {
    const updated = { ...form, photoUrl: '' };
    setForm(updated);
    setSaving(true);
    onSavingChange(true);
    try { await onSave(updated); } finally {
      setSaving(false);
      onSavingChange(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    onSavingChange(true);
    try { await onSave(form); } finally {
      setSaving(false);
      onSavingChange(false);
    }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Personal Information</Typography>

        <Grid container spacing={2} sx={{ alignItems: 'flex-start' }}>
          {/* Form fields */}
          <Grid size={{ xs: 12, sm: 8 }}>
            <Grid container spacing={2}>
              {field('fullName', 'Full Name')}
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth size="small" label="Job Title"
                  value={form.jobTitle ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, jobTitle: e.target.value }))}
                  slotProps={{
                    input: {
                      endAdornment: form.jobTitle ? (
                        <InputAdornment position="end">
                          <Tooltip title="Clear job title">
                            <IconButton size="small" edge="end" onClick={() => setForm((f) => ({ ...f, jobTitle: '' }))}>
                              <ClearIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </InputAdornment>
                      ) : null,
                    },
                  }}
                />
              </Grid>
              {field('address', 'Address')}
              {field('email', 'Email', true)}
              {field('phone', 'Phone', true)}
              {field('github', 'GitHub URL')}
              {field('linkedin', 'LinkedIn URL')}
              {field('portfolioUrl', 'Portfolio URL', true)}
              {field('portfolioLabel', 'Portfolio Link Label', true)}
              {field('workAuthorization', 'Work Authorization')}
            </Grid>
          </Grid>

          {/* Photo upload */}
          <Grid size={{ xs: 12, sm: 4 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.5,
                p: 2,
                border: '1px dashed',
                borderColor: 'divider',
                borderRadius: 2,
                bgcolor: 'grey.50',
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                Profile Photo
              </Typography>

              <Box sx={{ position: 'relative' }}>
                <Avatar
                  src={form.photoUrl || undefined}
                  sx={{
                    width: 120,
                    height: 148,
                    borderRadius: 2,
                    bgcolor: 'grey.200',
                    border: '2px solid',
                    borderColor: form.photoUrl ? 'primary.main' : 'divider',
                  }}
                  variant="rounded"
                >
                  {!form.photoUrl && <PersonIcon sx={{ fontSize: 56, color: 'grey.400' }} />}
                </Avatar>
                {uploading && (
                  <Box
                    sx={{
                      position: 'absolute', inset: 0, display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      bgcolor: 'rgba(255,255,255,0.75)', borderRadius: 2,
                    }}
                  >
                    <CircularProgress size={32} />
                  </Box>
                )}
              </Box>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handlePhotoSelect}
              />

              <Button
                size="small"
                variant="outlined"
                startIcon={<PhotoCameraIcon />}
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || saving}
                fullWidth
              >
                {form.photoUrl ? 'Replace Photo' : 'Upload Photo'}
              </Button>

              {form.photoUrl && (
                <Tooltip title="Remove photo and save">
                  <IconButton
                    size="small"
                    color="error"
                    onClick={handleRemovePhoto}
                    disabled={uploading || saving}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}

              <Typography variant="caption" color="text.secondary" align="center">
                JPG, PNG · max 5 MB
              </Typography>
            </Box>
          </Grid>
        </Grid>

        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={saving || uploading}
          >
            {saving ? 'Saving…' : 'Save Personal Info'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PersonalInfoEditor;
