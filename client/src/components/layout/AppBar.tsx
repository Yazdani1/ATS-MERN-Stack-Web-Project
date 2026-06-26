import React from 'react';
import { AppBar as MuiAppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import { useNavigate } from 'react-router-dom';

export default function AppBar() {
  const navigate = useNavigate();
  return (
    <MuiAppBar position="fixed" elevation={0} sx={{ borderBottom: '1px solid #e5e7eb', bgcolor: 'white', color: 'text.primary' }}>
      <Toolbar>
        <DescriptionIcon sx={{ color: 'primary.main', mr: 1 }} />
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, color: 'primary.main', cursor: 'pointer' }} onClick={() => navigate('/')}>
          ATS Resume Builder
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="text" onClick={() => navigate('/')}>Home</Button>
        </Box>
      </Toolbar>
    </MuiAppBar>
  );
}
