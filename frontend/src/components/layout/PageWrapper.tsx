import { FC, useState } from 'react';
import { Box } from '@mui/material';
import Sidebar from '@/components/layout/Sidebar';

interface PageWrapperProps {
  children: React.ReactNode;
}

const PageWrapper: FC<PageWrapperProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
      <Box component="main" sx={{ flexGrow: 1, overflow: 'auto', minHeight: '100vh' }}>
        {children}
      </Box>
    </Box>
  );
};

export default PageWrapper;
