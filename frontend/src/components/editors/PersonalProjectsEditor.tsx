import { FC, useState } from 'react';
import {
  Card, CardContent, Typography, Button, Box, TextField,
  Accordion, AccordionSummary, AccordionDetails, IconButton, Divider,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import { v4 as uuidv4 } from 'uuid';
import { PersonalProject, SourceCodeLink } from '@/types/resume';
import { useAutoSave } from '@/hooks/useAutoSave';

interface PersonalProjectsEditorProps {
  data: PersonalProject[];
  onSave: (data: PersonalProject[]) => Promise<void>;
  saveToken: number;
  onSavingChange: (saving: boolean) => void;
}

const emptyProject = (): PersonalProject => ({
  id: uuidv4(), title: '', bullets: [''], liveDemo: '', sourceCodeLinks: [{ label: 'Source Code', url: '' }],
});

const PersonalProjectsEditor: FC<PersonalProjectsEditorProps> = ({ data, onSave, saveToken, onSavingChange }) => {
  const [projects, setProjects] = useState<PersonalProject[]>(data.length ? data : [emptyProject()]);
  const [saving, setSaving] = useState(false);

  useAutoSave(projects, onSave, saveToken, onSavingChange);

  const updateField = (id: string, field: keyof PersonalProject, val: unknown) =>
    setProjects((prev) => prev.map((p) => p.id === id ? { ...p, [field]: val } : p));

  const updateBullet = (id: string, idx: number, val: string) =>
    setProjects((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      const bullets = [...p.bullets]; bullets[idx] = val; return { ...p, bullets };
    }));

  const updateLink = (id: string, idx: number, field: keyof SourceCodeLink, val: string) =>
    setProjects((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      const sourceCodeLinks = p.sourceCodeLinks.map((l, i) => i === idx ? { ...l, [field]: val } : l);
      return { ...p, sourceCodeLinks };
    }));

  const handleSave = async () => {
    setSaving(true);
    onSavingChange(true);
    try { await onSave(projects); } finally {
      setSaving(false);
      onSavingChange(false);
    }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Personal Projects</Typography>

        {projects.map((project, idx) => (
          <Accordion key={project.id} defaultExpanded={idx === 0} sx={{ mb: 1, '&:before': { display: 'none' }, border: '1px solid #e5e7eb', boxShadow: 'none', borderRadius: '8px !important' }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography sx={{ fontWeight: 600 }}>{project.title || `Project ${idx + 1}`}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <TextField fullWidth size="small" label="Project Title" value={project.title} onChange={(e) => updateField(project.id, 'title', e.target.value)} sx={{ mb: 2 }} />
              <TextField fullWidth size="small" label="Live Demo URL" value={project.liveDemo} onChange={(e) => updateField(project.id, 'liveDemo', e.target.value)} sx={{ mb: 2 }} />

              <Typography variant="subtitle2" gutterBottom>Source Code Links</Typography>
              {project.sourceCodeLinks.map((link, li) => (
                <Box key={li} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
                  <TextField size="small" label="Label" value={link.label} onChange={(e) => updateLink(project.id, li, 'label', e.target.value)} sx={{ width: 180 }} />
                  <TextField size="small" label="URL" value={link.url} onChange={(e) => updateLink(project.id, li, 'url', e.target.value)} sx={{ flex: 1 }} />
                  <IconButton size="small" color="error" onClick={() => setProjects((p) => p.map((pr) => pr.id !== project.id ? pr : { ...pr, sourceCodeLinks: pr.sourceCodeLinks.filter((_, i) => i !== li) }))}><DeleteIcon fontSize="small" /></IconButton>
                </Box>
              ))}
              <Button size="small" startIcon={<AddIcon />} onClick={() => setProjects((p) => p.map((pr) => pr.id !== project.id ? pr : { ...pr, sourceCodeLinks: [...pr.sourceCodeLinks, { label: '', url: '' }] }))}>Add Link</Button>

              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>Bullet Points</Typography>
              {project.bullets.map((b, bi) => (
                <Box key={bi} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
                  <TextField fullWidth size="small" value={b} onChange={(e) => updateBullet(project.id, bi, e.target.value)} />
                  <IconButton size="small" color="error" onClick={() => setProjects((p) => p.map((pr) => pr.id !== project.id ? pr : { ...pr, bullets: pr.bullets.filter((_, i) => i !== bi) }))} disabled={project.bullets.length <= 1}><DeleteIcon fontSize="small" /></IconButton>
                </Box>
              ))}
              <Button size="small" startIcon={<AddIcon />} onClick={() => setProjects((p) => p.map((pr) => pr.id !== project.id ? pr : { ...pr, bullets: [...pr.bullets, ''] }))}>Add Bullet</Button>

              <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={() => setProjects((p) => p.filter((pr) => pr.id !== project.id))} disabled={projects.length <= 1}>Remove Project</Button>
              </Box>
            </AccordionDetails>
          </Accordion>
        ))}

        <Button startIcon={<AddIcon />} onClick={() => setProjects((p) => [...p, emptyProject()])} sx={{ mt: 1 }}>Add Project</Button>
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Projects'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PersonalProjectsEditor;
