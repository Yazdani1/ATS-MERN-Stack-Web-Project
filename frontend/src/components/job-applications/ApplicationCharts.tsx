import { FC, useState } from 'react';
import {
  Box, Typography, Paper, Tabs, Tab,
} from '@mui/material';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { DateTime } from 'luxon';
import { JobApplication, STATUS_CONFIG } from '@/types/jobApplication';

interface ApplicationChartsProps {
  applications: JobApplication[];
}

const CHART_HEIGHT = 280;

const ApplicationCharts: FC<ApplicationChartsProps> = ({ applications }) => {
  const [tab, setTab] = useState(0);

  if (applications.length === 0) return null;

  // Daily counts (chronological)
  const dailyMap = applications.reduce<Record<string, number>>((acc, app) => {
    const key = DateTime.fromISO(app.appliedAt).toLocal().toFormat('yyyy-MM-dd');
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  const sortedDays = Object.keys(dailyMap).sort();

  const barData = sortedDays.map((d) => ({
    date: DateTime.fromISO(d).toFormat('dd MMM yyyy'),
    count: dailyMap[d],
  }));

  // Cumulative line data
  const lineData = sortedDays.map((d, i) => ({
    date: DateTime.fromISO(d).toFormat('dd MMM yyyy'),
    total: sortedDays.slice(0, i + 1).reduce((sum, k) => sum + dailyMap[k], 0),
  }));

  // Status pie data
  const statusMap = applications.reduce<Record<string, number>>((acc, app) => {
    acc[app.status] = (acc[app.status] ?? 0) + 1;
    return acc;
  }, {});

  const pieData = Object.entries(statusMap).map(([status, count]) => ({
    name: STATUS_CONFIG[status as keyof typeof STATUS_CONFIG].label,
    value: count,
    color: STATUS_CONFIG[status as keyof typeof STATUS_CONFIG].color,
  }));

  return (
    <Paper variant="outlined" sx={{ p: 3, mb: 3, borderRadius: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Application Analytics</Typography>
        <Typography variant="caption" color="text.secondary">
          {applications.length} total application{applications.length !== 1 ? 's' : ''}
        </Typography>
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Tab label="Daily (Bar)" />
        <Tab label="Cumulative (Line)" />
        <Tab label="By Status (Pie)" />
      </Tabs>

      {tab === 0 && (
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <BarChart data={barData} margin={{ top: 4, right: 16, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => [v, 'Applications']} />
            <Bar dataKey="count" name="Applications" fill="#a855f7" radius={[4, 4, 0, 0]} maxBarSize={56} />
          </BarChart>
        </ResponsiveContainer>
      )}

      {tab === 1 && (
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <LineChart data={lineData} margin={{ top: 4, right: 16, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => [v, 'Total']} />
            <Line
              type="monotone"
              dataKey="total"
              name="Total Applied"
              stroke="#8b5cf6"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#8b5cf6' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      {tab === 2 && (
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, percent }) => `${name}: ${Math.round((percent ?? 0) * 100)}%`}
              labelLine={true}
            >
              {pieData.map((entry, i) => (
                <Cell key={`cell-${i}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(v, name) => [v, name]} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Paper>
  );
};

export default ApplicationCharts;
