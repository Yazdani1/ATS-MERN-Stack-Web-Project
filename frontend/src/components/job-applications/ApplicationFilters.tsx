import { FC } from 'react';
import {
  Box, TextField, Button, Collapse, Paper, Grid, Typography,
  InputAdornment, Chip, MenuItem,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { JOB_CATEGORIES } from '@/types/jobApplication';

export interface FilterState {
  search: string;
  jobCategory: string;
  startDate: string;
  endDate: string;
}

interface ApplicationFiltersProps {
  open: boolean;
  onToggle: () => void;
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  totalCount: number;
  filteredCount: number;
}

const EMPTY: FilterState = { search: '', jobCategory: '', startDate: '', endDate: '' };

const ApplicationFilters: FC<ApplicationFiltersProps> = ({
  open, onToggle, filters, onChange, totalCount, filteredCount,
}) => {
  const hasActive = !!(filters.search || filters.jobCategory || filters.startDate || filters.endDate);

  const set = (key: keyof FilterState, value: string) =>
    onChange({ ...filters, [key]: value });

  const clear = () => {
    onChange(EMPTY);
    if (open) onToggle();
  };

  return (
    <Box sx={{ mb: 2 }}>
      {hasActive && !open && (
        <Box sx={{ mb: 1.5 }}>
          <Chip
            label={`${filteredCount} of ${totalCount} applications`}
            size="small"
            onDelete={clear}
            deleteIcon={<ClearIcon />}
            sx={{ fontWeight: 500 }}
          />
        </Box>
      )}

      <Collapse in={open} unmountOnExit>
        <Paper variant="outlined" sx={{ p: 2.5, mb: 1.5, borderRadius: 2 }}>
          <Grid container spacing={2}>
            {/* Row 1: search + category */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by company name…"
                value={filters.search}
                onChange={(e) => set('search', e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" sx={{ color: 'text.disabled' }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Job Category"
                value={filters.jobCategory}
                onChange={(e) => set('jobCategory', e.target.value)}
              >
                <MenuItem value="">All categories</MenuItem>
                {JOB_CATEGORIES.map((c) => (
                  <MenuItem key={c} value={c}>{c}</MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Row 2: date range + clear */}
            <Grid size={{ xs: 12, sm: 5 }}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="From"
                value={filters.startDate}
                onChange={(e) => set('startDate', e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 5 }}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="To"
                value={filters.endDate}
                onChange={(e) => set('endDate', e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }} sx={{ display: 'flex', alignItems: 'center' }}>
              <Button fullWidth size="small" onClick={clear} disabled={!hasActive} color="inherit">
                Clear all
              </Button>
            </Grid>
          </Grid>

          {hasActive && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
              Showing {filteredCount} of {totalCount} application{totalCount !== 1 ? 's' : ''}
            </Typography>
          )}
        </Paper>
      </Collapse>
    </Box>
  );
};

export default ApplicationFilters;
