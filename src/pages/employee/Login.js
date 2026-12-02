import React, { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button, TextField } from '@mui/material';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { employeeLoginRequest } from '../../webservices/Webservice';
import { setUserSession } from '../../session/User';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';
import './employee.scss';

// Staff sign in. On success the tokens and user are stored under the 'employee' area and the person lands on the dashboard.
export default function Login() {
    const t = Text[defaultLanguage].login;
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const signIn = (event) => {
        event.preventDefault();
        showLoader();
        employeeLoginRequest(email, password)
            .then((data) => {
                hideLoader();
                setUserSession('employee', data.accessToken, data.refreshToken, data.user);
                navigate('/employee');
            })
            .catch((error) => {
                console.error('[Login.signIn] sign in failed', error);
                hideLoader();
                notify({
                    type: 'ERROR',
                    message: error.message ? error.message : error,
                    title: error.title ? error.title : 'Error!!!'
                });
            });
    };

    return (
        <div className="login-page">
            <form className="login-card card fade-up" onSubmit={signIn}>
                <img className="brand-mark" src={`${process.env.PUBLIC_URL}/logo.svg`} alt="" />
                <h2>{t.title}</h2>
                <p>{t.subtitle}</p>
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
                <Link to="/">← {Text[defaultLanguage].appName}</Link>
            </form>
        </div>
    );
}
