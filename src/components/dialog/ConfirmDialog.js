import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';
import './dialog.scss';

// In-page confirmation for final or destructive actions (never window.confirm). children = optional extra content (e.g. a note box).
export default function ConfirmDialog({ open, title, message, confirmLabel, color, onConfirm, onCancel, children }) {
    const t = Text[defaultLanguage].common;
    return (
        <Dialog open={open} onClose={onCancel} className="confirm-dialog" fullWidth maxWidth="xs">
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <p className="confirm-message">{message}</p>
                {children}
            </DialogContent>
            <DialogActions>
                <Button onClick={onCancel}>{t.cancel}</Button>
                <Button variant="contained" color={color || 'primary'} onClick={onConfirm}>
                    {confirmLabel || t.yes}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
