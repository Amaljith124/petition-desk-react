import React, { useContext, useEffect, useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import {
    adminPetitionGetAllRequest,
    adminPetitionGetRequest,
    adminPetitionRequeueRequest
} from '../../webservices/Webservice';
import DataTable from '../../components/datatable/DataTable';
import StatusChip from '../../components/statuschip/StatusChip';
import ConfirmDialog from '../../components/dialog/ConfirmDialog';
import { dateToShow, dateToShowOrTime } from '../../utils/Date';
import { defaultLanguage } from '../../constants/data';
import Text from '../../constants/Text';
import './admin.scss';

// Admin: every petition of every office. Open one to see the image, history and AI result.
// "Run AI again" re-queues extraction and routing (for failed reads or a wrong result); it asks first.
export default function AdminPetitions() {
    const t = Text[defaultLanguage];
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const [rows, setRows] = useState([]);
    const [detail, setDetail] = useState(null);
    const [requeueId, setRequeueId] = useState(null);

    const showError = (error) =>
        notify({
            type: 'ERROR',
            message: error.message ? error.message : error,
            title: error.title ? error.title : 'Error!!!'
        });

    const load = () => {
        showLoader();
        adminPetitionGetAllRequest({ page: 1 })
            .then((data) => {
                hideLoader();
                setRows(data ? data : []);
            })
            .catch((error) => {
                console.error('[AdminPetitions.load] get petitions failed', error);
                hideLoader();
                showError(error);
            });
    };

    useEffect(() => {
        load();
    }, []);

    const open = (row) => {
        showLoader();
        adminPetitionGetRequest(row.petitionId)
            .then((data) => {
                hideLoader();
                setDetail(data);
            })
            .catch((error) => {
                console.error('[AdminPetitions.open] get petition failed', row.petitionId, error);
                hideLoader();
                showError(error);
            });
    };

    const requeue = () => {
        showLoader();
        adminPetitionRequeueRequest(requeueId)
            .then((message) => {
                hideLoader();
                setRequeueId(null);
                notify({ type: 'SUCCESS', message, title: t.common.saved });
                load();
            })
            .catch((error) => {
                console.error('[AdminPetitions.requeue] requeue failed', requeueId, error);
                hideLoader();
                showError(error);
            });
    };

    const columns = [
        { field: 'petitionId', label: '#' },
        { field: 'officeId', label: 'Office' },
        { field: 'email', label: 'Email' },
        { field: 'subject', label: t.petitions.subject, render: (r) => r.subject || '—' },
        { field: 'departmentName', label: t.petitions.department, render: (r) => r.departmentName || '—' },
        {
            field: 'statusName',
            label: t.petitions.status,
            render: (r) => <StatusChip statusId={r.statusId} label={r.statusName} />
        },
        { field: 'createdDate', label: t.petitions.received, render: (r) => dateToShow(r.createdDate) },
        {
            field: 'act',
            label: t.common.actions,
            render: (r) => (
                <Button
                    size="small"
                    onClick={(e) => {
                        e.stopPropagation();
                        setRequeueId(r.petitionId);
                    }}
                >
                    {t.admin.requeue}
                </Button>
            )
        }
    ];

    return (
        <div>
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <h1 className="page-title">{t.admin.petitions}</h1>
                <Button onClick={load}>{t.common.refresh}</Button>
            </div>
            <div className="card fade-up">
                <DataTable
                    columns={columns}
                    rows={rows}
                    rowKey="petitionId"
                    emptyText={t.petitions.empty}
                    onRowClick={open}
                />
            </div>

            <Dialog open={Boolean(detail)} onClose={() => setDetail(null)} fullWidth maxWidth="md">
                <DialogTitle>
                    {detail ? `#${detail.petition.petitionId} ${detail.petition.subject || ''}` : ''}
                </DialogTitle>
                <DialogContent>
                    {detail ? (
                        <div className="admin-detail">
                            <img src={detail.imageUrl} alt="Petition" />
                            <div>
                                <p className="petition-text">{detail.petition.bodyText || t.detail.notReady}</p>
                                <p>
                                    <strong>{t.detail.summary}:</strong> {detail.petition.summary || '—'}
                                </p>
                                <p>
                                    <strong>{t.detail.reasoning}:</strong> {detail.petition.reasoning || '—'}
                                </p>
                                <h4>{t.detail.history}</h4>
                                {detail.history.map((h) => (
                                    <p key={h.historyId}>
                                        <strong>{h.action}</strong> · {h.employeeName} ·{' '}
                                        {dateToShowOrTime(h.createdDate)}
                                        {h.note ? ` — ${h.note}` : ''}
                                    </p>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDetail(null)}>{t.common.close}</Button>
                </DialogActions>
            </Dialog>

            <ConfirmDialog
                open={Boolean(requeueId)}
                title={t.admin.requeue}
                message={`Run the AI reading and routing again for petition #${requeueId}. Its status goes back to Received.`}
                confirmLabel={t.admin.requeue}
                onConfirm={requeue}
                onCancel={() => setRequeueId(null)}
            />
        </div>
    );
}
