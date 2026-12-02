import React, { useCallback, useContext, useEffect, useState } from 'react';
import { Button, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { adminJobGetAllRequest, adminJobGetSummaryRequest, adminJobGetRequest } from '../../webservices/Webservice';
import DataTable from '../../components/datatable/DataTable';
import { dateToShowOrTime } from '../../utils/Date';
import { defaultLanguage } from '../../constants/data';
import Text from '../../constants/Text';
import './admin.scss';

const STATES = ['created', 'retry', 'active', 'completed', 'failed', 'expired', 'cancelled'];
const STATE_LABEL = {
    created: 'Queued',
    retry: 'Waiting to retry',
    active: 'Running',
    completed: 'Complete',
    failed: 'Failed',
    expired: 'Expired',
    cancelled: 'Cancelled'
};
const AUTO_REFRESH_MS = 5000;

function formatSeconds(value) {
    if (value === null || value === undefined) {
        return '—';
    }
    if (value < 1) {
        return `${Math.round(value * 1000)} ms`;
    }
    if (value < 60) {
        return `${value.toFixed(1)} s`;
    }
    const minutes = Math.floor(value / 60);
    if (minutes < 60) {
        return `${minutes}m ${Math.round(value % 60)}s`;
    }
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function StateChip({ state }) {
    return <span className={`job-state job-state-${state}`}>{STATE_LABEL[state] || state}</span>;
}

// Admin: every pg-boss background job (AI reading, document embedding): state, timing, retries and payload.
export default function AdminJobs() {
    const t = Text[defaultLanguage];
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const [jobs, setJobs] = useState([]);
    const [summary, setSummary] = useState([]);
    const [queueName, setQueueName] = useState('');
    const [state, setState] = useState('');
    const [auto, setAuto] = useState(false);
    const [detail, setDetail] = useState(null);

    const showError = useCallback(
        (error) =>
            notify({
                type: 'ERROR',
                message: error.message ? error.message : error,
                title: error.title ? error.title : 'Error!!!'
            }),
        [notify]
    );

    // quiet = background auto refresh, no loader overlay.
    const load = useCallback(
        (quiet) => {
            if (!quiet) {
                showLoader();
            }
            Promise.all([
                adminJobGetAllRequest({ page: 1, queueName: queueName || null, state: state || null }),
                adminJobGetSummaryRequest()
            ])
                .then(([list, counts]) => {
                    if (!quiet) {
                        hideLoader();
                    }
                    setJobs(list ? list : []);
                    setSummary(counts ? counts : []);
                })
                .catch((error) => {
                    console.error('[AdminJobs.load] get jobs failed', error);
                    if (!quiet) {
                        hideLoader();
                    }
                    showError(error);
                });
        },
        [queueName, state, showLoader, hideLoader, showError]
    );

    useEffect(() => {
        load(false);
    }, [load]);

    useEffect(() => {
        if (!auto) {
            return undefined;
        }
        const timer = setInterval(() => load(true), AUTO_REFRESH_MS);
        return () => clearInterval(timer);
    }, [auto, load]);

    const open = (job) => {
        showLoader();
        adminJobGetRequest(job.jobId)
            .then((data) => {
                hideLoader();
                setDetail(data);
            })
            .catch((error) => {
                console.error('[AdminJobs.open] get job failed', job.jobId, error);
                hideLoader();
                showError(error);
            });
    };

    const queues = Array.from(new Set(summary.map((s) => s.queueName)));
    const countFor = (name, st) =>
        summary.filter((s) => s.queueName === name && s.state === st).reduce((sum, s) => sum + s.total, 0);
    const avgFor = (name) => {
        const row = summary.find((s) => s.queueName === name && s.state === 'completed');
        return row ? row.avgRuntimeSeconds : null;
    };

    const columns = [
        { field: 'jobId', label: 'Job', render: (r) => r.jobId.slice(0, 8) },
        { field: 'queueName', label: 'Queue' },
        { field: 'target', label: 'For', render: (r) => r.target || '—' },
        { field: 'state', label: 'Status', render: (r) => <StateChip state={r.state} /> },
        { field: 'createdOn', label: 'Created', render: (r) => dateToShowOrTime(r.createdOn) },
        { field: 'startedOn', label: 'Started', render: (r) => (r.startedOn ? dateToShowOrTime(r.startedOn) : '—') },
        {
            field: 'completedOn',
            label: 'Finished',
            render: (r) => (r.completedOn ? dateToShowOrTime(r.completedOn) : '—')
        },
        { field: 'waitSeconds', label: 'Wait', render: (r) => formatSeconds(r.waitSeconds) },
        { field: 'runtimeSeconds', label: 'Runtime', render: (r) => formatSeconds(r.runtimeSeconds) },
        { field: 'retryCount', label: 'Retries', render: (r) => `${r.retryCount} / ${r.retryLimit}` }
    ];

    const detailRows = detail
        ? [
              ['Job id', detail.jobId],
              ['Queue', detail.queueName],
              ['Status', STATE_LABEL[detail.state] || detail.state],
              ['Location', detail.archived ? 'Archive (finished long ago)' : 'Live queue'],
              ['Created', detail.createdOn],
              ['Start after', detail.startAfter],
              ['Started', detail.startedOn],
              ['Completed', detail.completedOn],
              ['Wait before start', formatSeconds(detail.waitSeconds)],
              ['Runtime', formatSeconds(detail.runtimeSeconds)],
              ['Retries', `${detail.retryCount} of ${detail.retryLimit} (delay ${detail.retryDelay}s)`],
              ['Priority', detail.priority],
              ['Time allowed to run', detail.expireIn ? `${detail.expireIn.minutes || 0} min` : '—'],
              ['Kept until', detail.keepUntil],
              ['Singleton key', detail.singletonKey || '—']
          ]
        : [];

    return (
        <div>
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <h1 className="page-title">{t.admin.jobs}</h1>
                <div className="row-wrap">
                    <label className="admin-check">
                        <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Auto refresh
                        (5s)
                    </label>
                    <Button onClick={() => load(false)}>{t.common.refresh}</Button>
                </div>
            </div>

            <div className="admin-tiles job-tiles">
                {queues.map((name) => (
                    <div key={name} className="card admin-tile">
                        <strong>{name}</strong>
                        <div className="job-counts">
                            {STATES.filter((st) => countFor(name, st) > 0).map((st) => (
                                <span key={st} className={`job-state job-state-${st}`}>
                                    {countFor(name, st)} {STATE_LABEL[st]}
                                </span>
                            ))}
                        </div>
                        <small className="job-avg">Average runtime: {formatSeconds(avgFor(name))}</small>
                    </div>
                ))}
            </div>

            <div className="row-wrap job-filters">
                <select className="admin-select" value={queueName} onChange={(e) => setQueueName(e.target.value)}>
                    <option value="">All queues</option>
                    {queues.map((name) => (
                        <option key={name} value={name}>
                            {name}
                        </option>
                    ))}
                </select>
                <select className="admin-select" value={state} onChange={(e) => setState(e.target.value)}>
                    <option value="">All statuses</option>
                    {STATES.map((st) => (
                        <option key={st} value={st}>
                            {STATE_LABEL[st]}
                        </option>
                    ))}
                </select>
            </div>

            <div className="card fade-up">
                <DataTable columns={columns} rows={jobs} rowKey="jobId" emptyText="No jobs" onRowClick={open} />
            </div>

            <Dialog open={Boolean(detail)} onClose={() => setDetail(null)} fullWidth maxWidth="md">
                <DialogTitle>{detail ? `${detail.queueName} · ${detail.jobId.slice(0, 8)}` : ''}</DialogTitle>
                <DialogContent>
                    {detail ? (
                        <div>
                            <table className="job-detail-table">
                                <tbody>
                                    {detailRows.map(([label, value]) => (
                                        <tr key={label}>
                                            <th>{label}</th>
                                            <td>
                                                {typeof value === 'string' && /^\d{4}-\d\d-\d\dT/.test(value)
                                                    ? dateToShowOrTime(value)
                                                    : String(value === null || value === undefined ? '—' : value)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <h4>Input data</h4>
                            <pre className="job-json">{JSON.stringify(detail.data, null, 2)}</pre>
                            <h4>Output / error</h4>
                            <pre className="job-json">{JSON.stringify(detail.output, null, 2) || '—'}</pre>
                        </div>
                    ) : null}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDetail(null)}>{t.common.close}</Button>
                </DialogActions>
            </Dialog>
        </div>
    );
}
