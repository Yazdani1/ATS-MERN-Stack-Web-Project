import { FC, useState } from 'react';
import { Card, CardContent, Typography, Button, Box } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import RichTextEditor from '@/components/shared/RichTextEditor';

interface ProfileEditorProps {
  data: { content: string };
  onSave: (data: { content: string }) => Promise<void>;
}

const ProfileEditor: FC<ProfileEditorProps> = ({ data, onSave }) => {
  const [content, setContent] = useState(data.content);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try { await onSave({ content }); } finally { setSaving(false); }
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
