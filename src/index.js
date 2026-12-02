import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider, CssBaseline } from '@mui/material';
import App from './App';
import { LoaderContextProvider } from './contexts/LoaderContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { UserProvider } from './contexts/UserContext';
import { publicTheme } from './constants/data';
import './styles/global.scss';

// Providers, outermost first (CLAUDE.md §2.1). The admin area sets its own theme inside AdminLayout.
ReactDOM.createRoot(document.getElementById('root')).render(
    <ThemeProvider theme={publicTheme}>
        <CssBaseline />
        <LoaderContextProvider>
            <NotificationProvider>
                <UserProvider>
                    <App />
                </UserProvider>
            </NotificationProvider>
        </LoaderContextProvider>
    </ThemeProvider>
);
