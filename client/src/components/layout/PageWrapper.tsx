import React from 'react';
import { Box } from '@mui/material';
import AppBar from './AppBar';

interface Props { children: React.ReactNode }

export default function PageWrapper({ children }: Props) {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar />
      <Box sx={{ pt: '64px' }}>{children}</Box>
    </Box>
  );
}
