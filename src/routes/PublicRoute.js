import React from 'react';
import { Navigate } from 'react-router-dom';
import { getToken } from '../session/User';

// Login pages: already signed in -> go to that area's home.
export default function PublicRoute({ area, children }) {
    if (getToken(area)) {
        return <Navigate to={area === 'admin' ? '/admin' : '/employee'} replace />;
    } else {
        return children;
    }
}
