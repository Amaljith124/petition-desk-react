import axios from 'axios';
import Config from '../config/Config';
import { getToken, getRefreshToken, setNewSession, removeUserSession } from '../session/User';
const requestMethod = { post: 'POST', get: 'GET' };
const baseUrl = `${Config.serverUrl}/api/`;

const relativeUrl = {
    // general (public)
    getOfficesPublic: 'general/office/get-all',
    presignUpload: 'general/upload/presign',
    submitPetition: 'general/petition/submit',
    trackPetition: 'general/petition/track',
    trackPetitionsByEmail: 'general/petition/track-by-email',
    chatStart: 'general/chat/start',
    chatMessage: 'general/chat/message',
    // employee
    employeeLogin: 'employee/login',
    employeeRefresh: 'employee/refresh',
    getPetitions: 'employee/petition/get-all',
    getPetitionCounts: 'employee/petition/get-counts',
    getPetition: 'employee/petition/get',
    decidePetition: 'employee/petition/decide',
    getTeamEmployees: 'employee/team/get-employees',
    getTeamDepartments: 'employee/team/get-departments',
    assignPetition: 'employee/team/assign',
    reroutePetition: 'employee/team/reroute',
    gmGetEmployees: 'employee/gm/employee/get-all',
    gmCreateEmployee: 'employee/gm/employee/create',
    gmUpdateEmployee: 'employee/gm/employee/update',
    gmGetSessions: 'employee/gm/session/get-all',
    gmGetSessionLogs: 'employee/gm/session/get-logs',
    gmGetOffice: 'employee/gm/office/get',
    gmUploadDocument: 'employee/gm/office/upload-document',
    // admin
    adminLogin: 'admin/login',
    adminRefresh: 'admin/refresh',
    adminOfficeGetAll: 'admin/office/get-all',
    adminOfficeCreate: 'admin/office/create',
    adminOfficeUpdate: 'admin/office/update',
    adminOfficeUpload: 'admin/office/upload-document',
    adminOfficeGetDocument: 'admin/office/get-document',
    adminDepartmentGetAll: 'admin/department/get-all',
    adminDepartmentCreate: 'admin/department/create',
    adminDepartmentUpdate: 'admin/department/update',
    adminRoleGetAll: 'admin/role/get-all',
    adminRoleCreate: 'admin/role/create',
    adminRoleUpdate: 'admin/role/update',
    adminEmployeeGetAll: 'admin/employee/get-all',
    adminEmployeeCreate: 'admin/employee/create',
    adminEmployeeUpdate: 'admin/employee/update',
    adminStatusGetAll: 'admin/status/get-all',
    adminStatusUpdate: 'admin/status/update',
    adminUserGetAll: 'admin/admin-user/get-all',
    adminUserCreate: 'admin/admin-user/create',
    adminUserUpdate: 'admin/admin-user/update',
    adminPetitionGetAll: 'admin/petition/get-all',
    adminPetitionGet: 'admin/petition/get',
    adminPetitionRequeue: 'admin/petition/requeue',
    adminSessionGetAll: 'admin/session/get-all',
    adminSessionGetLogs: 'admin/session/get-logs',
    adminJobGetAll: 'admin/job/get-all',
    adminJobGetSummary: 'admin/job/get-summary',
    adminJobGet: 'admin/job/get'
};

const refreshPath = { employee: relativeUrl.employeeRefresh, admin: relativeUrl.adminRefresh };

// One HTTP call. Resolves the server's { result, status, data?, message? }; rejects with the server's error body.
const send = (method, path, data, token) => {
    return new Promise(function (resolve, reject) {
        const options = { method, url: baseUrl + path, headers: { 'Content-Type': 'application/json' } };
        if (token) {
            options.headers.Authorization = `Bearer ${token}`;
        } else {
            // public call: no auth header
        }
        if (method === requestMethod.get) {
            options.params = data;
        } else {
            options.data = data;
        }
        axios(options)
            .then(function (response) {
                resolve(response.data);
            })
            .catch(function (err) {
                if (err.response && err.response.data) {
                    reject({ ...err.response.data, httpStatus: err.response.status });
                } else {
                    reject({ message: 'Some Unknown Error', errorDetail: err });
                }
            });
    });
};

