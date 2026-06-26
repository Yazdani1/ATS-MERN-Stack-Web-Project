import { useState } from 'react';
import {
  Container, Typography, Box, Paper, TextField, Button,
  Divider, Alert, CircularProgress, IconButton, InputAdornment,
} from '@mui/material';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import LockIcon from '@mui/icons-material/Lock';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import SaveIcon from '@mui/icons-material/Save';
import { changePassword, createUser } from '@/api/authApi';
import { useAuthContext } from '@/context/AuthContext';
import PageWrapper from '@/components/layout/PageWrapper';

const AccountPage = () => {
  const { user } = useAuthContext();

  // ── Change password ──────────────────────────────────────────
  const [cpCurrent, setCpCurrent] = useState('');
  const [cpNew, setCpNew] = useState('');
  const [cpConfirm, setCpConfirm] = useState('');
  const [showCpCurrent, setShowCpCurrent] = useState(false);
  const [showCpNew, setShowCpNew] = useState(false);
  const [cpError, setCpError] = useState('');
  const [cpSuccess, setCpSuccess] = useState('');
  const [cpLoading, setCpLoading] = useState(false);

  const handleChangePassword = async () => {
    setCpError(''); setCpSuccess('');
    if (!cpCurrent) { setCpError('Current password is required.'); return; }
    if (!cpNew) { setCpError('New password is required.'); return; }
    if (cpNew.length < 6) { setCpError('New password must be at least 6 characters.'); return; }
    if (cpNew !== cpConfirm) { setCpError('New passwords do not match.'); return; }
    setCpLoading(true);
    try {
      await changePassword(cpCurrent, cpNew);
      setCpSuccess('Password changed successfully.');
      setCpCurrent(''); setCpNew(''); setCpConfirm('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setCpError(msg ?? 'Failed to change password.');
    } finally {
      setCpLoading(false);
    }
  };

  // ── Create new user ──────────────────────────────────────────
  const [nuEmail, setNuEmail] = useState('');
  const [nuPassword, setNuPassword] = useState('');
  const [showNuPw, setShowNuPw] = useState(false);
  const [nuError, setNuError] = useState('');
  const [nuSuccess, setNuSuccess] = useState('');
  const [nuLoading, setNuLoading] = useState(false);

  const handleCreateUser = async () => {
    setNuError(''); setNuSuccess('');
    if (!nuEmail.trim()) { setNuError('Email is required.'); return; }
    if (!nuPassword) { setNuError('Password is required.'); return; }
    if (nuPassword.length < 6) { setNuError('Password must be at least 6 characters.'); return; }
    setNuLoading(true);
    try {
      const created = await createUser(nuEmail.trim(), nuPassword);
      setNuSuccess(`User "${created.email}" created successfully.`);
      setNuEmail(''); setNuPassword('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setNuError(msg ?? 'Failed to create user.');
    } finally {
      setNuLoading(false);
    }
  };

  return (
    <PageWrapper>
      <Container maxWidth="sm" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
          <ManageAccountsIcon sx={{ fontSize: 30, color: 'primary.main' }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Account Settings</Typography>
            <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
          </Box>
        </Box>

        {/* ── Change Password ── */}
        <Paper variant="outlined" sx={{ borderRadius: 2, mb: 3 }}>
          <Box sx={{ px: 3, pt: 3, pb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
              <LockIcon sx={{ color: 'primary.main', fontSize: 20 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Change Password</Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />

            {cpError && <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }}>{cpError}</Alert>}
            {cpSuccess && <Alert severity="success" sx={{ mb: 2, borderRadius: 1.5 }}>{cpSuccess}</Alert>}

            <TextField
              fullWidth
              label="Current Password"
              type={showCpCurrent ? 'text' : 'password'}
              value={cpCurrent}
              onChange={(e) => setCpCurrent(e.target.value)}
              sx={{ mb: 2 }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowCpCurrent((v) => !v)} edge="end" tabIndex={-1}>
                        {showCpCurrent ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              fullWidth
              label="New Password"
              type={showCpNew ? 'text' : 'password'}
              value={cpNew}
              onChange={(e) => setCpNew(e.target.value)}
              sx={{ mb: 2 }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowCpNew((v) => !v)} edge="end" tabIndex={-1}>
                        {showCpNew ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              fullWidth
              label="Confirm New Password"
              type="password"
              value={cpConfirm}
              onChange={(e) => setCpConfirm(e.target.value)}
              sx={{ mb: 3 }}
            />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', pb: 3 }}>
              <Button
                variant="contained"
                startIcon={cpLoading ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                onClick={handleChangePassword}
                disabled={cpLoading}
              >
                {cpLoading ? 'Saving…' : 'Update Password'}
              </Button>
            </Box>
          </Box>
        </Paper>

        {/* ── Add New User ── */}
        <Paper variant="outlined" sx={{ borderRadius: 2 }}>
          <Box sx={{ px: 3, pt: 3, pb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
              <PersonAddIcon sx={{ color: 'primary.main', fontSize: 20 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Add New User</Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Create a new account that can access this application. Registration is only available here — there is no public sign-up.
            </Typography>

            {nuError && <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }}>{nuError}</Alert>}
            {nuSuccess && <Alert severity="success" sx={{ mb: 2, borderRadius: 1.5 }}>{nuSuccess}</Alert>}

            <TextField
              fullWidth
              label="Email address"
              type="email"
              value={nuEmail}
              onChange={(e) => setNuEmail(e.target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Password"
              type={showNuPw ? 'text' : 'password'}
              value={nuPassword}
              onChange={(e) => setNuPassword(e.target.value)}
              helperText="Minimum 6 characters"
              sx={{ mb: 3 }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowNuPw((v) => !v)} edge="end" tabIndex={-1}>
                        {showNuPw ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', pb: 3 }}>
              <Button
                variant="contained"
                startIcon={nuLoading ? <CircularProgress size={16} color="inherit" /> : <PersonAddIcon />}
                onClick={handleCreateUser}
                disabled={nuLoading}
              >
                {nuLoading ? 'Creating…' : 'Create User'}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>
    </PageWrapper>
  );
};

export default AccountPage;
