import React from 'react';
import { IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import './notification.scss';

// Toasts for notify({ type, title, message }). type: SUCCESS | ERROR | INFO.
export default function Notification({ notifications, onClose }) {
    return (
        <div className="notification-stack" aria-live="polite">
            {notifications.map((n) => (
                <div key={n.id} className={`notification-toast notification-${(n.type || 'INFO').toLowerCase()}`}>
                    <div className="notification-text">
                        <strong>{n.title}</strong>
                        <span>{n.message}</span>
                    </div>
                    <IconButton size="small" aria-label="Close" onClick={() => onClose(n.id)}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </div>
            ))}
        </div>
    );
}
