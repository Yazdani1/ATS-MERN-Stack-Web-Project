import React, { useState } from 'react';
import { Card, CardContent, Typography, Button, Box, TextField, IconButton, Grid } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import { v4 as uuidv4 } from 'uuid';
import { TechnicalSkillCategory } from '../../types/resume';

interface Props {
  data: TechnicalSkillCategory[];
  onSave: (data: TechnicalSkillCategory[]) => Promise<void>;
}

const emptyCategory = (): TechnicalSkillCategory => ({ id: uuidv4(), category: '', skills: '' });

export default function TechnicalSkillsEditor({ data, onSave }: Props) {
  const [categories, setCategories] = useState<TechnicalSkillCategory[]>(data.length ? data : [emptyCategory()]);
  const [saving, setSaving] = useState(false);

  const update = (id: string, field: 'category' | 'skills', val: string) =>
    setCategories((prev) => prev.map((c) => c.id === id ? { ...c, [field]: val } : c));

  const remove = (id: string) => setCategories((prev) => prev.filter((c) => c.id !== id));

  const handleSave = async () => {
    setSaving(true);
    try { await onSave(categories); } finally { setSaving(false); }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Technical Skills</Typography>

        {categories.map((cat) => (
          <Box key={cat.id} sx={{ mb: 1.5 }}>
            <Grid container spacing={1.5} sx={{ alignItems: 'center' }}>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth size="small" label="Category"
                  placeholder="e.g. Frontend"
                  value={cat.category}
                  onChange={(e) => update(cat.id, 'category', e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 8 }}>
                <TextField
                  fullWidth size="small" label="Skills (comma-separated)"
                  placeholder="React.js, TypeScript, MUI…"
                  value={cat.skills}
                  onChange={(e) => update(cat.id, 'skills', e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 1 }}>
                <IconButton size="small" color="error" onClick={() => remove(cat.id)} disabled={categories.length <= 1}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Grid>
            </Grid>
          </Box>
        ))}

        <Button startIcon={<AddIcon />} size="small" onClick={() => setCategories((p) => [...p, emptyCategory()])}>
          Add Category
        </Button>

        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Skills'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
