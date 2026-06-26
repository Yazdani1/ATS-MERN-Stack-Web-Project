import { FC, useState } from 'react';
import {
  Box, Typography, Chip, Divider, MenuItem, Select, IconButton,
  Paper, Menu, ListItemIcon, ListItemText, Tooltip, Collapse,
  TextField, Grid, Button, CircularProgress,
} from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import BusinessIcon from '@mui/icons-material/Business';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SaveIcon from '@mui/icons-material/Save';
import { DateTime } from 'luxon';
import {
  JobApplication, JobApplicationStatus,
  STATUS_CONFIG, STATUS_OPTIONS, JOB_CATEGORIES, getCategoryColor,
} from '@/types/jobApplication';
import { useUpdateJobApplication, useDeleteJobApplication } from '@/hooks/useJobApplications';
import ConfirmDialog from '@/components/shared/ConfirmDialog';

interface ApplicationsByDateProps {
  applications: JobApplication[];
  onDeleteError: () => void;
}

interface RowMenuState {
  anchor: HTMLElement | null;
  id: string | null;
}

interface EditData {
  companyName: string;
  jobCategory: string;
  jobLink: string;
}

const ApplicationsByDate: FC<ApplicationsByDateProps> = ({ applications, onDeleteError }) => {
  const updateMutation = useUpdateJobApplication();
  const deleteMutation = useDeleteJobApplication();

  const [rowMenu, setRowMenu] = useState<RowMenuState>({ anchor: null, id: null });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<EditData>({ companyName: '', jobCategory: '', jobLink: '' });
  const [editError, setEditError] = useState('');

  const openMenu = (e: React.MouseEvent<HTMLButtonElement>, id: string) =>
    setRowMenu({ anchor: e.currentTarget, id });
  const closeMenu = () => setRowMenu({ anchor: null, id: null });

  const handleEditOpen = () => {
    const app = applications.find((a) => a._id === rowMenu.id);
    if (!app) return;
    setEditData({ companyName: app.companyName, jobCategory: app.jobCategory ?? '', jobLink: app.jobLink ?? '' });
    setEditError('');
    setEditingId(app._id);
    closeMenu();
  };

  const handleEditSave = async () => {
    if (!editData.companyName.trim()) { setEditError('companyName'); return; }
    if (!editData.jobCategory) { setEditError('jobCategory'); return; }
    if (!editData.jobLink.trim()) { setEditError('jobLink'); return; }
    setEditError('');
    try {
      await updateMutation.mutateAsync({
        id: editingId!,
        dto: {
          companyName: editData.companyName.trim(),
          jobCategory: editData.jobCategory,
          jobLink: editData.jobLink.trim(),
        },
      });
      setEditingId(null);
    } catch {
      setEditError('saveFailed');
    }
  };

  const handleEditCancel = () => { setEditingId(null); setEditError(''); };

  const confirmDelete = () => {
    if (rowMenu.id) { setDeleteId(rowMenu.id); closeMenu(); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
    } catch {
      onDeleteError();
    } finally {
      setDeleteId(null);
    }
  };

  const handleStatusChange = (id: string, status: JobApplicationStatus) =>
    updateMutation.mutate({ id, dto: { status } });

  // Group by local date, newest first
  const grouped = applications.reduce<Record<string, JobApplication[]>>((acc, app) => {
    const key = DateTime.fromISO(app.appliedAt).toLocal().toFormat('yyyy-MM-dd');
    (acc[key] ??= []).push(app);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  if (applications.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 5, textAlign: 'center', borderRadius: 2 }}>
        <Typography color="text.secondary">No job applications found. Add your first one above.</Typography>
      </Paper>
    );
  }

  return (
    <>
      {sortedDates.map((dateKey) => {
        const apps = grouped[dateKey];
        const dateLabel = DateTime.fromISO(dateKey).toFormat('d MMMM yyyy');

        return (
          <Box key={dateKey} sx={{ mb: 3 }}>
            {/* Date group header */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
              <CalendarMonthIcon sx={{ color: 'primary.main', fontSize: 20 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{dateLabel}</Typography>
              <Chip
                label={`${apps.length} application${apps.length !== 1 ? 's' : ''}`}
                size="small"
                sx={{ bgcolor: 'primary.50', color: 'primary.main', fontWeight: 600 }}
              />
            </Box>

            <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
              {apps.map((app, idx) => {
                const isEditing = editingId === app._id;
                return (
                  <Box key={app._id}>
                    {/* ── Main row ── */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2.5, py: 2 }}>
                      <BusinessIcon sx={{ color: 'text.disabled', flexShrink: 0 }} />

                      {/* Company + date/time */}
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 600 }} noWrap>{app.companyName}</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                          <AccessTimeIcon sx={{ fontSize: 12, color: 'text.disabled' }} />
                          <Typography variant="caption" color="text.secondary" noWrap>
                            {DateTime.fromISO(app.createdAt).toLocal().toFormat('dd MMM yyyy · h:mm a')}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Job Category chip */}
                      <Box sx={{ width: 175, flexShrink: 0 }}>
                        {app.jobCategory ? (
                          <Chip
                            label={app.jobCategory}
                            size="small"
                            sx={{ bgcolor: getCategoryColor(app.jobCategory).bg, color: getCategoryColor(app.jobCategory).color, fontWeight: 600, fontSize: '0.7rem', height: 22, maxWidth: '100%' }}
                          />
                        ) : (
                          <Typography variant="caption" color="text.disabled">—</Typography>
                        )}
                      </Box>

                      {/* View Position */}
                      <Box sx={{ width: 130, flexShrink: 0 }}>
                        {app.jobLink ? (
                          <Tooltip title={app.jobLink} placement="top" arrow>
                            <a
                              href={app.jobLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: '#1976d2', textDecoration: 'none' }}
                              onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.textDecoration = 'underline'; }}
                              onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.textDecoration = 'none'; }}
                            >
                              <OpenInNewIcon style={{ fontSize: 13, flexShrink: 0 }} />
                              View Position
                            </a>
                          </Tooltip>
                        ) : (
                          <Typography variant="caption" color="text.disabled">—</Typography>
                        )}
                      </Box>

                      {/* Status */}
                      <Select
                        size="small"
                        value={app.status}
                        onChange={(e) => handleStatusChange(app._id, e.target.value as JobApplicationStatus)}
                        disabled={updateMutation.isPending}
                        sx={{
                          minWidth: 164, flexShrink: 0,
                          color: STATUS_CONFIG[app.status].color,
                          fontWeight: 600, fontSize: '0.8rem',
                          bgcolor: STATUS_CONFIG[app.status].bg,
                          '& .MuiOutlinedInput-notchedOutline': { borderColor: STATUS_CONFIG[app.status].color + '60' },
                        }}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                        ))}
                      </Select>

                      {/* Actions menu */}
                      <IconButton
                        size="small"
                        onClick={(e) => openMenu(e, app._id)}
                        aria-label="application actions"
                        sx={{ color: isEditing ? 'primary.main' : 'inherit' }}
                      >
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    </Box>

                    {/* ── Inline edit form ── */}
                    <Collapse in={isEditing} unmountOnExit>
                      <Box sx={{ bgcolor: 'grey.50', borderTop: '1px solid', borderColor: 'divider', px: 2.5, py: 2.5 }}>
                        <Grid container spacing={2}>
                          <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                              fullWidth
                              size="small"
                              label="Company Name *"
                              value={editData.companyName}
                              onChange={(e) => setEditData((d) => ({ ...d, companyName: e.target.value }))}
                              error={editError === 'companyName'}
                              helperText={editError === 'companyName' ? 'Company name is required.' : ''}
                              autoFocus
                            />
                          </Grid>
                          <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                              fullWidth
                              size="small"
                              label="Job Application Link *"
                              placeholder="https://..."
                              value={editData.jobLink}
                              onChange={(e) => setEditData((d) => ({ ...d, jobLink: e.target.value }))}
                              error={editError === 'jobLink'}
                              helperText={editError === 'jobLink' ? 'Job application link is required.' : ''}
                            />
                          </Grid>
                          <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                              select
                              fullWidth
                              size="small"
                              label="Job Category *"
                              value={editData.jobCategory}
                              onChange={(e) => setEditData((d) => ({ ...d, jobCategory: e.target.value }))}
                              error={editError === 'jobCategory'}
                              helperText={editError === 'jobCategory' ? 'Job category is required.' : ''}
                            >
                              <MenuItem value=""><em>— Select category —</em></MenuItem>
                              {JOB_CATEGORIES.map((c) => (
                                <MenuItem key={c} value={c}>{c}</MenuItem>
                              ))}
                            </TextField>
                          </Grid>
                        </Grid>
                        {editError === 'saveFailed' && (
                          <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1 }}>
                            Failed to save. Please try again.
                          </Typography>
                        )}
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 2 }}>
                          <Button size="small" color="inherit" variant="outlined" onClick={handleEditCancel}>
                            Cancel
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={updateMutation.isPending ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
                            onClick={handleEditSave}
                            disabled={updateMutation.isPending}
                          >
                            {updateMutation.isPending ? 'Saving…' : 'Save'}
                          </Button>
                        </Box>
                      </Box>
                    </Collapse>

                    {idx < apps.length - 1 && <Divider />}
                  </Box>
                );
              })}
            </Paper>
          </Box>
        );
      })}

      {/* Context menu */}
      <Menu anchorEl={rowMenu.anchor} open={!!rowMenu.anchor} onClose={closeMenu}>
        <MenuItem onClick={handleEditOpen}>
          <ListItemIcon><EditIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={confirmDelete} sx={{ color: 'error.main' }}>
          <ListItemIcon><DeleteIcon fontSize="small" color="error" /></ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Application"
        message="Permanently delete this job application?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </>
  );
};

export default ApplicationsByDate;
