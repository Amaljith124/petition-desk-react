import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import {
    gmGetEmployeesRequest,
    gmCreateEmployeeRequest,
    gmUpdateEmployeeRequest,
    getTeamDepartmentsRequest
} from '../../webservices/Webservice';
import DataTable from '../../components/datatable/DataTable';
import FormDialog from '../../components/formdialog/FormDialog';
import { gmEmployeeFields, defaultLanguage } from '../../constants/data';
import Text from '../../constants/Text';
import './employee.scss';

// GM only: create and edit the employees of the GM's own office. A GM has no department; every other role needs one.
// The server refuses creating or promoting another GM.
export default function Employees() {
    const t = Text[defaultLanguage];
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const [employees, setEmployees] = useState([]);
    const [roles, setRoles] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [dialog, setDialog] = useState(null); // { mode, initial }

    const showError = (error) =>
        notify({
            type: 'ERROR',
            message: error.message ? error.message : error,
            title: error.title ? error.title : 'Error!!!'
        });

    const load = () => {
        showLoader();
        gmGetEmployeesRequest()
            .then((data) => {
                setEmployees(data.employees);
                setRoles(data.roles.filter((r) => r.name !== 'GM'));
                getTeamDepartmentsRequest()
                    .then((deps) => {
                        hideLoader();
                        setDepartments(deps ? deps : []);
                    })
                    .catch((error) => {
                        console.error('[Employees.load] get departments failed', error);
                        hideLoader();
                        showError(error);
                    });
            })
            .catch((error) => {
                console.error('[Employees.load] get employees failed', error);
                hideLoader();
                showError(error);
            });
    };

    useEffect(() => {
        load();
    }, []);

    const save = (values) => {
        showLoader();
        const request =
            dialog.mode === 'create'
                ? gmCreateEmployeeRequest(values)
                : gmUpdateEmployeeRequest({ ...values, employeeId: dialog.initial.employeeId });
        request
            .then((message) => {
                hideLoader();
                setDialog(null);
                notify({ type: 'SUCCESS', message, title: t.common.saved });
                load();
            })
            .catch((error) => {
                console.error('[Employees.save] save failed', dialog.mode, error);
                hideLoader();
                showError(error);
            });
    };

    const columns = [
        { field: 'name', label: t.employees.name },
        { field: 'email', label: t.employees.email },
        { field: 'role', label: t.employees.role },
        { field: 'departmentName', label: t.employees.department, render: (r) => r.departmentName || '—' },
        { field: 'isActive', label: t.employees.active }
    ];

    return (
        <div>
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <h1 className="page-title">{t.employees.title}</h1>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setDialog({ mode: 'create', initial: null })}
                >
                    {t.employees.add}
                </Button>
            </div>
            <div className="card fade-up">
                <DataTable
                    columns={columns}
                    rows={employees}
                    rowKey="employeeId"
                    emptyText="—"
                    onRowClick={(r) => setDialog({ mode: 'edit', initial: r })}
                />
            </div>
            <FormDialog
                open={Boolean(dialog)}
                mode={dialog ? dialog.mode : 'create'}
                title={dialog && dialog.mode === 'edit' ? t.common.edit : t.employees.add}
                fields={gmEmployeeFields}
                initial={dialog ? dialog.initial : null}
                options={{ roles, departments }}
                onSubmit={save}
                onClose={() => setDialog(null)}
            />
        </div>
    );
}
