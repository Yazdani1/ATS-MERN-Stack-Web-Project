import React, { useState } from 'react';
import {
  Card, CardContent, Typography, Button, Box, TextField, Grid,
  Accordion, AccordionSummary, AccordionDetails, IconButton,
  Select, MenuItem, FormControl, InputLabel, Divider,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import { v4 as uuidv4 } from 'uuid';
import { WorkExperienceEntry } from '../../types/resume';

interface Props {
  data: WorkExperienceEntry[];
  onSave: (data: WorkExperienceEntry[]) => Promise<void>;
}

const EMPLOYMENT_TYPES = ['Full-Time', 'Part-Time', 'Working Student', 'Contract', 'Freelance', 'Internship'];

const emptyEntry = (): WorkExperienceEntry => ({
  id: uuidv4(), jobTitle: '', company: '', location: '',
  startDate: '', endDate: '', employmentType: '', companyWebsite: '', bullets: [''],
});

export default function WorkExperienceEditor({ data, onSave }: Props) {
  const [entries, setEntries] = useState<WorkExperienceEntry[]>(data.length ? data : [emptyEntry()]);
  const [saving, setSaving] = useState(false);

  const update = (id: string, field: keyof WorkExperienceEntry, value: string | string[]) =>
    setEntries((prev) => prev.map((e) => e.id === id ? { ...e, [field]: value } : e));

  const updateBullet = (id: string, idx: number, val: string) =>
    setEntries((prev) => prev.map((e) => {
      if (e.id !== id) return e;
      const bullets = [...e.bullets]; bullets[idx] = val; return { ...e, bullets };
    }));

  const addBullet = (id: string) =>
    setEntries((prev) => prev.map((e) => e.id === id ? { ...e, bullets: [...e.bullets, ''] } : e));

  const removeBullet = (id: string, idx: number) =>
    setEntries((prev) => prev.map((e) => {
      if (e.id !== id) return e;
      return { ...e, bullets: e.bullets.filter((_, i) => i !== idx) };
    }));

  const removeEntry = (id: string) => setEntries((prev) => prev.filter((e) => e.id !== id));

  const handleSave = async () => { setSaving(true); try { await onSave(entries); } finally { setSaving(false); } };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Work Experience</Typography>

        {entries.map((entry, idx) => (
          <Accordion key={entry.id} defaultExpanded={idx === 0} sx={{ mb: 1, '&:before': { display: 'none' }, border: '1px solid #e5e7eb', boxShadow: 'none', borderRadius: '8px !important' }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography sx={{ fontWeight: 600 }}>{entry.jobTitle || `Experience ${idx + 1}`}</Typography>
              {entry.company && <Typography color="text.secondary" sx={{ ml: 1 }}>— {entry.company}</Typography>}
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth size="small" label="Job Title" value={entry.jobTitle} onChange={(e) => update(entry.id, 'jobTitle', e.target.value)} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth size="small" label="Company" value={entry.company} onChange={(e) => update(entry.id, 'company', e.target.value)} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth size="small" label="Location" value={entry.location} onChange={(e) => update(entry.id, 'location', e.target.value)} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Employment Type</InputLabel>
                    <Select label="Employment Type" value={entry.employmentType} onChange={(e) => update(entry.id, 'employmentType', e.target.value)}>
                      {EMPLOYMENT_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth size="small" label="Start Date (e.g. Sep 2023)" value={entry.startDate} onChange={(e) => update(entry.id, 'startDate', e.target.value)} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth size="small" label="End Date (or Present)" value={entry.endDate} onChange={(e) => update(entry.id, 'endDate', e.target.value)} />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField fullWidth size="small" label="Company Website" value={entry.companyWebsite} onChange={(e) => update(entry.id, 'companyWebsite', e.target.value)} />
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>Bullet Points</Typography>
              {entry.bullets.map((b, bi) => (
                <Box key={bi} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
                  <TextField fullWidth size="small" placeholder={`Achievement ${bi + 1}`} value={b} onChange={(e) => updateBullet(entry.id, bi, e.target.value)} />
                  <IconButton size="small" color="error" onClick={() => removeBullet(entry.id, bi)} disabled={entry.bullets.length <= 1}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              ))}
              <Button size="small" startIcon={<AddIcon />} onClick={() => addBullet(entry.id)}>Add Bullet</Button>

              <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={() => removeEntry(entry.id)} disabled={entries.length <= 1}>
                  Remove Entry
                </Button>
              </Box>
            </AccordionDetails>
          </Accordion>
        ))}

        <Button startIcon={<AddIcon />} onClick={() => setEntries((p) => [...p, emptyEntry()])} sx={{ mt: 1 }}>
          Add Experience
        </Button>

        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Work Experience'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
