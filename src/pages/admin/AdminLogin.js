import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, TextField, ThemeProvider } from '@mui/material';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { adminLoginRequest } from '../../webservices/Webservice';
import { setUserSession } from '../../session/User';
import { adminTheme, defaultLanguage } from '../../constants/data';
import Text from '../../constants/Text';
import './admin.scss';

// Administrator sign in. Looks nothing like the staff sign in: dark panel, amber stripe, "restricted area".
export default function AdminLogin() {
    const t = Text[defaultLanguage].login;
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const signIn = (event) => {
        event.preventDefault();
        showLoader();
        adminLoginRequest(email, password)
            .then((data) => {
                hideLoader();
                setUserSession('admin', data.accessToken, data.refreshToken, data.user);
                navigate('/admin');
            })
            .catch((error) => {
                console.error('[AdminLogin.signIn] sign in failed', error);
                hideLoader();
                notify({
                    type: 'ERROR',
                    message: error.message ? error.message : error,
                    title: error.title ? error.title : 'Error!!!'
                });
            });
    };

    return (
        <ThemeProvider theme={adminTheme}>
            <div className="admin-login-page">
                <div className="admin-login-stripe">{Text[defaultLanguage].admin.ribbon}</div>
                <form className="admin-login-card fade-up" onSubmit={signIn}>
                    <img className="admin-logo" src={`${process.env.PUBLIC_URL}/logo.svg`} alt="" />
                    <h2>{t.adminTitle}</h2>
                    <p>{t.adminSubtitle}</p>
                    <TextField
                        size="small"
                        type="email"
                        label={t.email}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="username"
                        required
                    />
                    <TextField
                        size="small"
                        type="password"
                        label={t.password}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />
                    <Button type="submit" variant="contained" size="large">
                        {t.signIn}
                    </Button>
                </form>
            </div>
        </ThemeProvider>
    );
}
