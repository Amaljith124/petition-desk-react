import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { LoaderContext } from '../../contexts/LoaderContext';
import { UserContext } from '../../contexts/UserContext';
import { useNotification } from '../../contexts/NotificationContext';
import { getPetitionCountsRequest, getPetitionsRequest } from '../../webservices/Webservice';
import StatusChip from '../../components/statuschip/StatusChip';
import { statusCodes, urgencyColors, defaultLanguage } from '../../constants/data';
import { daysSince } from '../../utils/Date';
import Text from '../../constants/Text';
import './employee.scss';

// Employee dashboard: a count per status inside the person's scope, and "needs attention first".
// The server already orders petitions (active and urgent first) and limits them to what this role may see.
// Attention = failed reads, petitions waiting for assignment, assigned, in progress and returned ones.
const attentionStatuses = [3, 4, 5, 6, 7];

export default function Dashboard() {
    const t = Text[defaultLanguage];
    const navigate = useNavigate();
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const { employee } = useContext(UserContext);
    const notify = useNotification();
    const [counts, setCounts] = useState([]);
    const [petitions, setPetitions] = useState([]);

    const load = () => {
        showLoader();
        getPetitionCountsRequest()
            .then((countData) => {
                setCounts(countData ? countData : []);
                getPetitionsRequest(null, 1)
                    .then((list) => {
                        hideLoader();
                        setPetitions(list ? list : []);
                    })
                    .catch((error) => {
                        console.error('[Dashboard.load] get petitions failed', error);
                        hideLoader();
                        notify({
                            type: 'ERROR',
                            message: error.message ? error.message : error,
                            title: error.title ? error.title : 'Error!!!'
                        });
                    });
            })
            .catch((error) => {
                console.error('[Dashboard.load] get counts failed', error);
                hideLoader();
                notify({
                    type: 'ERROR',
                    message: error.message ? error.message : error,
                    title: error.title ? error.title : 'Error!!!'
                });
            });
    };

    useEffect(() => {
        load();
    }, []);

    const total = counts.reduce((sum, c) => sum + c.total, 0);
    const attention = petitions.filter((p) => attentionStatuses.includes(p.statusId)).slice(0, 8);

    return (
        <div className="dashboard-page">
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <div>
                    <h1 className="page-title">
                        {t.dashboard.welcome}, {employee ? employee.name : ''}
                    </h1>
                    <p className="page-sub">{t.dashboard.title}</p>
                </div>
                <Button startIcon={<RefreshIcon />} onClick={load}>
                    {t.common.refresh}
                </Button>
            </div>

            <div className="count-grid stagger">
                <div className="count-card card">
                    <span className="count-number">{total}</span>
                    <span>{t.dashboard.total}</span>
                </div>
                {Object.keys(statusCodes).map((id) => {
                    const found = counts.find((c) => String(c.statusId) === id);
                    return (
                        <div key={id} className="count-card card" style={{ '--chip-color': statusCodes[id].color }}>
                            <span className="count-number">{found ? found.total : 0}</span>
                            <StatusChip statusId={Number(id)} label={statusCodes[id].code.replace('_', ' ')} />
                        </div>
                    );
                })}
            </div>

            <h2 className="section-title">{t.dashboard.needsAttention}</h2>
            <div className="attention-list stagger">
                {attention.length === 0 ? <p className="page-sub">{t.dashboard.empty}</p> : null}
                {attention.map((p) => (
                    <button
                        key={p.petitionId}
                        className="attention-item card"
                        onClick={() => navigate(`/employee/petitions/${p.petitionId}`)}
                    >
                        <span
                            className="attention-urgency"
                            style={{ background: urgencyColors[p.urgency] || urgencyColors.LOW }}
                        />
                        <div className="attention-main">
                            <strong>
                                #{p.petitionId} {p.subject || '(reading…)'}
                            </strong>
                            <small>
                                {p.departmentName || t.petitions.review} · {daysSince(p.createdDate)}d ·{' '}
                                {p.assignedEmployeeName || t.petitions.unassigned}
                            </small>
                        </div>
                        <StatusChip statusId={p.statusId} label={p.statusName} />
                    </button>
                ))}
            </div>
        </div>
    );
}
