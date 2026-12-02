import React, { useContext, useState } from 'react';
import { Button, TextField } from '@mui/material';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { trackPetitionRequest } from '../../webservices/Webservice';
import { dateToShowOrTime } from '../../utils/Date';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';
import './public.scss';

// Public tracking. Needs the petition number and the email it was submitted with; shows the status and the history.
// No internal names, departments or AI details are returned by the server for this page.
export default function Track() {
    const t = Text[defaultLanguage].track;
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const [petitionId, setPetitionId] = useState('');
    const [email, setEmail] = useState('');
    const [info, setInfo] = useState(null);

    const find = () => {
        showLoader();
        trackPetitionRequest(Number(petitionId), email)
            .then((data) => {
                hideLoader();
                setInfo(data);
            })
            .catch((error) => {
                console.error('[Track.find] track failed', petitionId, error);
                hideLoader();
                setInfo(null);
                notify({
                    type: 'ERROR',
                    message: error.message ? error.message : error,
                    title: error.title ? error.title : 'Error!!!'
                });
            });
    };

    return (
        <div className="track-page">
            <div className="card fade-up">
                <h2 className="page-title">{t.title}</h2>
                <div className="row-wrap">
                    <TextField
                        size="small"
                        label={t.number}
                        value={petitionId}
                        onChange={(e) => setPetitionId(e.target.value.replace(/\D/g, ''))}
                    />
                    <TextField
                        size="small"
                        type="email"
                        label={t.email}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <Button variant="contained" disabled={!petitionId || !email} onClick={find}>
                        {t.find}
                    </Button>
                </div>
            </div>
            {info ? (
                <div className="card track-result fade-up">
                    <h3>
                        #{info.petitionId} · {info.subject}
                    </h3>
                    <p>
                        {t.status}: <strong>{info.statusName}</strong>
                    </p>
                    <h4>{t.history}</h4>
                    <ul className="timeline stagger">
                        {info.history.map((h, i) => (
                            <li key={i}>
                                <span className="timeline-dot" />
                                <div>
                                    <strong>{h.action}</strong>
                                    <small>{dateToShowOrTime(h.createdDate)}</small>
                                    {h.note ? <p>{h.note}</p> : null}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </div>
    );
}
