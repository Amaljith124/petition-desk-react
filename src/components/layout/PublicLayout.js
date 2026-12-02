import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';
import './layout.scss';

export default function PublicLayout() {
    const t = Text[defaultLanguage];
    return (
        <div className="public-shell">
            <header className="public-bar">
                <Link to="/" className="brand">
                    <img className="brand-mark" src={`${process.env.PUBLIC_URL}/logo.svg`} alt="" />
                    {t.appName}
                </Link>
                <nav>
                    <NavLink to="/submit">{t.home.submitTitle}</NavLink>
                    <NavLink to="/chat">{t.home.chatTitle}</NavLink>
                    <NavLink to="/track">{t.home.trackTitle}</NavLink>
                    <Link to="/employee" className="staff-link">
                        {t.home.staffLogin}
                    </Link>
                </nav>
            </header>
            <main className="page">
                <Outlet />
            </main>
        </div>
    );
}
