import { useState } from 'react';
import {
  Box, Typography, TextField, Button, CircularProgress, Paper, Chip,
  LinearProgress, Grid, Divider, Alert, List, ListItem, ListItemIcon, ListItemText,
} from '@mui/material';
import AssessmentIcon from '@mui/icons-material/Assessment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import PageWrapper from '@/components/layout/PageWrapper';
import { checkAtsScore } from '@/api/resumeApi';
import { AtsAnalysis } from '@/types/resume';

function scoreColor(score: number): string {
  if (score >= 75) return '#22c55e';
  if (score >= 50) return '#f59e0b';
  return '#ef4444';
}

function scoreLabel(score: number): string {
  if (score >= 80) return 'Excellent';
  if (score >= 65) return 'Good';
  if (score >= 50) return 'Fair';
  return 'Needs Work';
}

interface ScoreCircleProps {
  score: number;
  label: string;
  subtitle?: string;
  size?: number;
}

const ScoreCircle = ({ score, label, subtitle, size = 130 }: ScoreCircleProps) => {
  const color = scoreColor(score);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress
          variant="determinate"
          value={100}
          size={size}
          thickness={5}
          sx={{ color: 'grey.200', position: 'absolute' }}
        />
        <CircularProgress
          variant="determinate"
          value={score}
          size={size}
          thickness={5}
          sx={{ color }}
        />
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <Typography sx={{ fontWeight: 800, fontSize: size > 110 ? '1.75rem' : '1.35rem', color }}>
            {score}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1 }}>/ 100</Typography>
        </Box>
      </Box>
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>{label}</Typography>
        {subtitle && <Typography variant="caption" sx={{ color: 'text.secondary' }}>{subtitle}</Typography>}
      </Box>
    </Box>
  );
};

interface SectionBarProps {
  label: string;
  score: number;
}

const SectionBar = ({ label, score }: SectionBarProps) => (
  <Box sx={{ mb: 1.5 }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
      <Typography variant="body2" sx={{ fontWeight: 500 }}>{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 700, color: scoreColor(score) }}>{score}%</Typography>
    </Box>
    <LinearProgress
      variant="determinate"
      value={score}
      sx={{
        height: 8,
        borderRadius: 4,
        bgcolor: 'grey.200',
        '& .MuiLinearProgress-bar': { bgcolor: scoreColor(score), borderRadius: 4 },
      }}
    />
  </Box>
);

