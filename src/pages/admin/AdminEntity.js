import React, { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import {
    adminGetAllRequest,
    adminCreateRequest,
    adminUpdateRequest,
    adminOfficeUploadRequest,
    adminOfficeGetDocumentRequest
} from '../../webservices/Webservice';
import DataTable from '../../components/datatable/DataTable';
import FormDialog from '../../components/formdialog/FormDialog';
import { adminEntities, defaultLanguage } from '../../constants/data';
import { readTextFile } from '../../utils/Common';
import Text from '../../constants/Text';
import './admin.scss';

// Generic admin screen: view, add and edit one entity (offices, departments, roles, employees, statuses, admin-users).
// What each entity shows and asks is configured in constants/data.js adminEntities.
// Select fields load their lists once (offices, roles, departments). Offices also get an "upload document" action.
// Roles screen shows a note: a new role gets no screen access until the backend and menu lists name it.
export default function AdminEntity() {
    const t = Text[defaultLanguage];
    const { entity } = useParams();
    const config = adminEntities[entity];
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const [rows, setRows] = useState([]);
    const [options, setOptions] = useState({ offices: [], roles: [], departments: [] });
    const [dialog, setDialog] = useState(null); // { mode, initial }
    const [docDialog, setDocDialog] = useState(null); // office row
    const [docText, setDocText] = useState('');
    const [docStatus, setDocStatus] = useState('NONE');

    const showError = (error) =>
        notify({
            type: 'ERROR',
            message: error.message ? error.message : error,
            title: error.title ? error.title : 'Error!!!'
        });

    const load = () => {
        showLoader();
        adminGetAllRequest(entity)
            .then((list) => {
                setRows(list ? list : []);
                const needs = config.fields.map((f) => f.optionsFrom).filter(Boolean);
                if (needs.length === 0) {
                    hideLoader();
                } else {
                    Promise.all(
                        ['offices', 'roles', 'departments'].map((name) =>
                            needs.includes(name) ? adminGetAllRequest(name) : Promise.resolve([])
                        )
                    )
                        .then((lists) => {
                            hideLoader();
                            setOptions({ offices: lists[0], roles: lists[1], departments: lists[2] });
                        })
                        .catch((error) => {
                            console.error('[AdminEntity.load] get option lists failed', entity, error);
                            hideLoader();
                            showError(error);
                        });
                }
            })
            .catch((error) => {
                console.error('[AdminEntity.load] get list failed', entity, error);
                hideLoader();
                showError(error);
            });
    };

    useEffect(() => {
        if (config) {
            load();
        } else {
            /* unknown entity: the NotFound state below shows */
        }
    }, [entity]);

    const save = (values) => {
        showLoader();
        const body = dialog.mode === 'edit' ? { ...values, [config.idField]: dialog.initial[config.idField] } : values;
        const request = dialog.mode === 'create' ? adminCreateRequest(entity, body) : adminUpdateRequest(entity, body);
        request
            .then((message) => {
                hideLoader();
                setDialog(null);
                notify({ type: 'SUCCESS', message, title: t.common.saved });
                load();
            })
            .catch((error) => {
                console.error('[AdminEntity.save] save failed', entity, dialog.mode, error);
                hideLoader();
                showError(error);
            });
    };

    // Loads the office's current document so the admin can read it before changing it.
    const openDocument = (office) => {
        showLoader();
        adminOfficeGetDocumentRequest(office.officeId)
            .then((doc) => {
                hideLoader();
                setDocText(doc.documentText || '');
                setDocStatus(doc.documentStatus || 'NONE');
                setDocDialog(office);
            })
            .catch((error) => {
                console.error('[AdminEntity.openDocument] get document failed', office.officeId, error);
                hideLoader();
                showError(error);
            });
    };

    const saveDocument = () => {
        showLoader();
        adminOfficeUploadRequest(docDialog.officeId, docText)
            .then((message) => {
                hideLoader();
                setDocDialog(null);
                setDocText('');
                notify({ type: 'SUCCESS', message, title: t.common.saved });
                load();
            })
            .catch((error) => {
                console.error('[AdminEntity.saveDocument] upload failed', docDialog.officeId, error);
                hideLoader();
                showError(error);
            });
    };

    if (!config) {
        return <p>{t.errors.notFound}</p>;
    } else {
        const columns = [...config.columns];
        if (entity === 'offices') {
            columns.push({
                field: 'doc',
                label: t.admin.uploadDoc,
                render: (r) => (
                    <Button
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            openDocument(r);
                        }}
                    >
                        {t.officeDoc.viewEdit}
                    </Button>
                )
            });
        } else {
            // only offices have an extra action
        }
        return (
            <div>
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                    <h1 className="page-title">{t.admin[config.titleKey]}</h1>
                    {config.canCreate ? (
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => setDialog({ mode: 'create', initial: null })}
                        >
                            {t.admin.newRecord}
                        </Button>
                    ) : null}
                </div>
                {entity === 'roles' ? <p className="page-sub">{t.admin.roleNote}</p> : null}
                <div className="card fade-up">
                    <DataTable
                        columns={columns}
                        rows={rows}
                        rowKey={config.idField}
                        emptyText="—"
                        onRowClick={(r) => setDialog({ mode: 'edit', initial: r })}
                    />
                </div>
                <FormDialog
                    open={Boolean(dialog)}
                    mode={dialog ? dialog.mode : 'create'}
                    title={dialog && dialog.mode === 'edit' ? t.admin.editRecord : t.admin.newRecord}
                    fields={config.fields}
                    initial={dialog ? dialog.initial : null}
                    options={options}
                    onSubmit={save}
                    onClose={() => setDialog(null)}
                />
                <Dialog open={Boolean(docDialog)} onClose={() => setDocDialog(null)} fullWidth maxWidth="md">
                    <DialogTitle>
                        {t.admin.uploadDoc}: {docDialog ? docDialog.name : ''}
                    </DialogTitle>
                    <DialogContent>
                        <p>
                            {t.officeDoc.status}: <strong>{t.officeDoc[docStatus]}</strong>
                        </p>
                        <Button component="label" variant="outlined" sx={{ mb: 2 }}>
                            {t.officeDoc.upload}
                            <input
                                type="file"
                                accept=".txt,.md,text/plain,text/markdown"
                                hidden
                                onChange={(e) => {
                                    const file = e.target.files && e.target.files[0];
                                    if (file) {
                                        readTextFile(file, setDocText, showError);
                                    } else {
                                        /* no file */
                                    }
                                    e.target.value = '';
                                }}
                            />
                        </Button>
                        <TextField
                            fullWidth
                            multiline
                            minRows={10}
                            label={t.officeDoc.paste}
                            value={docText}
                            onChange={(e) => setDocText(e.target.value)}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setDocDialog(null)}>{t.common.cancel}</Button>
                        <Button variant="contained" disabled={!docText.trim()} onClick={saveDocument}>
                            {t.officeDoc.save}
                        </Button>
                    </DialogActions>
                </Dialog>
            </div>
        );
    }
}
