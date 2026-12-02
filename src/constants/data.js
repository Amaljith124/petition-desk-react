import { createTheme } from '@mui/material';
import Colors from './Colors';

// Mirrors the Node server's constants/data.js statusId. Colour is the chip colour of the status.
export const statusCodes = {
    1: { code: 'RECEIVED', color: Colors.info },
    2: { code: 'EXTRACTING', color: Colors.info },
    3: { code: 'EXTRACTION_FAILED', color: Colors.danger },
    4: { code: 'ROUTED', color: Colors.teal600 },
    5: { code: 'ASSIGNED', color: Colors.teal700 },
    6: { code: 'IN_PROGRESS', color: Colors.warn },
    7: { code: 'RETURNED', color: Colors.warn },
    8: { code: 'RESOLVED', color: Colors.ok },
    9: { code: 'REJECTED', color: Colors.danger }
};

// Mirrors the Node server's constants/data.js statusId, used for the dashboard filter chips.
export const statusFilterOptions = [
    { id: null, key: 'all' },
    { id: 3, key: 'extractionFailed' },
    { id: 4, key: 'routed' },
    { id: 5, key: 'assigned' },
    { id: 6, key: 'inProgress' },
    { id: 7, key: 'returned' },
    { id: 8, key: 'resolved' },
    { id: 9, key: 'rejected' }
];

// Mirrors the Node server's constants/data.js urgencies.
export const urgencyColors = { URGENT: Colors.danger, HIGH: Colors.warn, NORMAL: Colors.teal600, LOW: Colors.inkSoft };

// Mirrors the Node server's constants/data.js roles and employeeRoleAccess.
export const roles = { GM: 'GM', HEAD: 'HEAD', DEPUTY: 'DEPUTY', OFFICER: 'OFFICER' };
export const canAssignRoles = ['GM', 'HEAD', 'DEPUTY'];

// Employee menu. roles = who sees the entry.
export const employeeMenu = [
    { key: 'dashboard', path: '/employee', icon: 'Dashboard', roles: ['GM', 'HEAD', 'DEPUTY', 'OFFICER'] },
    { key: 'petitions', path: '/employee/petitions', icon: 'Description', roles: ['GM', 'HEAD', 'DEPUTY', 'OFFICER'] },
    { key: 'employees', path: '/employee/employees', icon: 'Groups', roles: ['GM'] },
    { key: 'chats', path: '/employee/chats', icon: 'Forum', roles: ['GM'] },
    { key: 'officeDocument', path: '/employee/office-document', icon: 'MenuBook', roles: ['GM'] }
];

export const adminMenu = [
    { key: 'dashboard', path: '/admin', icon: 'Dashboard' },
    { key: 'offices', path: '/admin/manage/offices', icon: 'Apartment' },
    { key: 'departments', path: '/admin/manage/departments', icon: 'AccountTree' },
    { key: 'roles', path: '/admin/manage/roles', icon: 'Badge' },
    { key: 'employees', path: '/admin/manage/employees', icon: 'Groups' },
    { key: 'statuses', path: '/admin/manage/statuses', icon: 'Flag' },
    { key: 'adminUsers', path: '/admin/manage/admin-users', icon: 'AdminPanelSettings' },
    { key: 'petitions', path: '/admin/petitions', icon: 'Description' },
    { key: 'sessions', path: '/admin/sessions', icon: 'Forum' },
    { key: 'jobs', path: '/admin/jobs', icon: 'Queue' }
];

