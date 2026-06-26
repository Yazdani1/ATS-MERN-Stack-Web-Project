import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline, CircularProgress, Box } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import theme from '@/theme';
import { AuthProvider } from '@/context/AuthContext';
import ProtectedRoute from '@/components/shared/ProtectedRoute';

const LoginPage = lazy(() => import('@/pages/LoginPage'));
const HomePage = lazy(() => import('@/pages/HomePage'));
const ResumeEditorPage = lazy(() => import('@/pages/ResumeEditorPage'));
const PreviewPage = lazy(() => import('@/pages/PreviewPage'));
const AtsScorePage = lazy(() => import('@/pages/AtsScorePage'));
const JobApplicationsPage = lazy(() => import('@/pages/JobApplicationsPage'));
const AccountPage = lazy(() => import('@/pages/AccountPage'));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

const PageFallback = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
    <CircularProgress />
  </Box>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/resume/:id" element={<ResumeEditorPage />} />
                <Route path="/preview/:id" element={<PreviewPage />} />
                <Route path="/ats-check" element={<AtsScorePage />} />
                <Route path="/job-applications" element={<JobApplicationsPage />} />
                <Route path="/account" element={<AccountPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
