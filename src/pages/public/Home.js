import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MenuItem, TextField } from '@mui/material';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import ForumIcon from '@mui/icons-material/Forum';
import SearchIcon from '@mui/icons-material/Search';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { getOfficesPublicRequest } from '../../webservices/Webservice';
import { getSelectedOffice, setSelectedOffice } from '../../utils/Common';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';
import './public.scss';

// Landing page. Shows the office picker and the three public actions. The chosen office is remembered in this browser.
export default function Home() {
    const t = Text[defaultLanguage];
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const [offices, setOffices] = useState([]);
    const [officeId, setOfficeId] = useState(getSelectedOffice() || '');

    const loadOffices = () => {
        showLoader();
        getOfficesPublicRequest()
            .then((data) => {
                hideLoader();
                const list = data ? data : [];
                setOffices(list);
                if (!getSelectedOffice() && list.length > 0) {
                    setOfficeId(list[0].officeId);
                    setSelectedOffice(list[0].officeId);
                } else {
                    // an office was already chosen on an earlier visit
                }
            })
            .catch((error) => {
                console.error('[Home.loadOffices] get offices failed', error);
                hideLoader();
                notify({
                    type: 'ERROR',
                    message: error.message ? error.message : error,
                    title: error.title ? error.title : 'Error!!!'
                });
            });
    };

    useEffect(() => {
        loadOffices();
    }, []);

    const cards = [
        { to: '/submit', icon: <PhotoCameraIcon />, title: t.home.submitTitle, text: t.home.submitText },
        { to: '/chat', icon: <ForumIcon />, title: t.home.chatTitle, text: t.home.chatText },
        { to: '/track', icon: <SearchIcon />, title: t.home.trackTitle, text: t.home.trackText }
    ];

    return (
        <div className="home-page">
            <section className="home-hero fade-up">
                <h1>{t.appName}</h1>
                <p>{t.tagline}</p>
                <TextField
                    select
                    size="small"
                    label={t.home.chooseOffice}
                    value={officeId}
                    className="home-office"
                    onChange={(e) => {
                        setOfficeId(e.target.value);
                        setSelectedOffice(e.target.value);
                    }}
                >
                    {offices.map((o) => (
                        <MenuItem key={o.officeId} value={o.officeId}>
                            {o.name}
                        </MenuItem>
                    ))}
                </TextField>
            </section>
            <section className="home-cards stagger">
                {cards.map((c) => (
                    <Link key={c.to} to={c.to} className="home-card card">
                        <span className="home-card-icon">{c.icon}</span>
                        <h3>{c.title}</h3>
                        <p>{c.text}</p>
                    </Link>
                ))}
            </section>
        </div>
    );
}
