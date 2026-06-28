import { FC } from 'react';
import {
  Box, TextField, Button, Grid, Typography,
  InputAdornment, MenuItem,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { JOB_CATEGORIES } from '@/types/jobApplication';

export interface FilterState {
  search: string;
  jobCategory: string;
  startDate: string;
  endDate: string;
}

interface ApplicationFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  totalCount: number;
  filteredCount: number;
}

const EMPTY: FilterState = { search: '', jobCategory: '', startDate: '', endDate: '' };

const ApplicationFilters: FC<ApplicationFiltersProps> = ({
  filters, onChange, totalCount, filteredCount,
}) => {
  const hasActive = !!(filters.search || filters.jobCategory || filters.startDate || filters.endDate);

  const set = (key: keyof FilterState, value: string) =>
    onChange({ ...filters, [key]: value });

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.08em' }}>
        Filter Applications
      </Typography>

      <Grid container spacing={1.5}>
        <Grid size={{ xs: 12 }}>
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
        <Grid size={{ xs: 12 }}>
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
        <Grid size={{ xs: 12, sm: 6 }}>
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
        <Grid size={{ xs: 12, sm: 6 }}>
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
      </Grid>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
        {hasActive ? (
          <Typography variant="caption" color="text.secondary">
            Showing {filteredCount} of {totalCount} application{totalCount !== 1 ? 's' : ''}
          </Typography>
        ) : (
          <Typography variant="caption" color="text.disabled">
            Showing all {totalCount} application{totalCount !== 1 ? 's' : ''}
          </Typography>
        )}
        <Button size="small" onClick={() => onChange(EMPTY)} disabled={!hasActive} color="inherit" sx={{ fontSize: '0.72rem' }}>
          Clear
        </Button>
      </Box>
    </Box>
  );
};

export default ApplicationFilters;
