import React, { useContext, useEffect, useState } from 'react';
import { Button, TextField, Chip } from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { gmGetOfficeRequest, gmUploadDocumentRequest } from '../../webservices/Webservice';
import { readTextFile } from '../../utils/Common';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';
import './employee.scss';

// GM only: the office knowledge document. Sections are separated by a line with only ---.
// Saving stores the text and queues embedding generation; the status chip shows QUEUED -> READY (press Refresh).
export default function OfficeDocument() {
    const t = Text[defaultLanguage].officeDoc;
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const [office, setOffice] = useState(null);
    const [text, setText] = useState('');

    const showError = (error) =>
        notify({
            type: 'ERROR',
            message: error.message ? error.message : error,
            title: error.title ? error.title : 'Error!!!'
        });

    const load = () => {
        showLoader();
        gmGetOfficeRequest()
            .then((data) => {
                hideLoader();
                setOffice(data.office);
                setText(data.documentText);
            })
            .catch((error) => {
                console.error('[OfficeDocument.load] get office failed', error);
                hideLoader();
                showError(error);
            });
    };

    useEffect(() => {
        load();
    }, []);

    const pickFile = (event) => {
        const file = event.target.files && event.target.files[0];
        if (file) {
            readTextFile(
                file,
                (content) => setText(content),
                (error) => showError(error)
            );
        } else {
            // no file chosen
        }
        event.target.value = '';
    };

    const save = () => {
        showLoader();
        gmUploadDocumentRequest(text)
            .then((message) => {
                hideLoader();
                notify({ type: 'SUCCESS', message, title: Text[defaultLanguage].common.saved });
                load();
            })
            .catch((error) => {
                console.error('[OfficeDocument.save] upload failed', error);
                hideLoader();
                showError(error);
            });
    };

    return (
        <div className="card fade-up">
            <h1 className="page-title">{t.title}</h1>
            <p className="page-sub">{t.sub}</p>
            {office ? (
                <div className="row-wrap">
                    <span>{t.status}:</span>
                    <Chip
                        label={t[office.documentStatus]}
                        color={
                            office.documentStatus === 'READY'
                                ? 'success'
                                : office.documentStatus === 'FAILED'
                                  ? 'error'
                                  : 'default'
                        }
                    />
                    <Button onClick={load}>{Text[defaultLanguage].common.refresh}</Button>
                </div>
            ) : null}
            <div className="row-wrap" style={{ margin: '14px 0' }}>
                <Button component="label" variant="outlined" startIcon={<UploadFileIcon />}>
                    {t.upload}
                    <input type="file" accept=".txt,.md,text/plain,text/markdown" hidden onChange={pickFile} />
                </Button>
            </div>
            <TextField
                fullWidth
                multiline
                minRows={14}
                label={t.paste}
                value={text}
                onChange={(e) => setText(e.target.value)}
            />
            <Button sx={{ mt: 2 }} variant="contained" disabled={!text.trim()} onClick={save}>
                {t.save}
            </Button>
        </div>
    );
}
