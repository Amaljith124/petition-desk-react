import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getToken } from '../session/User';

// area 'employee' or 'admin'. No token -> that area's login page.
export default function PrivateRoute({ area }) {
    if (getToken(area)) {
        return <Outlet />;
    } else {
        return <Navigate to={area === 'admin' ? '/admin/login' : '/employee/login'} replace />;
    }
}
