import React, { useEffect, useState } from 'react';
import {
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    MenuItem,
    TextField
} from '@mui/material';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';
import './formdialog.scss';

// Config-driven form (field shape: constants/data.js adminEntities). mode: 'create' | 'edit'.
// options: { offices: [], roles: [], departments: [] } for select fields. A department list is narrowed to the chosen office.
// onSubmit(values) is called only when the required fields are filled.
export default function FormDialog({ open, title, mode, fields, initial, options, onSubmit, onClose }) {
    const t = Text[defaultLanguage].common;
    const [values, setValues] = useState({});
    const [touched, setTouched] = useState(false);

    useEffect(() => {
        if (open) {
            const start = {};
            fields.forEach((f) => {
                if (initial && initial[f.field] !== undefined && initial[f.field] !== null) {
                    start[f.field] = initial[f.field];
                } else if (f.defaultValue !== undefined) {
                    start[f.field] = f.defaultValue;
                } else {
                    start[f.field] = f.type === 'boolean' ? false : '';
                }
            });
            setValues(start);
            setTouched(false);
        } else {
            // dialog closed: nothing to reset
        }
    }, [open, fields, initial]);

    const visible = fields.filter((f) => !(mode === 'edit' && f.createOnly) && !(mode === 'create' && f.editOnly));

    const isMissing = (f) => {
        const needed = f.required || (mode === 'create' && f.requiredOnCreate);
        const empty = values[f.field] === '' || values[f.field] === undefined || values[f.field] === null;
        return Boolean(needed) && empty;
    };

    const submit = () => {
        setTouched(true);
        if (visible.some(isMissing)) {
            // a required field is empty: the helper text shows which
        } else {
            onSubmit(values);
        }
    };

    const optionsFor = (f) => {
        const list = options && options[f.optionsFrom] ? options[f.optionsFrom] : [];
        const officeId = values.officeId || (initial && initial.officeId);
        if (f.optionsFrom === 'departments' && officeId) {
            return list.filter((o) => o.officeId === officeId);
        } else {
            return list;
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" className="form-dialog">
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <div className="form-dialog-grid">
                    {visible.map((f) => {
                        if (f.type === 'boolean') {
                            return (
                                <FormControlLabel
                                    key={f.field}
                                    label={f.label}
                                    control={
                                        <Checkbox
                                            checked={Boolean(values[f.field])}
                                            onChange={(e) => setValues({ ...values, [f.field]: e.target.checked })}
                                        />
                                    }
                                />
                            );
                        } else if (f.type === 'select') {
                            return (
                                <TextField
                                    key={f.field}
                                    select
                                    size="small"
                                    label={f.label}
                                    value={values[f.field] === undefined ? '' : values[f.field]}
                                    error={touched && isMissing(f)}
                                    helperText={touched && isMissing(f) ? t.required : ''}
                                    onChange={(e) =>
                                        setValues({
                                            ...values,
                                            [f.field]: e.target.value === '' ? '' : Number(e.target.value)
                                        })
                                    }
                                >
                                    {f.optional || !f.required ? <MenuItem value="">—</MenuItem> : null}
                                    {optionsFor(f).map((o) => (
                                        <MenuItem key={o[f.valueKey]} value={o[f.valueKey]}>
                                            {o[f.labelKey]}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            );
                        } else {
                            return (
                                <TextField
                                    key={f.field}
                                    size="small"
                                    label={f.label}
                                    type={
                                        f.type === 'number'
                                            ? 'number'
                                            : f.type === 'password'
                                              ? 'password'
                                              : f.type === 'email'
                                                ? 'email'
                                                : 'text'
                                    }
                                    value={values[f.field] === undefined ? '' : values[f.field]}
                                    autoComplete={f.type === 'password' ? 'new-password' : 'off'}
                                    error={touched && isMissing(f)}
                                    helperText={touched && isMissing(f) ? t.required : ''}
                                    onChange={(e) => setValues({ ...values, [f.field]: e.target.value })}
                                />
                            );
                        }
                    })}
                </div>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{t.cancel}</Button>
                <Button variant="contained" onClick={submit}>
                    {t.save}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
