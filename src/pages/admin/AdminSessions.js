import React, { useContext, useEffect, useState } from 'react';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { adminSessionGetAllRequest, adminSessionGetLogsRequest } from '../../webservices/Webservice';
import DataTable from '../../components/datatable/DataTable';
import { dateToShowOrTime } from '../../utils/Date';
import { defaultLanguage } from '../../constants/data';
import Text from '../../constants/Text';
import './admin.scss';

// Admin: every chat session of every office with its full message log (visitor and assistant lines).
export default function AdminSessions() {
    const t = Text[defaultLanguage];
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const [sessions, setSessions] = useState([]);
    const [logs, setLogs] = useState([]);
    const [picked, setPicked] = useState(null);

    const showError = (error) =>
        notify({
            type: 'ERROR',
            message: error.message ? error.message : error,
            title: error.title ? error.title : 'Error!!!'
        });

    useEffect(() => {
        showLoader();
        adminSessionGetAllRequest({ page: 1 })
            .then((data) => {
                hideLoader();
                setSessions(data ? data : []);
            })
            .catch((error) => {
                console.error('[AdminSessions.load] get sessions failed', error);
                hideLoader();
                showError(error);
            });
    }, []);

    const open = (session) => {
        showLoader();
        adminSessionGetLogsRequest(session.sessionId)
            .then((data) => {
                hideLoader();
                setPicked(session);
                setLogs(data ? data : []);
            })
            .catch((error) => {
                console.error('[AdminSessions.open] get logs failed', session.sessionId, error);
                hideLoader();
                showError(error);
            });
    };

    const columns = [
        { field: 'sessionId', label: '#' },
        { field: 'officeId', label: 'Office' },
        { field: 'name', label: t.chats.visitor, render: (r) => r.name || r.email || t.chats.anonymous },
        { field: 'messageCount', label: t.chats.messages },
        { field: 'createdDate', label: t.chats.started, render: (r) => dateToShowOrTime(r.createdDate) }
    ];

    return (
        <div>
            <h1 className="page-title">{t.admin.sessions}</h1>
            <div className="chats-grid">
                <div className="card">
                    <DataTable columns={columns} rows={sessions} rowKey="sessionId" emptyText="—" onRowClick={open} />
                </div>
                <div className="card chat-readonly">
                    {picked ? (
                        logs.map((l) => (
                            <div key={l.sessionLogId} className={`log-line ${l.isSystem ? 'log-bot' : 'log-me'}`}>
                                <small>
                                    {l.isSystem ? t.chats.assistant : t.chats.visitor} ·{' '}
                                    {dateToShowOrTime(l.createdDate)}
                                </small>
                                <p>{l.message}</p>
                            </div>
                        ))
                    ) : (
                        <p className="page-sub">{t.chats.pick}</p>
                    )}
                </div>
            </div>
        </div>
    );
}
