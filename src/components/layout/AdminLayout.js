import React, { useContext, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Box, Button, Drawer, IconButton, ThemeProvider, useMediaQuery } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { UserContext } from '../../contexts/UserContext';
import { removeUserSession } from '../../session/User';
import { adminMenu, adminTheme, defaultLanguage } from '../../constants/data';
import Text from '../../constants/Text';
import { menuIcons } from './menuIcons';
import './layout.scss';

const drawerWidth = 250;

// Shell of the admin area. Dark slate with an amber accent and a permanent ADMIN ribbon so it cannot be mistaken
// for the employee area.
export default function AdminLayout() {
    const t = Text[defaultLanguage];
    const { admin } = useContext(UserContext);
    const navigate = useNavigate();
    const isDesktop = useMediaQuery('(min-width:901px)');
    const [open, setOpen] = useState(false);

    const menu = (
        <div className="admin-menu">
            <div className="admin-brand">
                <img className="admin-logo" src={`${process.env.PUBLIC_URL}/logo.svg`} alt="" />
                <span className="admin-badge">{t.admin.ribbon}</span>
                {t.appName}
            </div>
            <nav className="stagger">
                {adminMenu.map((m) => {
                    const Icon = menuIcons[m.icon];
                    return (
                        <NavLink key={m.key} to={m.path} end={m.path === '/admin'} onClick={() => setOpen(false)}>
                            <Icon fontSize="small" /> {t.admin[m.key]}
                        </NavLink>
                    );
                })}
            </nav>
        </div>
    );

    return (
        <ThemeProvider theme={adminTheme}>
            <Box className="admin-shell">
                <div className="admin-ribbon">
                    {t.admin.ribbon} · {admin ? admin.email : ''}
                </div>
                <header className="admin-top">
                    {!isDesktop ? (
                        <IconButton aria-label="Menu" onClick={() => setOpen(true)}>
                            <MenuIcon />
                        </IconButton>
                    ) : null}
                    <span className="admin-spacer" />
                    <Button
                        color="primary"
                        onClick={() => {
                            removeUserSession('admin');
                            navigate('/admin/login');
                        }}
                    >
                        {t.common.signOut}
                    </Button>
                </header>
                <Drawer
                    variant={isDesktop ? 'permanent' : 'temporary'}
                    open={isDesktop ? true : open}
                    onClose={() => setOpen(false)}
                    sx={{ '& .MuiDrawer-paper': { width: drawerWidth, top: 28, height: 'calc(100% - 28px)' } }}
                >
                    {menu}
                </Drawer>
                <Box component="main" sx={{ ml: isDesktop ? `${drawerWidth}px` : 0, pt: '84px' }}>
                    <div className="page">
                        <Outlet />
                    </div>
                </Box>
            </Box>
        </ThemeProvider>
    );
}
