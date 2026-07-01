import { FC, useState } from 'react';
import { Card, CardContent, Typography, Button, Box, Tooltip, IconButton } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ClearIcon from '@mui/icons-material/Clear';
import RichTextEditor from '@/components/shared/RichTextEditor';
import { useAutoSave } from '@/hooks/useAutoSave';

interface TechnicalSkillsEditorProps {
  data: string;
  onSave: (data: string) => Promise<void>;
  saveToken: number;
  onSavingChange: (saving: boolean) => void;
}

const TechnicalSkillsEditor: FC<TechnicalSkillsEditorProps> = ({ data, onSave, saveToken, onSavingChange }) => {
  const [content, setContent] = useState(data);
  const [saving, setSaving] = useState(false);
  const [editorKey, setEditorKey] = useState(0);

  useAutoSave(content, onSave, saveToken, onSavingChange);

  const handleSave = async () => {
    setSaving(true);
    onSavingChange(true);
    try { await onSave(content); } finally {
      setSaving(false);
      onSavingChange(false);
    }
  };

  const handleClear = () => {
    setContent('');
    setEditorKey((k) => k + 1);
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Technical Skills</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>e.g. Frontend: React.js, TypeScript, HTML, CSS</Typography>
          <Tooltip title="Clear all skills">
            <IconButton size="small" onClick={handleClear} color="default">
              <ClearIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
        <RichTextEditor key={editorKey} value={content} onChange={setContent} minHeight={200} />
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Skills'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default TechnicalSkillsEditor;
