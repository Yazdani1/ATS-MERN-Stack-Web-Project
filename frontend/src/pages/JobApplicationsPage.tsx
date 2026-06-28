import { useState, useMemo, useCallback } from 'react';
import {
  Box, Container, Typography, Button, Menu, MenuItem, ListItemIcon,
  ListItemText, CircularProgress, Alert, Grid, Paper,
} from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import TableChartIcon from '@mui/icons-material/TableChart';
import ArticleIcon from '@mui/icons-material/Article';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { DateTime } from 'luxon';
import XLSX from 'xlsx-js-style';
import { useJobApplications } from '@/hooks/useJobApplications';
import { JobApplication, STATUS_CONFIG } from '@/types/jobApplication';
import { FilterState } from '@/components/job-applications/ApplicationFilters';
import AddApplicationForm from '@/components/job-applications/AddApplicationForm';
import ApplicationFilters from '@/components/job-applications/ApplicationFilters';
import ApplicationsByDate from '@/components/job-applications/ApplicationsByDate';
import ApplicationCharts from '@/components/job-applications/ApplicationCharts';
import SnackbarAlert from '@/components/shared/SnackbarAlert';
import PageWrapper from '@/components/layout/PageWrapper';

// ─── Export helpers ────────────────────────────────────────────────────────────
function buildRows(apps: JobApplication[]) {
  return apps.map((app) => ({
    'Company Name': app.companyName,
    'Job Category': app.jobCategory ?? '',
    'Job Application Link': app.jobLink ?? '',
    'Status': STATUS_CONFIG[app.status].label,
    'Application Date': DateTime.fromISO(app.createdAt).toFormat('d MMMM yyyy .hh.mma'),
  }));
}

const EXPORT_HEADERS = ['Company Name', 'Job Category', 'Job Application Link', 'Status', 'Application Date'] as const;

function exportCSV(apps: JobApplication[], filename: string) {
  const rows = buildRows(apps).map((r) =>
    EXPORT_HEADERS.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')
  );
  const csv = [EXPORT_HEADERS.map((h) => `"${h}"`).join(','), ...rows].join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

function exportExcel(apps: JobApplication[]) {
  const exportDate = DateTime.local().toFormat('d MMMM yyyy .hh.mma');
  const lastCol = String.fromCharCode(64 + EXPORT_HEADERS.length);
  const headerSheetRow = 5;

  const aoa: (string | number)[][] = [
    ['JOB APPLICATIONS TRACKER'],
    [`Exported: ${exportDate}`],
    [`Total applications: ${apps.length}`],
    [],
    [...EXPORT_HEADERS],
    ...buildRows(apps).map((r) => EXPORT_HEADERS.map((h) => r[h])),
  ];

  const ws = XLSX.utils.aoa_to_sheet(aoa);

  const titleCell = ws['A1'];
  if (titleCell) titleCell.s = { font: { bold: true, sz: 14, color: { rgb: '1B3A6B' } } };

  EXPORT_HEADERS.forEach((_, colIdx) => {
    const ref = XLSX.utils.encode_cell({ r: headerSheetRow - 1, c: colIdx });
    if (ws[ref]) {
      ws[ref].s = {
        fill: { patternType: 'solid', fgColor: { rgb: '1B3A6B' } },
        font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 },
        alignment: { horizontal: 'center', vertical: 'center' },
      };
    }
  });

  ws['!cols'] = [{ wch: 30 }, { wch: 24 }, { wch: 48 }, { wch: 22 }, { wch: 16 }];
  ws['!autofilter'] = { ref: `A${headerSheetRow}:${lastCol}${headerSheetRow}` };

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Job Applications');
  XLSX.writeFile(wb, `job-applications-${DateTime.local().toFormat('yyyy-MM-dd')}.xlsx`);
}

