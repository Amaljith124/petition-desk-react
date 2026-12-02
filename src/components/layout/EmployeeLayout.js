import React, { useContext, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AppBar, Avatar, Box, Drawer, IconButton, Toolbar, Typography, Button, useMediaQuery } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { UserContext } from '../../contexts/UserContext';
import { removeUserSession } from '../../session/User';
import { employeeMenu } from '../../constants/data';
import { defaultLanguage } from '../../constants/data';
import Text from '../../constants/Text';
import { menuIcons } from './menuIcons';
import './layout.scss';

const drawerWidth = 240;

// Shell of the employee area. The menu shows only the entries the role may use (constants/data.js employeeMenu).
export default function EmployeeLayout() {
    const t = Text[defaultLanguage];
    const { employee } = useContext(UserContext);
    const navigate = useNavigate();
    const isDesktop = useMediaQuery('(min-width:901px)');
    const [open, setOpen] = useState(false);

    const entries = employeeMenu.filter((m) => employee && m.roles.includes(employee.role));

    const menu = (
        <div className="employee-menu">
            <div className="brand">
                <img className="brand-mark" src={`${process.env.PUBLIC_URL}/logo.svg`} alt="" />
                {t.appName}
            </div>
            <nav className="stagger">
                {entries.map((m) => {
                    const Icon = menuIcons[m.icon];
                    return (
                        <NavLink key={m.key} to={m.path} end={m.path === '/employee'} onClick={() => setOpen(false)}>
                            <Icon fontSize="small" /> {t.menu[m.key]}
                        </NavLink>
                    );
                })}
            </nav>
        </div>
    );
    return (
        <Box className="employee-shell">
            <AppBar
                position="fixed"
                elevation={0}
                className="employee-bar"
                sx={{
                    ml: isDesktop ? `${drawerWidth}px` : 0,
                    width: isDesktop ? `calc(100% - ${drawerWidth}px)` : '100%'
                }}
            >
                <Toolbar>
                    {!isDesktop ? (
                        <IconButton edge="start" aria-label="Menu" onClick={() => setOpen(true)}>
                            <MenuIcon />
                        </IconButton>
                    ) : null}
                    <Typography sx={{ flex: 1 }} />
                    <Avatar className="employee-avatar">{employee ? employee.name.charAt(0) : '?'}</Avatar>
                    <div className="employee-who">
                        <strong>{employee ? employee.name : ''}</strong>
                        <span>
                            {employee
                                ? `${employee.role}${employee.departmentName ? ' · ' + employee.departmentName : ''}`
                                : ''}
                        </span>
                    </div>
                    <Button
                        onClick={() => {
                            removeUserSession('employee');
                            navigate('/employee/login');
                        }}
                    >
                        {t.common.signOut}
                    </Button>
                </Toolbar>
            </AppBar>
            <Drawer
                variant={isDesktop ? 'permanent' : 'temporary'}
                open={isDesktop ? true : open}
                onClose={() => setOpen(false)}
                sx={{ '& .MuiDrawer-paper': { width: drawerWidth } }}
            >
                {menu}
            </Drawer>
            <Box component="main" sx={{ ml: isDesktop ? `${drawerWidth}px` : 0, pt: 8 }}>
                <div className="page">
                    <Outlet />
                </div>
            </Box>
        </Box>
    );
}
