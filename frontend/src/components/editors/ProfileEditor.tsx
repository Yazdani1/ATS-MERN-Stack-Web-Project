import { FC, useState } from 'react';
import { Card, CardContent, Typography, Button, Box } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import RichTextEditor from '@/components/shared/RichTextEditor';
import { useAutoSave } from '@/hooks/useAutoSave';

interface ProfileEditorProps {
  data: { content: string };
  onSave: (data: { content: string }) => Promise<void>;
  saveToken: number;
  onSavingChange: (saving: boolean) => void;
}

const ProfileEditor: FC<ProfileEditorProps> = ({ data, onSave, saveToken, onSavingChange }) => {
  const [content, setContent] = useState(data.content);
  const [saving, setSaving] = useState(false);

  useAutoSave(content, (c) => onSave({ content: c }), saveToken, onSavingChange);

  const handleSave = async () => {
    setSaving(true);
    onSavingChange(true);
    try { await onSave({ content }); } finally {
      setSaving(false);
      onSavingChange(false);
    }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Profile / Summary</Typography>
        <RichTextEditor value={content} onChange={setContent} placeholder="Write a compelling professional summary…" minHeight={140} />
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Profile'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ProfileEditor;
