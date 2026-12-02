import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { v4 as uuid } from 'uuid';
import Notification from '../components/notification/Notification';

const NotificationContext = createContext(null);

const reducer = (state, action) => {
    if (action.type === 'ADD') {
        return [...state, { ...action.payload }];
    } else if (action.type === 'REMOVE') {
        return state.filter((n) => n.id !== action.id);
    } else {
        return state;
    }
};

export const NotificationProvider = ({ children }) => {
    const [notifications, dispatch] = useReducer(reducer, []);
    // notify({ type: 'SUCCESS' | 'ERROR' | 'INFO', title, message })
    const notify = useCallback((payload) => {
        const id = uuid();
        dispatch({ type: 'ADD', payload: { id, ...payload } });
        setTimeout(() => dispatch({ type: 'REMOVE', id }), 5000);
    }, []);
    return (
        <NotificationContext.Provider value={notify}>
            {children}
            <Notification notifications={notifications} onClose={(id) => dispatch({ type: 'REMOVE', id })} />
        </NotificationContext.Provider>
    );
};

export const useNotification = () => useContext(NotificationContext);
