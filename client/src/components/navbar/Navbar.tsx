import MenuIcon from '@mui/icons-material/Menu';
import {
  AppBar,
  Box,
  Button,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import useProfile from '@hooks/useProfile';
import { logoutUser } from '@store/actions/profile.action';
import type { AppDispatch } from '@store/store';

const memberPages = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Create', path: '/create' },
  { label: 'Rooms', path: '/rooms' },
];

const guestPages = [
  { label: 'Login', path: '/login' },
  { label: 'Register', path: '/register' },
];

function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoggedIn, name } = useProfile();
  const pages = isLoggedIn ? memberPages : guestPages;

  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const toggleDrawer = (open: boolean) => {
    setDrawerOpen(open);
  };

  return (
    <>
      <AppBar position="sticky" color="primary">
        <Box>
          <Toolbar>
            <Typography variant="h5" display="flex" gap={1} fontWeight="bold">
              <img src="/jiraffe_icon.png" alt="logo" height={30} />
              JIRAffe
            </Typography>

            <Box sx={{ marginLeft: 'auto' }}>
              {isMobile ? (
                <IconButton color="inherit" aria-label="Open menu" onClick={() => toggleDrawer(true)}>
                  <MenuIcon />
                </IconButton>
              ) : (
                <>
                  {pages.map((page) => (
                    <Button key={page.path} component={Link} to={page.path} color="inherit">
                      {page.label}
                    </Button>
                  ))}
                  {isLoggedIn && (
                    <Button color="inherit" onClick={() => dispatch(logoutUser())} title={`Logged in as ${name}`}>
                      Logout
                    </Button>
                  )}
                </>
              )}
            </Box>
          </Toolbar>
        </Box>
      </AppBar>
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => toggleDrawer(false)}
        slotProps={{
          paper: {
            sx: {
              backgroundColor: (theme) => theme.palette.background.default,
            },
          },
        }}
      >
        <Box sx={{ width: 200 }} role="presentation" onClick={() => toggleDrawer(false)}>
          <List>
            {pages.map((page) => (
              <ListItemButton
                key={page.path}
                component={Link}
                to={page.path}
                onClick={() => toggleDrawer(false)}
                aria-label={`${page.label} link`}
              >
                <ListItemText primary={page.label} />
              </ListItemButton>
            ))}
            {isLoggedIn && (
              <ListItemButton onClick={() => dispatch(logoutUser())}>
                <ListItemText primary="Logout" />
              </ListItemButton>
            )}
          </List>
        </Box>
      </Drawer>
    </>
  );
}

export default Navbar;
