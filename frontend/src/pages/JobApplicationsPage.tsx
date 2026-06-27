import { useState, useMemo } from 'react';
import {
  Box, Container, Typography, Button, Menu, MenuItem, ListItemIcon,
  ListItemText, CircularProgress, Alert,
} from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import AddIcon from '@mui/icons-material/Add';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FilterListIcon from '@mui/icons-material/FilterList';
import TableChartIcon from '@mui/icons-material/TableChart';
import ArticleIcon from '@mui/icons-material/Article';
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
  const lastCol = String.fromCharCode(64 + EXPORT_HEADERS.length); // 'E'
  const headerSheetRow = 5; // 1-based: rows 1-3 title, row 4 blank, row 5 = column headers

  const aoa: (string | number)[][] = [
    ['JOB APPLICATIONS TRACKER'],
    [`Exported: ${exportDate}`],
    [`Total applications: ${apps.length}`],
    [],
    [...EXPORT_HEADERS],
    ...buildRows(apps).map((r) => EXPORT_HEADERS.map((h) => r[h])),
  ];

  const ws = XLSX.utils.aoa_to_sheet(aoa);

  // Style the title cell
  const titleCell = ws['A1'];
  if (titleCell) titleCell.s = { font: { bold: true, sz: 14, color: { rgb: '1B3A6B' } } };

  // Style each header cell — navy background, white bold text
  EXPORT_HEADERS.forEach((_, colIdx) => {
    const ref = XLSX.utils.encode_cell({ r: headerSheetRow - 1, c: colIdx }); // 0-based row index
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

  const [formOpen, setFormOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({ search: '', jobCategory: '', startDate: '', endDate: '' });
  const [exportAnchor, setExportAnchor] = useState<null | HTMLElement>(null);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const showSnack = (message: string, severity: 'success' | 'error' = 'success') =>
    setSnack({ open: true, message, severity });

  const hasActiveFilters = !!(filters.search || filters.jobCategory || filters.startDate || filters.endDate);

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
      <Container maxWidth="lg" sx={{ py: 4 }}>

        {/* ── Header ─────────────────────────────────────────────────── */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
          <WorkIcon sx={{ fontSize: 30, color: 'primary.main' }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Job Applications</Typography>
            <Typography variant="body2" color="text.secondary">Track every application in one place</Typography>
          </Box>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3 }}>Failed to load applications.</Alert>}

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {/* ── Analytics first ────────────────────────────────────── */}
            <ApplicationCharts applications={applications} />

            {/* ── Toolbar: Add | Filters + Export ────────────────────── */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1.5 }}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setFormOpen((v) => !v)}
              >
                Add Job Application
              </Button>

              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant={hasActiveFilters ? 'contained' : 'outlined'}
                  startIcon={<FilterListIcon />}
                  onClick={() => setFiltersOpen((v) => !v)}
                >
                  Filters{hasActiveFilters ? ' (active)' : ''}
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<FileDownloadIcon />}
                  onClick={(e) => setExportAnchor(e.currentTarget)}
                  disabled={applications.length === 0}
                >
                  Export
                </Button>
              </Box>
            </Box>

            {/* ── Collapsible form ────────────────────────────────────── */}
            <AddApplicationForm
              open={formOpen}
              onClose={() => setFormOpen(false)}
              onAdded={() => showSnack('Application added!')}
            />

            {/* ── Collapsible filters ─────────────────────────────────── */}
            <ApplicationFilters
              open={filtersOpen}
              onToggle={() => setFiltersOpen((v) => !v)}
              filters={filters}
              onChange={setFilters}
              totalCount={applications.length}
              filteredCount={filtered.length}
            />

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
