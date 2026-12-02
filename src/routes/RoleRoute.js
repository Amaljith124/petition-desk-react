import React from 'react';
import { Navigate } from 'react-router-dom';
import { getUser } from '../session/User';

// Employee pages limited to some roles (e.g. GM only).
export default function RoleRoute({ roles, children }) {
    const user = getUser('employee');
    if (user && roles.includes(user.role)) {
        return children;
    } else {
        return <Navigate to="/employee" replace />;
    }
}
