import { FC } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import { Box, IconButton, Divider, Tooltip } from '@mui/material';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}

const RichTextEditor: FC<RichTextEditorProps> = ({ value, onChange, placeholder = 'Start writing...', minHeight = 120 }) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  if (!editor) return null;

  const btn = (label: string, icon: React.ReactNode, action: () => void, active?: boolean) => (
    <Tooltip title={label}>
      <IconButton size="small" onClick={action} color={active ? 'primary' : 'default'} sx={{ borderRadius: 1 }}>
        {icon}
      </IconButton>
    </Tooltip>
  );

  return (
    <Box sx={{ border: '1px solid #d1d5db', borderRadius: 1, overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.5, bgcolor: '#f9fafb', borderBottom: '1px solid #e5e7eb', flexWrap: 'wrap' }}>
        {btn('Bold', <FormatBoldIcon fontSize="small" />, () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'))}
        {btn('Italic', <FormatItalicIcon fontSize="small" />, () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'))}
        {btn('Underline', <FormatUnderlinedIcon fontSize="small" />, () => editor.chain().focus().toggleUnderline().run(), editor.isActive('underline'))}
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        {btn('Bullet list', <FormatListBulletedIcon fontSize="small" />, () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'))}
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        {btn('Undo', <UndoIcon fontSize="small" />, () => editor.chain().focus().undo().run())}
        {btn('Redo', <RedoIcon fontSize="small" />, () => editor.chain().focus().redo().run())}
      </Box>
      <Box sx={{
        p: 1.5,
        minHeight,
        '& .ProseMirror': { outline: 'none', minHeight, fontSize: '0.95rem' },
        '& .ProseMirror p.is-editor-empty:first-of-type::before': { color: '#9ca3af', content: 'attr(data-placeholder)', float: 'left', pointerEvents: 'none', height: 0 },
        '& ul': { pl: 2.5 },
      }}>
        <EditorContent editor={editor} />
      </Box>
    </Box>
  );
};

export default RichTextEditor;