const AtsScorePage = () => {
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState<AtsAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) return;
    setLoading(true);
    setError('');
    setAnalysis(null);
    try {
      const result = await checkAtsScore(jobDescription);
      setAnalysis(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Analysis failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper>
      <Box sx={{ maxWidth: 1100, mx: 'auto', p: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
          <AssessmentIcon sx={{ fontSize: 32, color: 'primary.main' }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>ATS Score Checker</Typography>
            <Typography variant="body2" color="text.secondary">
              Paste a job description to analyse how well your CV matches the role
            </Typography>
          </Box>
        </Box>

        {/* Input */}
        <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>
            Job Description
          </Typography>
          <TextField
            multiline
            fullWidth
            minRows={8}
            maxRows={16}
            placeholder="Paste the full job description here — include requirements, responsibilities, and any listed skills or qualifications..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            sx={{ mb: 2 }}
          />
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <AssessmentIcon />}
              onClick={handleAnalyze}
              disabled={loading || !jobDescription.trim()}
              sx={{ minWidth: 160 }}
            >
              {loading ? 'Analysing…' : 'Analyse CV'}
            </Button>
          </Box>
        </Paper>

        {/* Results */}
        {analysis && (
          <Box>
            {/* Score circles */}
            <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 3 }}>Overall Results</Typography>
              <Grid container spacing={2} sx={{ alignItems: 'flex-start' }}>
                <Grid size={{ xs: 12, sm: 4 }} sx={{ display: 'flex', justifyContent: 'center' }}>
                  <ScoreCircle
                    score={analysis.overallScore}
                    label="ATS Match Score"
                    subtitle={scoreLabel(analysis.overallScore)}
                    size={150}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }} sx={{ display: 'flex', justifyContent: 'center' }}>
                  <ScoreCircle
                    score={analysis.shortlistProbability}
                    label="Shortlist Probability"
                    subtitle="Chance of passing ATS"
                    size={150}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }} sx={{ display: 'flex', justifyContent: 'center' }}>
                  <ScoreCircle
                    score={analysis.jobTitleMatch.score}
                    label="Job Title Match"
                    subtitle={`${analysis.jobTitleMatch.cvTitle} → ${analysis.jobTitleMatch.jobTitle}`}
                    size={150}
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 2.5 }} />

              <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic', lineHeight: 1.7 }}>
                {analysis.summary}
              </Typography>

              {analysis.jobTitleMatch.note && (
                <Alert severity="info" sx={{ mt: 2 }} icon={false}>
                  <Typography variant="body2"><strong>Job Title:</strong> {analysis.jobTitleMatch.note}</Typography>
                </Alert>
              )}
            </Paper>

            {/* Section scores */}
            <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>Section Breakdown</Typography>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <SectionBar label="Technical Skills" score={analysis.sectionScores.technicalSkills} />
                  <SectionBar label="Work Experience" score={analysis.sectionScores.workExperience} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <SectionBar label="Education" score={analysis.sectionScores.education} />
                  <SectionBar label="Personal Projects" score={analysis.sectionScores.projects} />
                </Grid>
              </Grid>
            </Paper>

            {/* Keywords */}
            <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2.5 }}>Keyword Analysis</Typography>
              <Grid container spacing={3}>
                {/* Matched */}
                <Grid size={{ xs: 12, md: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <CheckCircleIcon sx={{ color: '#22c55e', fontSize: 20 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#22c55e' }}>
                      Matched ({analysis.matchedKeywords.length})
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                    {analysis.matchedKeywords.map((kw) => (
                      <Chip
                        key={kw}
                        label={kw}
                        size="small"
                        sx={{ bgcolor: '#dcfce7', color: '#166534', fontWeight: 500, fontSize: '0.75rem' }}
                      />
                    ))}
                  </Box>
                </Grid>

                {/* Missing */}
                <Grid size={{ xs: 12, md: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <WarningIcon sx={{ color: '#f59e0b', fontSize: 20 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#f59e0b' }}>
                      Missing ({analysis.missingKeywords.length})
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                    {analysis.missingKeywords.map((kw) => (
                      <Chip
                        key={kw}
                        label={kw}
                        size="small"
                        sx={{ bgcolor: '#fef3c7', color: '#92400e', fontWeight: 500, fontSize: '0.75rem' }}
                      />
                    ))}
                    {analysis.missingKeywords.length === 0 && (
                      <Typography variant="body2" color="text.secondary">No missing keywords — great match!</Typography>
                    )}
                  </Box>
                </Grid>

                {/* Extra / irrelevant */}
                <Grid size={{ xs: 12, md: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <ErrorIcon sx={{ color: '#ef4444', fontSize: 20 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#ef4444' }}>
                      Not Relevant ({analysis.extraKeywords.length})
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                    In your CV but unrelated to this role — consider removing for this application
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                    {analysis.extraKeywords.map((kw) => (
                      <Chip
                        key={kw}
                        label={kw}
                        size="small"
                        sx={{ bgcolor: '#fee2e2', color: '#991b1b', fontWeight: 500, fontSize: '0.75rem' }}
                      />
                    ))}
                    {analysis.extraKeywords.length === 0 && (
                      <Typography variant="body2" color="text.secondary">No irrelevant keywords found.</Typography>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </Paper>

            {/* Recommendations */}
            <Paper variant="outlined" sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <LightbulbIcon sx={{ color: '#f59e0b', fontSize: 22 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Recommendations to Improve Your Score
                </Typography>
              </Box>
              <List disablePadding>
                {analysis.recommendations.map((rec, i) => (
                  <ListItem key={i} disableGutters sx={{ alignItems: 'flex-start', pb: 1 }}>
                    <ListItemIcon sx={{ minWidth: 28, mt: 0.3 }}>
                      <Box
                        sx={{
                          width: 20, height: 20, borderRadius: '50%',
                          bgcolor: 'primary.main', color: '#fff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.7rem', fontWeight: 700, flexShrink: 0,
                        }}
                      >
                        {i + 1}
                      </Box>
                    </ListItemIcon>
                    <ListItemText
                      primary={rec}
                      slotProps={{ primary: { style: { fontSize: '0.9rem', lineHeight: 1.6 } } }}
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Box>
        )}
      </Box>
    </PageWrapper>
  );
};

export default AtsScorePage;
