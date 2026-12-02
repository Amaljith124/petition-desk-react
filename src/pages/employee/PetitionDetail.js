import React, { useContext, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, MenuItem, TextField, LinearProgress } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { LoaderContext } from '../../contexts/LoaderContext';
import { UserContext } from '../../contexts/UserContext';
import { useNotification } from '../../contexts/NotificationContext';
import {
    getPetitionRequest,
    decidePetitionRequest,
    assignPetitionRequest,
    reroutePetitionRequest,
    getTeamEmployeesRequest,
    getTeamDepartmentsRequest
} from '../../webservices/Webservice';
import ConfirmDialog from '../../components/dialog/ConfirmDialog';
import StatusChip from '../../components/statuschip/StatusChip';
import { canAssignRoles, decisionActions, urgencyColors, defaultLanguage } from '../../constants/data';
import { dateToShowOrTime } from '../../utils/Date';
import { openInNewTab } from '../../utils/Common';
import Text from '../../constants/Text';
import './employee.scss';

// One petition: the original image, what the AI read, the AI's department suggestion, the history, and the decision.
// Business rules:
//  - The AI only suggests. The person decides: resolve, reject or return (reject and return need a written note).
//  - GM / HEAD / DEPUTY can assign an employee of the petition's department and change a wrong department.
//  - An OFFICER sees only petitions assigned to them (the server enforces it; this page only hides buttons).
export default function PetitionDetail() {
    const t = Text[defaultLanguage];
    const { petitionId } = useParams();
    const navigate = useNavigate();
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const { employee } = useContext(UserContext);
    const notify = useNotification();
    const [data, setData] = useState(null);
    const [team, setTeam] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [assignTo, setAssignTo] = useState('');
    const [newDepartment, setNewDepartment] = useState('');
    const [pending, setPending] = useState(null); // 'RESOLVE' | 'REJECT' | 'RETURN'
    const [note, setNote] = useState('');

    const canAssign = employee && canAssignRoles.includes(employee.role);
    const showError = (error) =>
        notify({
            type: 'ERROR',
            message: error.message ? error.message : error,
            title: error.title ? error.title : 'Error!!!'
        });

    const load = () => {
        showLoader();
        getPetitionRequest(Number(petitionId))
            .then((result) => {
                setData(result);
                if (canAssign && result.petition.departmentId) {
                    getTeamEmployeesRequest(result.petition.departmentId)
                        .then((list) => {
                            setTeam(list ? list : []);
                            getTeamDepartmentsRequest()
                                .then((deps) => {
                                    hideLoader();
                                    setDepartments(deps ? deps : []);
                                })
                                .catch((error) => {
                                    console.error('[PetitionDetail.load] get departments failed', petitionId, error);
                                    hideLoader();
                                    showError(error);
                                });
                        })
                        .catch((error) => {
                            console.error('[PetitionDetail.load] get team failed', petitionId, error);
                            hideLoader();
                            showError(error);
                        });
                } else if (canAssign) {
                    getTeamDepartmentsRequest()
                        .then((deps) => {
                            hideLoader();
                            setDepartments(deps ? deps : []);
                        })
                        .catch((error) => {
                            console.error('[PetitionDetail.load] get departments failed', petitionId, error);
                            hideLoader();
                            showError(error);
                        });
                } else {
                    hideLoader();
                }
            })
            .catch((error) => {
                console.error('[PetitionDetail.load] get petition failed', petitionId, error);
                hideLoader();
                showError(error);
            });
    };

    useEffect(() => {
        load();
    }, [petitionId]);
    const assign = () => {
        showLoader();
        assignPetitionRequest(Number(petitionId), Number(assignTo))
            .then((message) => {
                hideLoader();
                notify({ type: 'SUCCESS', message, title: t.common.saved });
                setAssignTo('');
                load();
            })
            .catch((error) => {
                console.error('[PetitionDetail.assign] assign failed', petitionId, error);
                hideLoader();
                showError(error);
            });
    };

    const reroute = () => {
        showLoader();
        reroutePetitionRequest(Number(petitionId), Number(newDepartment))
            .then((message) => {
                hideLoader();
                notify({ type: 'SUCCESS', message, title: t.common.saved });
                setNewDepartment('');
                load();
            })
            .catch((error) => {
                console.error('[PetitionDetail.reroute] reroute failed', petitionId, error);
                hideLoader();
                showError(error);
            });
    };

    const decide = (action, text) => {
        showLoader();
        decidePetitionRequest(Number(petitionId), action, text)
            .then((message) => {
                hideLoader();
                setPending(null);
                setNote('');
                notify({ type: 'SUCCESS', message, title: t.common.saved });
                load();
            })
            .catch((error) => {
                console.error('[PetitionDetail.decide] decide failed', petitionId, action, error);
                hideLoader();
                showError(error);
            });
    };

    const confirmDecision = () => {
        if ((pending === decisionActions.REJECT || pending === decisionActions.RETURN) && !note.trim()) {
            notify({ type: 'ERROR', message: t.detail.noteRequired, title: t.common.error });
        } else {
            decide(pending, note.trim());
        }
    };

    if (!data) {
        return <LinearProgress />;
    } else {
        const p = data.petition;
        const ready = p.bodyText !== null && p.bodyText !== undefined;
        const closed = [8, 9].includes(p.statusId);
        const mayDecide = ready && !closed && p.statusId >= 4;
        const dialogs = {
            RESOLVE: { title: t.detail.resolve, message: t.detail.confirmResolve, color: 'success' },
            REJECT: { title: t.detail.reject, message: t.detail.confirmReject, color: 'error' },
            RETURN: { title: t.detail.returnBack, message: t.detail.confirmReturn, color: 'warning' }
        };

        return (
            <div className="detail-page">
                <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/employee/petitions')}>
                    {t.common.back}
                </Button>
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                    <h1 className="page-title">
                        #{p.petitionId} {p.subject || ''}
                    </h1>
                    <StatusChip statusId={p.statusId} label={p.statusName} />
                </div>

                <div className="detail-grid">
                    <div className="detail-left stagger">
                        <div className="card">
                            <h3>{t.detail.original}</h3>
                            <img
                                className="detail-image"
                                src={data.imageUrl}
                                alt="Petition"
                                onClick={() => openInNewTab(data.imageUrl)}
                            />
                        </div>
                        <div className="card">
                            <h3>{t.detail.history}</h3>
                            <ul className="timeline">
                                {data.history.map((h) => (
                                    <li key={h.historyId}>
                                        <span className="timeline-dot" />
                                        <div>
                                            <strong>{h.action}</strong>{' '}
                                            <small>
                                                {h.employeeName} · {dateToShowOrTime(h.createdDate)}
                                            </small>
                                            {h.note ? <p>{h.note}</p> : null}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="detail-right stagger">
                        {ready ? (
                            <div className="card">
                                <h3>{t.detail.extracted}</h3>
                                <dl className="facts">
                                    <dt>{t.detail.name}</dt>
                                    <dd>{p.petitionerName || '—'}</dd>
                                    <dt>{t.detail.phone}</dt>
                                    <dd>{p.petitionerPhone || '—'}</dd>
                                    <dt>{t.detail.address}</dt>
                                    <dd>{p.petitionerAddress || '—'}</dd>
                                    <dt>{t.detail.date}</dt>
                                    <dd>{p.petitionDate || '—'}</dd>
                                    <dt>{t.detail.language}</dt>
                                    <dd>{p.language || '—'}</dd>
                                </dl>
                                <p className="petition-text">{p.bodyText}</p>
                            </div>
                        ) : (
                            <div className="card">
                                <p>{t.detail.notReady}</p>
                                <LinearProgress />
                            </div>
                        )}

                        {p.urgency ? (
                            <div className="card ai-card">
                                <h3>
                                    <AutoAwesomeIcon fontSize="small" /> {t.detail.aiSuggestion}
                                </h3>
                                <p className="ai-note">{t.detail.aiNote}</p>
                                {p.needsManualReview ? <p className="ai-warning">{t.detail.manualReview}</p> : null}
                                <dl className="facts">
                                    <dt>{t.detail.department}</dt>
                                    <dd>{p.departmentName || '—'}</dd>
                                    <dt>{t.detail.category}</dt>
                                    <dd>{p.category}</dd>
                                    <dt>{t.detail.urgency}</dt>
                                    <dd style={{ color: urgencyColors[p.urgency], fontWeight: 700 }}>{p.urgency}</dd>
                                    <dt>{t.detail.confidence}</dt>
                                    <dd>
                                        <LinearProgress
                                            variant="determinate"
                                            value={Math.round((p.confidence || 0) * 100)}
                                        />{' '}
                                        {Math.round((p.confidence || 0) * 100)}%
                                    </dd>
                                </dl>
                                <p>
                                    <strong>{t.detail.summary}:</strong> {p.summary}
                                </p>
                                <p>
                                    <strong>{t.detail.reasoning}:</strong> {p.reasoning}
                                </p>
                            </div>
                        ) : null}

                        {canAssign && !closed && ready ? (
                            <div className="card">
                                <h3>{t.detail.assign}</h3>
                                <div className="row-wrap">
                                    <TextField
                                        select
                                        size="small"
                                        label={t.detail.assign}
                                        value={assignTo}
                                        onChange={(e) => setAssignTo(e.target.value)}
                                        sx={{ minWidth: 220 }}
                                        disabled={!p.departmentId}
                                    >
                                        {team
                                            .filter((m) => m.isActive)
                                            .map((m) => (
                                                <MenuItem key={m.employeeId} value={m.employeeId}>
                                                    {m.name} ({m.role})
                                                </MenuItem>
                                            ))}
                                    </TextField>
                                    <Button variant="contained" disabled={!assignTo} onClick={assign}>
                                        {t.detail.assignButton}
                                    </Button>
                                </div>
                                <div className="row-wrap" style={{ marginTop: 14 }}>
                                    <TextField
                                        select
                                        size="small"
                                        label={t.detail.reroute}
                                        value={newDepartment}
                                        onChange={(e) => setNewDepartment(e.target.value)}
                                        sx={{ minWidth: 220 }}
                                    >
                                        {departments.map((d) => (
                                            <MenuItem key={d.departmentId} value={d.departmentId}>
                                                {d.name}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                    <Button disabled={!newDepartment} onClick={reroute}>
                                        {t.detail.rerouteButton}
                                    </Button>
                                </div>
                            </div>
                        ) : null}

                        {mayDecide ? (
                            <div className="card decision-card">
                                <h3>{t.detail.decide}</h3>
                                <div className="row-wrap">
                                    {p.statusId === 5 ? (
                                        <Button variant="outlined" onClick={() => decide(decisionActions.START, '')}>
                                            {t.detail.start}
                                        </Button>
                                    ) : null}
                                    <Button
                                        variant="contained"
                                        color="success"
                                        onClick={() => setPending(decisionActions.RESOLVE)}
                                    >
                                        {t.detail.resolve}
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="warning"
                                        onClick={() => setPending(decisionActions.RETURN)}
                                    >
                                        {t.detail.returnBack}
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="error"
                                        onClick={() => setPending(decisionActions.REJECT)}
                                    >
                                        {t.detail.reject}
                                    </Button>
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>

                <ConfirmDialog
                    open={Boolean(pending)}
                    title={pending ? dialogs[pending].title : ''}
                    message={pending ? dialogs[pending].message : ''}
                    color={pending ? dialogs[pending].color : 'primary'}
                    confirmLabel={pending ? dialogs[pending].title : ''}
                    onConfirm={confirmDecision}
                    onCancel={() => {
                        setPending(null);
                        setNote('');
                    }}
                >
                    <TextField
                        fullWidth
                        multiline
                        minRows={3}
                        size="small"
                        label={t.detail.note}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />
                </ConfirmDialog>
            </div>
        );
    }
}
