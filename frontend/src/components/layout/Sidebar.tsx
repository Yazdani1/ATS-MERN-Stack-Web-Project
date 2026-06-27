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
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import LogoutIcon from '@mui/icons-material/Logout';
import { useNavigate, useMatch, useLocation } from 'react-router-dom';
import { SvgIconComponent } from '@mui/icons-material';
import { useAuthContext } from '@/context/AuthContext';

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
  { key: 'workCertificates',label: 'References',         Icon: CardMembershipIcon },
  { key: 'languages',       label: 'Languages',         Icon: TranslateIcon },
  { key: 'education',       label: 'Education',         Icon: SchoolIcon },
];

interface SidebarProps {
  open: boolean;
  onToggle: () => void;
}

const navItemSx = {
  borderRadius: 1.5,
  mb: 0.5,
  '&.Mui-selected': { bgcolor: '#1e40af', '&:hover': { bgcolor: '#1d4ed8' } },
  '&:hover': { bgcolor: '#1e293b' },
};

const Sidebar: FC<SidebarProps> = ({ open, onToggle }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { logout, user } = useAuthContext();
  const editorMatch = useMatch('/resume/:id');
  const previewMatch = useMatch('/preview/:id');
  const [sectionsExpanded, setSectionsExpanded] = useState(true);

  const isEditorPage = !!editorMatch;
  const isPreviewPage = !!previewMatch;
  const isAtsPage = pathname === '/ats-check';
  const isJobAppsPage = pathname === '/job-applications';
  const isAccountPage = pathname === '/account';
  const isHomePage = !isEditorPage && !isPreviewPage && !isAtsPage && !isJobAppsPage && !isAccountPage;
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
          display: 'flex',
          flexDirection: 'column',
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
          flexShrink: 0,
        }}
      >
        {open && (
          <Box
            component="a"
            href="/"
            onClick={(e: React.MouseEvent) => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); navigate('/'); }}
            sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', flex: 1, overflow: 'hidden', textDecoration: 'none' }}
          >
            <DescriptionIcon sx={{ color: '#60a5fa', flexShrink: 0 }} />
            <Typography variant="body2" sx={{ fontWeight: 700, color: '#f1f5f9', lineHeight: 1.3, whiteSpace: 'nowrap' }}>
              ATS CV
            </Typography>
          </Box>
        )}
        <Tooltip title={open ? 'Collapse sidebar' : 'Expand sidebar'} placement="right">
          <IconButton onClick={onToggle} size="small" sx={{ color: '#94a3b8', flexShrink: 0 }}>
            {open ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          </IconButton>
        </Tooltip>
      </Box>

      <Divider sx={{ borderColor: '#1e293b', flexShrink: 0 }} />

      {/* Main nav — scrollable */}
      <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <List sx={{ pt: 1, px: 0.5 }}>
          {/* Home */}
          <Tooltip title={open ? '' : 'Home'} placement="right">
            <ListItemButton
              href="/"
              onClick={(e) => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); navigate('/'); }}
              selected={isHomePage}
              sx={{ ...navItemSx, justifyContent: open ? 'initial' : 'center' }}
            >
              <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 0, color: '#93c5fd', justifyContent: 'center' }}>
                <HomeIcon />
              </ListItemIcon>
              {open && <ListItemText primary="CV Builder" slotProps={{ primary: { style: { color: '#f1f5f9' } } }} />}
            </ListItemButton>
          </Tooltip>

          {/* ATS Score Check */}
          <Tooltip title={open ? '' : 'ATS Score Check'} placement="right">
            <ListItemButton
              href="/ats-check"
              onClick={(e) => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); navigate('/ats-check'); }}
              selected={isAtsPage}
              sx={{ ...navItemSx, justifyContent: open ? 'initial' : 'center' }}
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
              href="/job-applications"
              onClick={(e) => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); navigate('/job-applications'); }}
              selected={isJobAppsPage}
              sx={{ ...navItemSx, justifyContent: open ? 'initial' : 'center' }}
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
                  href={`/resume/${resumeId}`}
                  onClick={(e) => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); navigate(`/resume/${resumeId}`); }}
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
      </Box>

      {/* Bottom: Account + Logout */}
      <Box sx={{ flexShrink: 0 }}>
        <Divider sx={{ borderColor: '#1e293b' }} />
        <List sx={{ px: 0.5, py: 1 }}>
          {/* Account Settings */}
          <Tooltip title={open ? '' : 'Account Settings'} placement="right">
            <ListItemButton
              href="/account"
              onClick={(e) => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); navigate('/account'); }}
              selected={isAccountPage}
              sx={{ ...navItemSx, justifyContent: open ? 'initial' : 'center' }}
            >
              <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 0, color: '#93c5fd', justifyContent: 'center' }}>
                <ManageAccountsIcon />
              </ListItemIcon>
              {open && (
                <ListItemText
                  primary="Account"
                  secondary={user?.email}
                  slotProps={{
                    primary: { style: { color: '#f1f5f9', fontSize: '0.875rem' } },
                    secondary: { style: { color: '#64748b', fontSize: '0.7rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
                  }}
                />
              )}
            </ListItemButton>
          </Tooltip>

          {/* Logout */}
          <Tooltip title={open ? '' : 'Sign Out'} placement="right">
            <ListItemButton
              onClick={logout}
              sx={{
                borderRadius: 1.5,
                justifyContent: open ? 'initial' : 'center',
                '&:hover': { bgcolor: '#450a0a' },
              }}
            >
              <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 0, color: '#f87171', justifyContent: 'center' }}>
                <LogoutIcon />
              </ListItemIcon>
              {open && <ListItemText primary="Sign Out" slotProps={{ primary: { style: { color: '#f87171', fontSize: '0.875rem' } } }} />}
            </ListItemButton>
          </Tooltip>
        </List>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