// ─── Page ─────────────────────────────────────────────────────────────────────
const JobApplicationsPage = () => {
  const { data: applications = [], isLoading, error } = useJobApplications();

  const [savingCount, setSavingCount] = useState(0);
  const [filters, setFilters] = useState<FilterState>({ search: '', jobCategory: '', startDate: '', endDate: '' });
  const [exportAnchor, setExportAnchor] = useState<null | HTMLElement>(null);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const isSaving = savingCount > 0;

  const onSavingChange = useCallback((saving: boolean) => {
    setSavingCount((c) => saving ? c + 1 : Math.max(0, c - 1));
  }, []);

  const showSnack = (message: string, severity: 'success' | 'error' = 'success') =>
    setSnack({ open: true, message, severity });

  const filtered = useMemo(() => {
    let result = applications;
    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      result = result.filter((a) => a.companyName.toLowerCase().includes(q));
    }
    if (filters.jobCategory) {
      result = result.filter((a) => a.jobCategory === filters.jobCategory);
    }
    if (filters.startDate) {
      const start = DateTime.fromISO(filters.startDate).startOf('day');
      result = result.filter((a) => DateTime.fromISO(a.appliedAt).toLocal() >= start);
    }
    if (filters.endDate) {
      const end = DateTime.fromISO(filters.endDate).endOf('day');
      result = result.filter((a) => DateTime.fromISO(a.appliedAt).toLocal() <= end);
    }
    return result;
  }, [applications, filters]);

  const filename = `job-applications-${DateTime.local().toFormat('yyyy-MM-dd')}`;

  return (
    <PageWrapper>
      {/* Saving status bar — sticky, full content-column width */}
      <Box sx={{
        position: 'sticky', top: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5,
        py: 1.25,
        bgcolor: isSaving ? '#7c3aed' : '#059669',
        transition: 'background-color 0.4s',
      }}>
        {isSaving ? (
          <>
            <CircularProgress size={16} sx={{ color: '#fff' }} />
            <Typography sx={{ color: '#fff', fontWeight: 600, fontSize: '0.92rem', letterSpacing: 0.2 }}>Saving changes…</Typography>
          </>
        ) : (
          <>
            <CheckCircleIcon sx={{ fontSize: 18, color: '#fff' }} />
            <Typography sx={{ color: '#fff', fontWeight: 600, fontSize: '0.92rem', letterSpacing: 0.2 }}>All changes saved</Typography>
          </>
        )}
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>

        {/* ── Header ─────────────────────────────────────────────────── */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <WorkIcon sx={{ fontSize: 30, color: 'primary.main' }} />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>Job Applications</Typography>
              <Typography variant="body2" color="text.secondary">Track every application in one place</Typography>
            </Box>
          </Box>
          <Button
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            onClick={(e) => setExportAnchor(e.currentTarget)}
            disabled={applications.length === 0}
          >
            Export
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3 }}>Failed to load applications.</Alert>}

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {/* ── Analytics ──────────────────────────────────────────── */}
            <ApplicationCharts applications={applications} />

            {/* ── Two-column: Add form | Filters ─────────────────────── */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid size={{ xs: 12, md: 5 }}>
                <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, height: '100%' }}>
                  <AddApplicationForm
                    onSavingChange={onSavingChange}
                    onAdded={() => showSnack('Application added!')}
                  />
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, md: 7 }}>
                <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, height: '100%' }}>
                  <ApplicationFilters
                    filters={filters}
                    onChange={setFilters}
                    totalCount={applications.length}
                    filteredCount={filtered.length}
                  />
                </Paper>
              </Grid>
            </Grid>

            {/* ── Application list ────────────────────────────────────── */}
            <ApplicationsByDate
              applications={filtered}
              onDeleteError={() => showSnack('Failed to delete application.', 'error')}
            />
          </>
        )}
      </Container>

      {/* Export menu */}
      <Menu anchorEl={exportAnchor} open={!!exportAnchor} onClose={() => setExportAnchor(null)}>
        <MenuItem onClick={() => { setExportAnchor(null); exportExcel(filtered); showSnack('Excel file downloaded.'); }}>
          <ListItemIcon><TableChartIcon fontSize="small" /></ListItemIcon>
          <ListItemText primary="Export as Excel (.xlsx)" secondary="Opens in Excel or Google Sheets with full formatting" />
        </MenuItem>
        <MenuItem onClick={() => { setExportAnchor(null); exportCSV(filtered, `${filename}.csv`); showSnack('CSV downloaded.'); }}>
          <ListItemIcon><ArticleIcon fontSize="small" /></ListItemIcon>
          <ListItemText primary="Export as CSV" secondary="Plain data — use File → Import in Google Sheets" />
        </MenuItem>
      </Menu>

      <SnackbarAlert
        open={snack.open}
        message={snack.message}
        severity={snack.severity}
        onClose={() => setSnack((s) => ({ ...s, open: false }))}
      />
    </PageWrapper>
  );
};

export default JobApplicationsPage;
