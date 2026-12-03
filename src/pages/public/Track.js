import React, { useContext, useState } from 'react';
import { Button, TextField } from '@mui/material';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { trackPetitionRequest, trackPetitionsByEmailRequest } from '../../webservices/Webservice';
import { dateToShowOrTime } from '../../utils/Date';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';
import './public.scss';

// Public tracking. Email plus petition number shows the status and history; email alone lists that email's petitions
// (number, subject, status) and picking one opens its history.
// No internal names, departments or AI details are returned by the server for this page.
export default function Track() {
    const t = Text[defaultLanguage].track;
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const [petitionId, setPetitionId] = useState('');
    const [email, setEmail] = useState('');
    const [info, setInfo] = useState(null);
    const [list, setList] = useState(null);

    const showError = (error) =>
        notify({
            type: 'ERROR',
            message: error.message ? error.message : error,
            title: error.title ? error.title : 'Error!!!'
        });

    const open = (id) => {
        showLoader();
        trackPetitionRequest(Number(id), email)
            .then((data) => {
                hideLoader();
                setInfo(data);
            })
            .catch((error) => {
                console.error('[Track.open] track failed', id, error);
                hideLoader();
                setInfo(null);
                showError(error);
            });
    };

    const find = () => {
        setInfo(null);
        setList(null);
        if (petitionId) {
            open(petitionId);
        } else {
            showLoader();
            trackPetitionsByEmailRequest(email)
                .then((data) => {
                    hideLoader();
                    setList(data ? data : []);
                })
                .catch((error) => {
                    console.error('[Track.find] list by email failed', error);
                    hideLoader();
                    showError(error);
                });
        }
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
                    <Button variant="contained" disabled={!email} onClick={find}>
                        {t.find}
                    </Button>
                </div>
                <p className="page-sub">{t.emailOnlyHint}</p>
            </div>
            {list ? (
                <div className="card track-result fade-up">
                    {list.length === 0 ? (
                        <p>{t.none}</p>
                    ) : (
                        <ul className="track-list">
                            {list.map((p) => (
                                <li key={p.petitionId}>
                                    <Button
                                        onClick={() => {
                                            setPetitionId(String(p.petitionId));
                                            open(p.petitionId);
                                        }}
                                    >
                                        #{p.petitionId} · {p.subject || t.processing} · {p.statusName} ·{' '}
                                        {dateToShowOrTime(p.createdDate)}
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ) : null}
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