const makeRequest = (method, path, data, area) => {
    return new Promise(function (resolve, reject) {
        send(method, path, data, area ? getToken(area) : null)
            .then(function (response) {
                resolve(response);
            })
            .catch(function (error) {
                if (area && error.httpStatus === 401 && getRefreshToken(area)) {
                    // the access token expired: refresh once, then retry once
                    send(
                        requestMethod.post,
                        refreshPath[area],
                        { refreshToken: getRefreshToken(area), accessToken: getToken(area) },
                        null
                    )
                        .then(function (refreshed) {
                            setNewSession(area, refreshed.data.accessToken, refreshed.data.refreshToken);
                            send(method, path, data, refreshed.data.accessToken)
                                .then(function (response) {
                                    resolve(response);
                                })
                                .catch(function (retryError) {
                                    console.error(
                                        '[Webservice.makeRequest] retry after refresh failed',
                                        path,
                                        retryError.message
                                    );
                                    reject(retryError);
                                });
                        })
                        .catch(function (refreshError) {
                            console.error('[Webservice.makeRequest] token refresh failed', path, refreshError.message);
                            removeUserSession(area);
                            reject(refreshError);
                        });
                } else if (area && error.httpStatus === 401) {
                    removeUserSession(area);
                    reject(error);
                } else {
                    reject(error);
                }
            });
    });
};

// Each exported function resolves response.data (or response.message for change actions), like CLAUDE.md §2.4.
const dataRequest = (path, body, area, logName) => {
    return new Promise(function (resolve, reject) {
        makeRequest(requestMethod.post, path, body, area)
            .then(function (response) {
                resolve(response.data);
            })
            .catch(function (err) {
                console.error(`[Webservice.${logName}] request failed`, err);
                reject(err);
            });
    });
};

const messageRequest = (path, body, area, logName) => {
    return new Promise(function (resolve, reject) {
        makeRequest(requestMethod.post, path, body, area)
            .then(function (response) {
                resolve(response.message);
            })
            .catch(function (err) {
                console.error(`[Webservice.${logName}] request failed`, err);
                reject(err);
            });
    });
};

// ---- public ----
export const getOfficesPublicRequest = () =>
    dataRequest(relativeUrl.getOfficesPublic, {}, null, 'getOfficesPublicRequest');
export const presignUploadRequest = (contentType) =>
    dataRequest(relativeUrl.presignUpload, { contentType }, null, 'presignUploadRequest');
export const submitPetitionRequest = (officeId, cloudKey, contentType, email) =>
    dataRequest(relativeUrl.submitPetition, { officeId, cloudKey, contentType, email }, null, 'submitPetitionRequest');
export const trackPetitionRequest = (petitionId, email) =>
    dataRequest(relativeUrl.trackPetition, { petitionId, email }, null, 'trackPetitionRequest');
export const chatStartRequest = (officeId, email, name) =>
    dataRequest(relativeUrl.chatStart, { officeId, email, name }, null, 'chatStartRequest');
export const chatMessageRequest = (sessionId, message, cloudKey) =>
    dataRequest(relativeUrl.chatMessage, { sessionId, message, cloudKey }, null, 'chatMessageRequest');

// Straight to R2 with the presigned url. No auth header and not our server, so it does not use makeRequest.
export const uploadToStorageRequest = (uploadUrl, file) => {
    return new Promise(function (resolve, reject) {
        axios
            .put(uploadUrl, file, { headers: { 'Content-Type': file.type } })
            .then(function () {
                resolve();
            })
            .catch(function (err) {
                console.error('[Webservice.uploadToStorageRequest] upload failed', err.message);
                reject({ message: 'The image could not be uploaded. Please try again.' });
            });
    });
};

// ---- employee ----
export const employeeLoginRequest = (email, password) =>
    dataRequest(relativeUrl.employeeLogin, { email, password }, null, 'employeeLoginRequest');
export const getPetitionsRequest = (statusId, page) =>
    dataRequest(relativeUrl.getPetitions, { statusId, page }, 'employee', 'getPetitionsRequest');
export const getPetitionCountsRequest = () =>
    dataRequest(relativeUrl.getPetitionCounts, {}, 'employee', 'getPetitionCountsRequest');
export const getPetitionRequest = (petitionId) =>
    dataRequest(relativeUrl.getPetition, { petitionId }, 'employee', 'getPetitionRequest');
export const decidePetitionRequest = (petitionId, action, note) =>
    messageRequest(relativeUrl.decidePetition, { petitionId, action, note }, 'employee', 'decidePetitionRequest');
export const getTeamEmployeesRequest = (departmentId) =>
    dataRequest(relativeUrl.getTeamEmployees, { departmentId }, 'employee', 'getTeamEmployeesRequest');
export const getTeamDepartmentsRequest = () =>
    dataRequest(relativeUrl.getTeamDepartments, {}, 'employee', 'getTeamDepartmentsRequest');
export const assignPetitionRequest = (petitionId, employeeId) =>
    messageRequest(relativeUrl.assignPetition, { petitionId, employeeId }, 'employee', 'assignPetitionRequest');
export const reroutePetitionRequest = (petitionId, departmentId) =>
    messageRequest(relativeUrl.reroutePetition, { petitionId, departmentId }, 'employee', 'reroutePetitionRequest');
export const gmGetEmployeesRequest = () =>
    dataRequest(relativeUrl.gmGetEmployees, {}, 'employee', 'gmGetEmployeesRequest');
