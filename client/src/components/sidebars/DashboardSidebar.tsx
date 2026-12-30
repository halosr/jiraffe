import AddCircleIcon from '@mui/icons-material/AddCircle';
import HistoryIcon from '@mui/icons-material/History';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import PersonIcon from '@mui/icons-material/Person';
import { List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { Link } from 'react-router-dom';

const navItems = [
    { label: 'Create a room', icon: <AddCircleIcon />, path: '/create' },
    { label: 'My rooms', icon: <PersonIcon />, path: '/rooms?show=mine' },
    { label: 'All rooms', icon: <MeetingRoomIcon />, path: '/rooms' },
    { label: 'History', icon: <HistoryIcon />, path: '/rooms?show=done' },
];

const DashboardSidebar = () => {
    return (
        <List component="nav" aria-label="Shortcuts">
            {navItems.map(({ label, icon, path }) => (
                <ListItemButton key={label} component={Link} to={path}>
                    <ListItemIcon>{icon}</ListItemIcon>
                    <ListItemText primary={label} />
                </ListItemButton>
            ))}
        </List>
    );
};

export default DashboardSidebar;
