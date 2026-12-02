import React, { createContext, useState, useEffect, useMemo } from 'react';
import { getUser } from '../session/User';

export const UserContext = createContext({ employee: null, admin: null });

// Mirrors the two stored sessions and reacts to sign in / sign out (the 'storage' event from session/User.js).
export const UserProvider = ({ children }) => {
    const [employee, setEmployee] = useState(getUser('employee'));
    const [admin, setAdmin] = useState(getUser('admin'));

    useEffect(() => {
        const sync = () => {
            setEmployee(getUser('employee'));
            setAdmin(getUser('admin'));
        };
        window.addEventListener('storage', sync);
        return () => window.removeEventListener('storage', sync);
    }, []);

    const value = useMemo(() => ({ employee, admin }), [employee, admin]);
    return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
