import { FC, useState, KeyboardEvent } from 'react';
import { Card, CardContent, Typography, Button, Box, TextField, Chip } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import { useAutoSave } from '@/hooks/useAutoSave';

interface LanguagesEditorProps {
  data: string[];
  onSave: (data: string[]) => Promise<void>;
  saveToken: number;
  onSavingChange: (saving: boolean) => void;
}

const LanguagesEditor: FC<LanguagesEditorProps> = ({ data, onSave, saveToken, onSavingChange }) => {
  const [languages, setLanguages] = useState<string[]>(data);
  const [input, setInput] = useState('');
  const [saving, setSaving] = useState(false);

  useAutoSave(languages, onSave, saveToken, onSavingChange);

  const addLanguage = () => {
    const trimmed = input.trim();
    if (trimmed && !languages.includes(trimmed)) setLanguages((p) => [...p, trimmed]);
    setInput('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addLanguage(); }
  };

  const handleSave = async () => {
    setSaving(true);
    onSavingChange(true);
    try { await onSave(languages); } finally {
      setSaving(false);
      onSavingChange(false);
    }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Languages</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2, minHeight: 40 }}>
          {languages.map((lang) => (
            <Chip key={lang} label={lang} onDelete={() => setLanguages((p) => p.filter((l) => l !== lang))} color="primary" variant="outlined" />
          ))}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField size="small" label="Add language" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder="Press Enter to add" sx={{ flex: 1 }} />
          <Button variant="outlined" onClick={addLanguage} disabled={!input.trim()}>Add</Button>
        </Box>
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Languages'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default LanguagesEditor;