export const gmCreateEmployeeRequest = (form) =>
    messageRequest(relativeUrl.gmCreateEmployee, form, 'employee', 'gmCreateEmployeeRequest');
export const gmUpdateEmployeeRequest = (form) =>
    messageRequest(relativeUrl.gmUpdateEmployee, form, 'employee', 'gmUpdateEmployeeRequest');
export const gmGetSessionsRequest = (page) =>
    dataRequest(relativeUrl.gmGetSessions, { page }, 'employee', 'gmGetSessionsRequest');
export const gmGetSessionLogsRequest = (sessionId) =>
    dataRequest(relativeUrl.gmGetSessionLogs, { sessionId }, 'employee', 'gmGetSessionLogsRequest');
export const gmGetOfficeRequest = () => dataRequest(relativeUrl.gmGetOffice, {}, 'employee', 'gmGetOfficeRequest');
export const gmUploadDocumentRequest = (documentText) =>
    messageRequest(relativeUrl.gmUploadDocument, { documentText }, 'employee', 'gmUploadDocumentRequest');

// entity key (route param) -> the keys of its three endpoints in relativeUrl
const adminPaths = {
    offices: { getAll: 'adminOfficeGetAll', create: 'adminOfficeCreate', update: 'adminOfficeUpdate' },
    departments: { getAll: 'adminDepartmentGetAll', create: 'adminDepartmentCreate', update: 'adminDepartmentUpdate' },
    roles: { getAll: 'adminRoleGetAll', create: 'adminRoleCreate', update: 'adminRoleUpdate' },
    employees: { getAll: 'adminEmployeeGetAll', create: 'adminEmployeeCreate', update: 'adminEmployeeUpdate' },
    statuses: { getAll: 'adminStatusGetAll', create: null, update: 'adminStatusUpdate' },
    'admin-users': { getAll: 'adminUserGetAll', create: 'adminUserCreate', update: 'adminUserUpdate' }
};

// ---- admin ----
export const adminLoginRequest = (email, password) =>
    dataRequest(relativeUrl.adminLogin, { email, password }, null, 'adminLoginRequest');
export const adminGetAllRequest = (entity, filters) =>
    dataRequest(relativeUrl[adminPaths[entity].getAll], filters || {}, 'admin', `adminGetAllRequest(${entity})`);
export const adminCreateRequest = (entity, form) =>
    messageRequest(relativeUrl[adminPaths[entity].create], form, 'admin', `adminCreateRequest(${entity})`);
export const adminUpdateRequest = (entity, form) =>
    messageRequest(relativeUrl[adminPaths[entity].update], form, 'admin', `adminUpdateRequest(${entity})`);
export const adminOfficeUploadRequest = (officeId, documentText) =>
    messageRequest(relativeUrl.adminOfficeUpload, { officeId, documentText }, 'admin', 'adminOfficeUploadRequest');
export const adminPetitionGetAllRequest = (filters) =>
    dataRequest(relativeUrl.adminPetitionGetAll, filters, 'admin', 'adminPetitionGetAllRequest');
export const adminPetitionGetRequest = (petitionId) =>
    dataRequest(relativeUrl.adminPetitionGet, { petitionId }, 'admin', 'adminPetitionGetRequest');
export const adminPetitionRequeueRequest = (petitionId) =>
    messageRequest(relativeUrl.adminPetitionRequeue, { petitionId }, 'admin', 'adminPetitionRequeueRequest');
export const adminSessionGetAllRequest = (filters) =>
    dataRequest(relativeUrl.adminSessionGetAll, filters, 'admin', 'adminSessionGetAllRequest');
export const adminSessionGetLogsRequest = (sessionId) =>
    dataRequest(relativeUrl.adminSessionGetLogs, { sessionId }, 'admin', 'adminSessionGetLogsRequest');

export const getServerUrl = () => Config.serverUrl;
export const adminJobGetAllRequest = (filters) =>
    dataRequest(relativeUrl.adminJobGetAll, filters, 'admin', 'adminJobGetAllRequest');
export const adminJobGetSummaryRequest = () =>
    dataRequest(relativeUrl.adminJobGetSummary, {}, 'admin', 'adminJobGetSummaryRequest');
export const adminJobGetRequest = (jobId) => dataRequest(relativeUrl.adminJobGet, { jobId }, 'admin', 'adminJobGetRequest');
export const trackPetitionsByEmailRequest = (email) =>
    dataRequest(relativeUrl.trackPetitionsByEmail, { email }, null, 'trackPetitionsByEmailRequest');
export const adminOfficeGetDocumentRequest = (officeId) =>
    dataRequest(relativeUrl.adminOfficeGetDocument, { officeId }, 'admin', 'adminOfficeGetDocumentRequest');
