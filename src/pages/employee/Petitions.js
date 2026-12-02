import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Chip } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { getPetitionsRequest } from '../../webservices/Webservice';
import DataTable from '../../components/datatable/DataTable';
import StatusChip from '../../components/statuschip/StatusChip';
import { statusFilterOptions, urgencyColors, defaultLanguage } from '../../constants/data';
import { dateToShow } from '../../utils/Date';
import Text from '../../constants/Text';
import './employee.scss';

// Petition list inside the person's scope (GM: office, HEAD / DEPUTY: department, OFFICER: assigned to them), filtered by status.
export default function Petitions() {
    const t = Text[defaultLanguage];
    const navigate = useNavigate();
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const [rows, setRows] = useState([]);
    const [statusId, setStatusId] = useState(null);

    const load = () => {
        showLoader();
        getPetitionsRequest(statusId, 1)
            .then((data) => {
                hideLoader();
                setRows(data ? data : []);
            })
            .catch((error) => {
                console.error('[Petitions.load] get petitions failed', statusId, error);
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
    }, [statusId]);

    const columns = [
        { field: 'petitionId', label: t.petitions.number },
        { field: 'subject', label: t.petitions.subject, render: (r) => r.subject || '—' },
        { field: 'petitionerName', label: t.petitions.petitioner, render: (r) => r.petitionerName || r.email },
        {
            field: 'departmentName',
            label: t.petitions.department,
            render: (r) => (r.departmentName ? r.departmentName : r.statusId >= 4 ? t.petitions.review : '—')
        },
        {
            field: 'urgency',
            label: t.petitions.urgency,
            render: (r) =>
                r.urgency ? <span style={{ color: urgencyColors[r.urgency], fontWeight: 700 }}>{r.urgency}</span> : '—'
        },
        {
            field: 'statusName',
            label: t.petitions.status,
            render: (r) => <StatusChip statusId={r.statusId} label={r.statusName} />
        },
        {
            field: 'assignedEmployeeName',
            label: t.petitions.assigned,
            render: (r) => r.assignedEmployeeName || t.petitions.unassigned
        },
        { field: 'createdDate', label: t.petitions.received, render: (r) => dateToShow(r.createdDate) }
    ];

    return (
        <div>
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <h1 className="page-title">{t.petitions.title}</h1>
                <Button startIcon={<RefreshIcon />} onClick={load}>
                    {t.common.refresh}
                </Button>
            </div>
            <div className="row-wrap filter-row">
                {statusFilterOptions.map((f) => (
                    <Chip
                        key={f.key}
                        label={t.filters[f.key]}
                        color={statusId === f.id ? 'primary' : 'default'}
                        variant={statusId === f.id ? 'filled' : 'outlined'}
                        onClick={() => setStatusId(f.id)}
                    />
                ))}
            </div>
            <div className="card fade-up">
                <DataTable
                    columns={columns}
                    rows={rows}
                    rowKey="petitionId"
                    emptyText={t.petitions.empty}
                    onRowClick={(r) => navigate(`/employee/petitions/${r.petitionId}`)}
                />
            </div>
        </div>
    );
}
