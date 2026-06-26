import { useState } from 'react';
import {
  Container, Typography, Box, Paper, TextField, Button,
  Divider, Alert, CircularProgress, IconButton, InputAdornment,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, Collapse, Tooltip,
} from '@mui/material';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PeopleIcon from '@mui/icons-material/People';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import SaveIcon from '@mui/icons-material/Save';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonIcon from '@mui/icons-material/Person';
import AddIcon from '@mui/icons-material/Add';
import { DateTime } from 'luxon';
import { useUsers, useDeleteUser, useUpdateUser, useCreateUser } from '@/hooks/useUsers';
import { useAuthContext } from '@/context/AuthContext';
import PageWrapper from '@/components/layout/PageWrapper';
import ConfirmDialog from '@/components/shared/ConfirmDialog';

// ── Reusable password field ────────────────────────────────────────────────────
interface PwFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  helperText?: string;
  disabled?: boolean;
  size?: 'small' | 'medium';
}
const PwField = ({ label, value, onChange, helperText, disabled, size }: PwFieldProps) => {
  const [show, setShow] = useState(false);
  return (
    <TextField
      fullWidth size={size}
      label={label} type={show ? 'text' : 'password'}
      value={value} onChange={(e) => onChange(e.target.value)}
      helperText={helperText} disabled={disabled}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={() => setShow((v) => !v)} edge="end" tabIndex={-1}>
                {show ? <VisibilityOffIcon /> : <VisibilityIcon />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
};

const apiMsg = (err: unknown) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? null;

const AccountPage = () => {
  const { user, refreshUser } = useAuthContext();

  // ── User list ────────────────────────────────────────────────────────────────
  const { data: users = [], isLoading: usersLoading } = useUsers();
  const updateMutation = useUpdateUser();
  const deleteMutation = useDeleteUser();
  const createMutation = useCreateUser();

  // ── Delete ───────────────────────────────────────────────────────────────────
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleteError('');
    try {
      await deleteMutation.mutateAsync(deleteId);
      setDeleteId(null);
    } catch (err) {
      setDeleteError(apiMsg(err) ?? 'Failed to delete user.');
      setDeleteId(null);
    }
  };

  // ── Inline edit (email + password) ──────────────────────────────────────────
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editEmail, setEditEmail] = useState('');
  const [editPw, setEditPw] = useState('');
  const [editPwConfirm, setEditPwConfirm] = useState('');
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');

  const openEdit = (id: string, currentEmail: string) => {
    setEditingId(id);
    setEditEmail(currentEmail);
    setEditPw(''); setEditPwConfirm('');
    setEditError(''); setEditSuccess('');
  };
  const closeEdit = () => { setEditingId(null); setEditError(''); setEditSuccess(''); };

  const handleUpdate = async (originalEmail: string) => {
    setEditError(''); setEditSuccess('');

    const emailTrimmed = editEmail.trim().toLowerCase();
    const emailChanged = emailTrimmed && emailTrimmed !== originalEmail;
    const pwFilled = !!editPw;

    if (!emailTrimmed) { setEditError('Email is required.'); return; }
    if (pwFilled && editPw.length < 6) { setEditError('Password must be at least 6 characters.'); return; }
    if (pwFilled && editPw !== editPwConfirm) { setEditError('Passwords do not match.'); return; }
    if (!emailChanged && !pwFilled) { setEditError('No changes to save.'); return; }

    const payload: { email?: string; newPassword?: string } = {};
    if (emailChanged) payload.email = emailTrimmed;
    if (pwFilled) payload.newPassword = editPw;

    try {
      await updateMutation.mutateAsync({ id: editingId!, payload });
      setEditSuccess('Updated successfully.');
      setEditPw(''); setEditPwConfirm('');
      if (emailChanged && originalEmail === user?.email) {
        await refreshUser();
      }
    } catch (err) {
      setEditError(apiMsg(err) ?? 'Failed to update user.');
    }
  };

  // ── Add new user (collapsible) ───────────────────────────────────────────────
  const [showAdd, setShowAdd] = useState(false);
  const [nuEmail, setNuEmail] = useState('');
  const [nuPassword, setNuPassword] = useState('');
  const [nuError, setNuError] = useState('');
  const [nuSuccess, setNuSuccess] = useState('');

  const handleCreateUser = async () => {
    setNuError(''); setNuSuccess('');
    if (!nuEmail.trim()) { setNuError('Email is required.'); return; }
    if (!nuPassword) { setNuError('Password is required.'); return; }
    if (nuPassword.length < 6) { setNuError('Password must be at least 6 characters.'); return; }
    try {
      const created = await createMutation.mutateAsync({ email: nuEmail.trim(), password: nuPassword });
      setNuSuccess(`User "${created.email}" created.`);
      setNuEmail(''); setNuPassword('');
    } catch (err) {
      setNuError(apiMsg(err) ?? 'Failed to create user.');
    }
  };

  return (
    <PageWrapper>
      <Container maxWidth="md" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <ManageAccountsIcon sx={{ fontSize: 30, color: 'primary.main' }} />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>Account Settings</Typography>
              <Typography variant="body2" color="text.secondary">Logged in as {user?.email}</Typography>
            </Box>
          </Box>

          <Button
            variant={showAdd ? 'outlined' : 'contained'}
            startIcon={showAdd ? undefined : <AddIcon />}
            onClick={() => { setShowAdd((v) => !v); setNuError(''); setNuSuccess(''); }}
          >
            {showAdd ? 'Cancel' : 'Add New User'}
          </Button>
        </Box>

        {/* ── Add New User (collapsible) ────────────────────────────────────── */}
        <Collapse in={showAdd} unmountOnExit>
          <Paper variant="outlined" sx={{ borderRadius: 2, mb: 3 }}>
            <Box sx={{ px: 3, pt: 3, pb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                <PersonAddIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>New User</Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                No public sign-up — users can only be added from here.
              </Typography>
              {nuError && <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }}>{nuError}</Alert>}
              {nuSuccess && <Alert severity="success" sx={{ mb: 2, borderRadius: 1.5 }}>{nuSuccess}</Alert>}
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                <Box sx={{ flex: 1, minWidth: 220 }}>
                  <TextField
                    fullWidth label="Email address" type="email"
                    value={nuEmail} onChange={(e) => setNuEmail(e.target.value)}
                    disabled={createMutation.isPending}
                  />
                </Box>
                <Box sx={{ flex: 1, minWidth: 220 }}>
                  <PwField
                    label="Password" value={nuPassword} onChange={setNuPassword}
                    helperText="Minimum 6 characters" disabled={createMutation.isPending}
                  />
                </Box>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', pb: 3, gap: 1.5 }}>
                <Button variant="outlined" color="inherit" onClick={() => setShowAdd(false)}>Cancel</Button>
                <Button
                  variant="contained"
                  startIcon={createMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <PersonAddIcon />}
                  onClick={handleCreateUser}
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? 'Creating…' : 'Create User'}
                </Button>
              </Box>
            </Box>
          </Paper>
        </Collapse>

        {/* ── All Users ─────────────────────────────────────────────────────── */}
        <Paper variant="outlined" sx={{ borderRadius: 2 }}>
          <Box sx={{ px: 3, pt: 3, pb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
              <PeopleIcon sx={{ color: 'primary.main', fontSize: 20 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>All Users</Typography>
              {!usersLoading && (
                <Chip label={users.length} size="small" sx={{ ml: 0.5, fontWeight: 600 }} />
              )}
            </Box>
            <Divider sx={{ mb: 2 }} />

            {deleteError && <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }}>{deleteError}</Alert>}

            {usersLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress size={28} />
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{
                      '& th': {
                        fontWeight: 700, color: 'text.secondary', fontSize: '0.72rem',
                        textTransform: 'uppercase', letterSpacing: '0.05em',
                        borderBottom: '2px solid', borderColor: 'divider',
                      },
                    }}>
                      <TableCell>User</TableCell>
                      <TableCell>Created</TableCell>
                      <TableCell align="right" sx={{ pr: 1 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((u) => {
                      const isSelf = u.email === user?.email;
                      const isEditing = editingId === u._id;
                      return (
                        <>
                          <TableRow
                            key={u._id}
                            sx={{
                              bgcolor: isEditing ? 'action.hover' : 'inherit',
                              '& td': { borderBottom: isEditing ? 'none' : undefined },
                            }}
                          >
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Box sx={{
                                  width: 34, height: 34, borderRadius: '50%',
                                  bgcolor: isSelf ? 'primary.main' : 'grey.100',
                                  border: '1px solid', borderColor: isSelf ? 'primary.main' : 'divider',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                                }}>
                                  <PersonIcon sx={{ fontSize: 18, color: isSelf ? 'white' : 'text.secondary' }} />
                                </Box>
                                <Box>
                                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{u.email}</Typography>
                                  {isSelf && (
                                    <Chip label="You" size="small" color="primary" sx={{ height: 16, fontSize: '0.65rem', mt: 0.25 }} />
                                  )}
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" color="text.secondary">
                                {DateTime.fromISO(u.createdAt).toLocal().toFormat('dd MMM yyyy')}
                              </Typography>
                              <Typography variant="caption" color="text.disabled">
                                {DateTime.fromISO(u.createdAt).toLocal().toFormat('h:mm a')}
                              </Typography>
                            </TableCell>
                            <TableCell align="right" sx={{ pr: 1 }}>
                              <Tooltip title={isEditing ? 'Close' : 'Edit user'}>
                                <IconButton
                                  size="small"
                                  color={isEditing ? 'primary' : 'default'}
                                  onClick={() => isEditing ? closeEdit() : openEdit(u._id, u.email)}
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title={isSelf ? 'Cannot delete your own account' : 'Delete user'}>
                                <span>
                                  <IconButton
                                    size="small" color="error"
                                    disabled={isSelf || deleteMutation.isPending}
                                    onClick={() => { setDeleteId(u._id); setDeleteError(''); }}
                                  >
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                </span>
                              </Tooltip>
                            </TableCell>
                          </TableRow>

                          {/* Inline edit row */}
                          <TableRow key={`${u._id}-edit`}>
                            <TableCell colSpan={3} sx={{ p: 0, border: 'none' }}>
                              <Collapse in={isEditing} unmountOnExit>
                                <Box sx={{
                                  bgcolor: 'grey.50', px: 3, py: 2.5,
                                  borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider',
                                }}>
                                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 2, color: 'text.secondary' }}>
                                    Edit <strong>{u.email}</strong>
                                  </Typography>
                                  {editError && <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }}>{editError}</Alert>}
                                  {editSuccess && <Alert severity="success" sx={{ mb: 2, borderRadius: 1.5 }}>{editSuccess}</Alert>}

                                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                                    <Box sx={{ flex: 1, minWidth: 200 }}>
                                      <TextField
                                        fullWidth size="small"
                                        label="Email address"
                                        type="email"
                                        value={editEmail}
                                        onChange={(e) => setEditEmail(e.target.value)}
                                        disabled={updateMutation.isPending}
                                      />
                                    </Box>
                                    <Box sx={{ flex: 1, minWidth: 200 }}>
                                      <PwField
                                        size="small"
                                        label="New Password"
                                        value={editPw}
                                        onChange={setEditPw}
                                        helperText="Leave blank to keep current"
                                        disabled={updateMutation.isPending}
                                      />
                                    </Box>
                                    <Box sx={{ flex: 1, minWidth: 200 }}>
                                      <PwField
                                        size="small"
                                        label="Confirm Password"
                                        value={editPwConfirm}
                                        onChange={setEditPwConfirm}
                                        disabled={updateMutation.isPending || !editPw}
                                      />
                                    </Box>
                                  </Box>

                                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
                                    <Button size="small" variant="outlined" color="inherit" onClick={closeEdit}>
                                      Cancel
                                    </Button>
                                    <Button
                                      size="small" variant="contained"
                                      startIcon={updateMutation.isPending ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
                                      onClick={() => handleUpdate(u.email)}
                                      disabled={updateMutation.isPending}
                                    >
                                      {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
                                    </Button>
                                  </Box>
                                </Box>
                              </Collapse>
                            </TableCell>
                          </TableRow>
                        </>
                      );
                    })}

                    {users.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} align="center" sx={{ py: 4, color: 'text.disabled' }}>
                          No users found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </Paper>
      </Container>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete User"
        message={`Permanently delete "${users.find((u) => u._id === deleteId)?.email ?? ''}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </PageWrapper>
  );
};

export default AccountPage;
