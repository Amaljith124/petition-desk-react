import React, { useContext, useEffect, useState } from 'react';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { gmGetSessionsRequest, gmGetSessionLogsRequest } from '../../webservices/Webservice';
import DataTable from '../../components/datatable/DataTable';
import { dateToShowOrTime } from '../../utils/Date';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';
import './employee.scss';

// GM only: the public chatbot sessions of the GM's office and every message in them (visitor and assistant).
export default function Chats() {
    const t = Text[defaultLanguage].chats;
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
        gmGetSessionsRequest(1)
            .then((data) => {
                hideLoader();
                setSessions(data ? data : []);
            })
            .catch((error) => {
                console.error('[Chats.load] get sessions failed', error);
                hideLoader();
                showError(error);
            });
    }, []);

    const open = (session) => {
        showLoader();
        gmGetSessionLogsRequest(session.sessionId)
            .then((data) => {
                hideLoader();
                setPicked(session);
                setLogs(data.logs);
            })
            .catch((error) => {
                console.error('[Chats.open] get logs failed', session.sessionId, error);
                hideLoader();
                showError(error);
            });
    };

    const columns = [
        { field: 'sessionId', label: '#' },
        { field: 'name', label: t.visitor, render: (r) => r.name || r.email || t.anonymous },
        { field: 'messageCount', label: t.messages },
        { field: 'createdDate', label: t.started, render: (r) => dateToShowOrTime(r.createdDate) }
    ];

    return (
        <div>
            <h1 className="page-title">{t.title}</h1>
            <div className="chats-grid">
                <div className="card">
                    <DataTable columns={columns} rows={sessions} rowKey="sessionId" emptyText="—" onRowClick={open} />
                </div>
                <div className="card chat-readonly">
                    {picked ? (
                        logs.map((l) => (
                            <div key={l.sessionLogId} className={`log-line ${l.isSystem ? 'log-bot' : 'log-me'}`}>
                                <small>
                                    {l.isSystem ? t.assistant : t.visitor} · {dateToShowOrTime(l.createdDate)}
                                </small>
                                <p>{l.message}</p>
                            </div>
                        ))
                    ) : (
                        <p className="page-sub">{t.pick}</p>
                    )}
                </div>
            </div>
        </div>
    );
}
