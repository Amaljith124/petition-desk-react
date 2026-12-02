import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, MenuItem, TextField } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import {
    getOfficesPublicRequest,
    presignUploadRequest,
    uploadToStorageRequest,
    submitPetitionRequest
} from '../../webservices/Webservice';
import ImageUploader from '../../components/uploader/ImageUploader';
import { getSelectedOffice } from '../../utils/Common';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';
import './public.scss';

// Public petition upload. Steps: presign -> PUT the image straight to R2 -> submit the key. The server queues the AI reading.
// The petitioner gets a petition number to track with the same email.
export default function Submit() {
    const t = Text[defaultLanguage].submit;
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const [offices, setOffices] = useState([]);
    const [officeId, setOfficeId] = useState(getSelectedOffice() || '');
    const [email, setEmail] = useState('');
    const [file, setFile] = useState(null);
    const [petitionId, setPetitionId] = useState(null);
    const [touched, setTouched] = useState(false);

    const showError = (error) =>
        notify({
            type: 'ERROR',
            message: error.message ? error.message : error,
            title: error.title ? error.title : 'Error!!!'
        });

    useEffect(() => {
        getOfficesPublicRequest()
            .then((data) => setOffices(data ? data : []))
            .catch((error) => {
                console.error('[Submit.loadOffices] get offices failed', error);
                showError(error);
            });
    }, []);

    const send = () => {
        setTouched(true);
        if (!officeId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !file) {
            // the helper texts show what is missing
        } else {
            showLoader();
            presignUploadRequest(file.type)
                .then((presigned) => {
                    uploadToStorageRequest(presigned.uploadUrl, file)
                        .then(() => {
                            submitPetitionRequest(officeId, presigned.cloudKey, file.type, email)
                                .then((result) => {
                                    hideLoader();
                                    setPetitionId(result.petitionId);
                                })
                                .catch((error) => {
                                    console.error('[Submit.send] submit failed', officeId, error);
                                    hideLoader();
                                    showError(error);
                                });
                        })
                        .catch((error) => {
                            console.error('[Submit.send] storage upload failed', error);
                            hideLoader();
                            showError(error);
                        });
                })
                .catch((error) => {
                    console.error('[Submit.send] presign failed', error);
                    hideLoader();
                    showError(error);
                });
        }
    };

    if (petitionId) {
        return (
            <div className="submit-page submit-done card fade-up">
                <CheckCircleIcon className="done-icon" />
                <h2>{t.done}</h2>
                <p>
                    {t.doneNumber} <strong className="done-number">#{petitionId}</strong>
                </p>
                <p>{t.doneKeep}</p>
                <div className="row-wrap">
                    <Button component={Link} to="/track" variant="contained">
                        {Text[defaultLanguage].home.trackTitle}
                    </Button>
                    <Button
                        onClick={() => {
                            setPetitionId(null);
                            setFile(null);
                        }}
                    >
                        {t.another}
                    </Button>
                </div>
            </div>
        );
    } else {
        return (
            <div className="submit-page card fade-up">
                <h2 className="page-title">{t.title}</h2>
                <p className="page-sub">{t.sub}</p>
                <div className="submit-form">
                    <TextField
                        select
                        size="small"
                        label={t.office}
                        value={officeId}
                        onChange={(e) => setOfficeId(e.target.value)}
                        error={touched && !officeId}
                        helperText={touched && !officeId ? Text[defaultLanguage].common.required : ''}
                    >
                        {offices.map((o) => (
                            <MenuItem key={o.officeId} value={o.officeId}>
                                {o.name}
                            </MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        size="small"
                        type="email"
                        label={t.email}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        error={touched && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)}
                        helperText={t.emailHelp}
                    />
                    <ImageUploader file={file} onChange={setFile} />
                    {touched && !file ? (
                        <span className="field-error">{Text[defaultLanguage].common.required}</span>
                    ) : null}
                    <Button variant="contained" size="large" onClick={send}>
                        {t.send}
                    </Button>
                </div>
            </div>
        );
    }
}
