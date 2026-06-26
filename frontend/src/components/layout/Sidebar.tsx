import { FC, useState } from 'react';
import {
  Drawer, Box, List, ListItemButton, ListItemIcon, ListItemText,
  IconButton, Typography, Divider, Collapse, Tooltip,
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import HomeIcon from '@mui/icons-material/Home';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PersonIcon from '@mui/icons-material/Person';
import ArticleIcon from '@mui/icons-material/Article';
import WorkIcon from '@mui/icons-material/Work';
import CodeIcon from '@mui/icons-material/Code';
import FolderSpecialIcon from '@mui/icons-material/FolderSpecial';
import CardMembershipIcon from '@mui/icons-material/CardMembership';
import TranslateIcon from '@mui/icons-material/Translate';
import SchoolIcon from '@mui/icons-material/School';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AssessmentIcon from '@mui/icons-material/Assessment';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import { useNavigate, useMatch, useLocation } from 'react-router-dom';
import { SvgIconComponent } from '@mui/icons-material';

const DRAWER_WIDTH = 240;
const COLLAPSED_WIDTH = 64;

interface SectionItem {
  key: string;
  label: string;
  Icon: SvgIconComponent;
}

const SECTIONS: SectionItem[] = [
  { key: 'personalInfo',    label: 'Personal Info',     Icon: PersonIcon },
  { key: 'profile',         label: 'Profile',           Icon: ArticleIcon },
  { key: 'workExperience',  label: 'Work Experience',   Icon: WorkIcon },
  { key: 'technicalSkills', label: 'Technical Skills',  Icon: CodeIcon },
  { key: 'personalProjects',label: 'Projects',          Icon: FolderSpecialIcon },
  { key: 'workCertificates',label: 'Certificates',      Icon: CardMembershipIcon },
  { key: 'languages',       label: 'Languages',         Icon: TranslateIcon },
  { key: 'education',       label: 'Education',         Icon: SchoolIcon },
];

interface SidebarProps {
  open: boolean;
  onToggle: () => void;
}

const Sidebar: FC<SidebarProps> = ({ open, onToggle }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const editorMatch = useMatch('/resume/:id');
  const previewMatch = useMatch('/preview/:id');
  const [sectionsExpanded, setSectionsExpanded] = useState(true);

  const isEditorPage = !!editorMatch;
  const isPreviewPage = !!previewMatch;
  const isAtsPage = pathname === '/ats-check';
  const isJobAppsPage = pathname === '/job-applications';
  const isHomePage = !isEditorPage && !isPreviewPage && !isAtsPage && !isJobAppsPage;
  const resumeId = editorMatch?.params.id ?? previewMatch?.params.id;

  const scrollToSection = (key: string) =>
    document.getElementById(`section-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: open ? DRAWER_WIDTH : COLLAPSED_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: open ? DRAWER_WIDTH : COLLAPSED_WIDTH,
          overflowX: 'hidden',
          transition: 'width 0.2s ease',
          bgcolor: '#0f172a',
          color: '#f1f5f9',
          borderRight: 'none',
          boxSizing: 'border-box',
        },
      }}
    >
      {/* Logo + toggle */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: open ? 'space-between' : 'center',
          px: 1.5,
          minHeight: 64,
        }}
      >
        {open && (
          <Box
            sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', flex: 1, overflow: 'hidden' }}
            onClick={() => navigate('/')}
          >
            <DescriptionIcon sx={{ color: '#60a5fa', flexShrink: 0 }} />
            <Typography variant="body2" sx={{ fontWeight: 700, color: '#f1f5f9', lineHeight: 1.3, whiteSpace: 'nowrap' }}>
              ATS Resume<br />Builder
            </Typography>
          </Box>
        )}
        <Tooltip title={open ? 'Collapse sidebar' : 'Expand sidebar'} placement="right">
          <IconButton onClick={onToggle} size="small" sx={{ color: '#94a3b8', flexShrink: 0 }}>
            {open ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          </IconButton>
        </Tooltip>
      </Box>

      <Divider sx={{ borderColor: '#1e293b' }} />

      <List sx={{ pt: 1, px: 0.5 }}>
        {/* Home */}
        <Tooltip title={open ? '' : 'Home'} placement="right">
          <ListItemButton
            onClick={() => navigate('/')}
            selected={isHomePage}
            sx={{
              borderRadius: 1.5,
              mb: 0.5,
              justifyContent: open ? 'initial' : 'center',
              '&.Mui-selected': { bgcolor: '#1e40af', '&:hover': { bgcolor: '#1d4ed8' } },
              '&:hover': { bgcolor: '#1e293b' },
            }}
          >
            <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 0, color: '#93c5fd', justifyContent: 'center' }}>
              <HomeIcon />
            </ListItemIcon>
            {open && <ListItemText primary="Home" slotProps={{ primary: { style: { color: '#f1f5f9' } } }} />}
          </ListItemButton>
        </Tooltip>

        {/* ATS Score Check */}
        <Tooltip title={open ? '' : 'ATS Score Check'} placement="right">
          <ListItemButton
            onClick={() => navigate('/ats-check')}
            selected={isAtsPage}
            sx={{
              borderRadius: 1.5,
              mb: 0.5,
              justifyContent: open ? 'initial' : 'center',
              '&.Mui-selected': { bgcolor: '#1e40af', '&:hover': { bgcolor: '#1d4ed8' } },
              '&:hover': { bgcolor: '#1e293b' },
            }}
          >
            <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 0, color: '#93c5fd', justifyContent: 'center' }}>
              <AssessmentIcon />
            </ListItemIcon>
            {open && <ListItemText primary="ATS Score Check" slotProps={{ primary: { style: { color: '#f1f5f9' } } }} />}
          </ListItemButton>
        </Tooltip>

        {/* Job Applications */}
        <Tooltip title={open ? '' : 'Job Applications'} placement="right">
          <ListItemButton
            onClick={() => navigate('/job-applications')}
            selected={isJobAppsPage}
            sx={{
              borderRadius: 1.5,
              mb: 0.5,
              justifyContent: open ? 'initial' : 'center',
              '&.Mui-selected': { bgcolor: '#1e40af', '&:hover': { bgcolor: '#1d4ed8' } },
              '&:hover': { bgcolor: '#1e293b' },
            }}
          >
            <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 0, color: '#93c5fd', justifyContent: 'center' }}>
              <BusinessCenterIcon />
            </ListItemIcon>
            {open && <ListItemText primary="Job Applications" slotProps={{ primary: { style: { color: '#f1f5f9' } } }} />}
          </ListItemButton>
        </Tooltip>

        {/* Editor page: collapsible sections */}
        {isEditorPage && (
          <>
            <Divider sx={{ borderColor: '#1e293b', my: 1 }} />

            {open ? (
              <>
                <ListItemButton
                  onClick={() => setSectionsExpanded((v) => !v)}
                  sx={{ borderRadius: 1.5, mb: 0.5, '&:hover': { bgcolor: '#1e293b' } }}
                >
                  <ListItemIcon sx={{ minWidth: 0, mr: 2, color: '#64748b', justifyContent: 'center' }}>
                    <ArticleIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Sections"
                    slotProps={{
                      primary: {
                        style: {
                          color: '#94a3b8',
                          fontSize: '0.7rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.1em',
                          fontWeight: 700,
                        },
                      },
                    }}
                  />
                  {sectionsExpanded
                    ? <ExpandLessIcon sx={{ color: '#64748b', fontSize: 18 }} />
                    : <ExpandMoreIcon sx={{ color: '#64748b', fontSize: 18 }} />
                  }
                </ListItemButton>

                <Collapse in={sectionsExpanded} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {SECTIONS.map(({ key, label, Icon }) => (
                      <ListItemButton
                        key={key}
                        onClick={() => scrollToSection(key)}
                        sx={{ pl: 3, borderRadius: 1.5, mb: 0.25, '&:hover': { bgcolor: '#1e293b' } }}
                      >
                        <ListItemIcon sx={{ minWidth: 0, mr: 1.5, color: '#60a5fa', justifyContent: 'center' }}>
                          <Icon sx={{ fontSize: 18 }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={label}
                          slotProps={{ primary: { style: { color: '#cbd5e1', fontSize: '0.875rem' } } }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Collapse>
              </>
            ) : (
              SECTIONS.map(({ key, label, Icon }) => (
                <Tooltip title={label} placement="right" key={key}>
                  <ListItemButton
                    onClick={() => scrollToSection(key)}
                    sx={{ justifyContent: 'center', borderRadius: 1.5, mb: 0.25, '&:hover': { bgcolor: '#1e293b' } }}
                  >
                    <ListItemIcon sx={{ minWidth: 0, color: '#60a5fa', justifyContent: 'center' }}>
                      <Icon sx={{ fontSize: 20 }} />
                    </ListItemIcon>
                  </ListItemButton>
                </Tooltip>
              ))
            )}
          </>
        )}

        {/* Preview page: back to editor */}
        {isPreviewPage && resumeId && (
          <>
            <Divider sx={{ borderColor: '#1e293b', my: 1 }} />

            <Tooltip title={open ? '' : 'Back to Editor'} placement="right">
              <ListItemButton
                onClick={() => navigate(`/resume/${resumeId}`)}
                sx={{ borderRadius: 1.5, mb: 0.5, justifyContent: open ? 'initial' : 'center', '&:hover': { bgcolor: '#1e293b' } }}
              >
                <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 0, color: '#93c5fd', justifyContent: 'center' }}>
                  <ArrowBackIcon />
                </ListItemIcon>
                {open && <ListItemText primary="Back to Editor" slotProps={{ primary: { style: { color: '#f1f5f9' } } }} />}
              </ListItemButton>
            </Tooltip>

            <Tooltip title={open ? '' : 'Preview'} placement="right">
              <ListItemButton
                selected
                sx={{
                  borderRadius: 1.5,
                  mb: 0.5,
                  justifyContent: open ? 'initial' : 'center',
                  '&.Mui-selected': { bgcolor: '#1e40af', '&:hover': { bgcolor: '#1d4ed8' } },
                }}
              >
                <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 0, color: '#93c5fd', justifyContent: 'center' }}>
                  <VisibilityIcon />
                </ListItemIcon>
                {open && <ListItemText primary="Preview" slotProps={{ primary: { style: { color: '#f1f5f9' } } }} />}
              </ListItemButton>
            </Tooltip>
          </>
        )}
      </List>
    </Drawer>
  );
};

export default Sidebar;