// Admin "manage" screens. One config per entity drives AdminEntity.js.
// field.type: text | number | email | password | boolean | select. select.optionsFrom names a loaded list (see AdminEntity).
// editOnly / createOnly hide a field in the other mode.
export const adminEntities = {
    offices: {
        titleKey: 'offices',
        idField: 'officeId',
        canCreate: true,
        columns: [
            { field: 'officeId', label: 'ID' },
            { field: 'name', label: 'Name' },
            { field: 'code', label: 'Code' },
            { field: 'address', label: 'Address' },
            { field: 'documentStatus', label: 'Document' }
        ],
        fields: [
            { field: 'name', label: 'Name', type: 'text', required: true },
            { field: 'code', label: 'Code', type: 'text', required: true },
            { field: 'address', label: 'Address', type: 'text' }
        ]
    },
    departments: {
        titleKey: 'departments',
        idField: 'departmentId',
        canCreate: true,
        columns: [
            { field: 'departmentId', label: 'ID' },
            { field: 'officeId', label: 'Office' },
            { field: 'name', label: 'Name' },
            { field: 'description', label: 'Description' }
        ],
        fields: [
            {
                field: 'officeId',
                label: 'Office',
                type: 'select',
                optionsFrom: 'offices',
                valueKey: 'officeId',
                labelKey: 'name',
                required: true,
                createOnly: true
            },
            { field: 'name', label: 'Name', type: 'text', required: true },
            { field: 'description', label: 'Description', type: 'text' }
        ]
    },
    roles: {
        titleKey: 'roles',
        idField: 'roleId',
        canCreate: true,
        columns: [
            { field: 'roleId', label: 'ID' },
            { field: 'name', label: 'Name' },
            { field: 'level', label: 'Level' },
            { field: 'needsDepartment', label: 'Needs department' }
        ],
        fields: [
            { field: 'name', label: 'Name', type: 'text', required: true },
            { field: 'level', label: 'Level (1 = highest)', type: 'number', required: true },
            { field: 'needsDepartment', label: 'Needs a department', type: 'boolean', defaultValue: true }
        ]
    },
    employees: {
        titleKey: 'employees',
        idField: 'employeeId',
        canCreate: true,
        columns: [
            { field: 'employeeId', label: 'ID' },
            { field: 'name', label: 'Name' },
            { field: 'email', label: 'Email' },
            { field: 'role', label: 'Role' },
            { field: 'officeName', label: 'Office' },
            { field: 'departmentName', label: 'Department' },
            { field: 'isActive', label: 'Active' }
        ],
        fields: [
            { field: 'name', label: 'Name', type: 'text', required: true },
            { field: 'email', label: 'Email', type: 'email', required: true, createOnly: true },
            { field: 'password', label: 'Password (8+ characters)', type: 'password', requiredOnCreate: true },
            { field: 'phone', label: 'Phone', type: 'text' },
            {
                field: 'officeId',
                label: 'Office',
                type: 'select',
                optionsFrom: 'offices',
                valueKey: 'officeId',
                labelKey: 'name',
                required: true,
                createOnly: true
            },
            {
                field: 'roleId',
                label: 'Role',
                type: 'select',
                optionsFrom: 'roles',
                valueKey: 'roleId',
                labelKey: 'name',
                required: true
            },
            {
                field: 'departmentId',
                label: 'Department (not for GM)',
                type: 'select',
                optionsFrom: 'departments',
                valueKey: 'departmentId',
                labelKey: 'name',
                optional: true
            },
            { field: 'isActive', label: 'Active', type: 'boolean', defaultValue: true, editOnly: true }
        ]
    },
    statuses: {
        titleKey: 'statuses',
        idField: 'statusId',
        canCreate: false,
        columns: [
            { field: 'statusId', label: 'ID' },
            { field: 'code', label: 'Code' },
            { field: 'name', label: 'Name' },
            { field: 'isProcessed', label: 'Processed' }
        ],
        fields: [
            { field: 'name', label: 'Name', type: 'text', required: true },
            { field: 'isProcessed', label: 'Counts as processed', type: 'boolean', defaultValue: false }
        ]
    },
    'admin-users': {
        titleKey: 'adminUsers',
        idField: 'adminUserId',
        canCreate: true,
        columns: [
            { field: 'adminUserId', label: 'ID' },
            { field: 'name', label: 'Name' },
            { field: 'email', label: 'Email' },
            { field: 'isActive', label: 'Active' }
        ],
        fields: [
            { field: 'name', label: 'Name', type: 'text', required: true },
            { field: 'email', label: 'Email', type: 'email', required: true, createOnly: true },
            { field: 'password', label: 'Password (8+ characters)', type: 'password', requiredOnCreate: true },
            { field: 'isActive', label: 'Active', type: 'boolean', defaultValue: true, editOnly: true }
        ]
    }
};

export const allowedUploadTypes = ['image/jpeg', 'image/png', 'image/webp']; // mirrors Node allowedUploadTypes
export const maxUploadBytes = 10 * 1024 * 1024; // mirrors Node appConfig.maxUploadBytes
export const decisionActions = { START: 'START', RESOLVE: 'RESOLVE', REJECT: 'REJECT', RETURN: 'RETURN' }; // mirrors Node decisionActions
export const defaultLanguage = 'en';
export const officeStorageKey = 'pd_selected_office';

export const publicTheme = createTheme({
    palette: {
        primary: { main: Colors.teal700 },
        secondary: { main: Colors.teal600 },
        background: { default: Colors.canvas }
    },
    shape: { borderRadius: 12 },
    typography: { fontFamily: "'Inter', system-ui, sans-serif", button: { textTransform: 'none', fontWeight: 600 } }
});

export const adminTheme = createTheme({
    palette: {
        mode: 'dark',
        primary: { main: Colors.adminAmber },
        background: { default: Colors.adminBg, paper: Colors.adminPanel },
        text: { primary: Colors.adminText }
    },
    shape: { borderRadius: 10 },
    typography: { fontFamily: "'Inter', system-ui, sans-serif", button: { textTransform: 'none', fontWeight: 600 } }
});

export const gmEmployeeFields = [
    { field: 'name', label: 'Name', type: 'text', required: true },
    { field: 'email', label: 'Email', type: 'email', required: true, createOnly: true },
    { field: 'password', label: 'Password (8+ characters)', type: 'password', requiredOnCreate: true },
    { field: 'phone', label: 'Phone', type: 'text' },
    {
        field: 'roleId',
        label: 'Role',
        type: 'select',
        optionsFrom: 'roles',
        valueKey: 'roleId',
        labelKey: 'name',
        required: true
    },
    {
        field: 'departmentId',
        label: 'Department',
        type: 'select',
        optionsFrom: 'departments',
        valueKey: 'departmentId',
        labelKey: 'name',
        required: true
    },
    { field: 'isActive', label: 'Active', type: 'boolean', defaultValue: true, editOnly: true }
];
