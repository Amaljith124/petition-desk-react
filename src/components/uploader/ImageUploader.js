import React, { useRef, useState, useEffect } from 'react';
import { Button } from '@mui/material';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import Text from '../../constants/Text';
import { defaultLanguage, allowedUploadTypes, maxUploadBytes } from '../../constants/data';
import { useNotification } from '../../contexts/NotificationContext';
import './uploader.scss';

// Picks an image (camera on phones) and shows a preview. Reports the File to the parent; uploading is the parent's job.
// Validation (type and size) happens here so the person gets the message at once.
export default function ImageUploader({ file, onChange }) {
    const t = Text[defaultLanguage].submit;
    const notify = useNotification();
    const inputRef = useRef(null);
    const [preview, setPreview] = useState('');

    useEffect(() => {
        if (file) {
            const url = URL.createObjectURL(file);
            setPreview(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setPreview('');
            return undefined;
        }
    }, [file]);

    const handlePick = (event) => {
        const picked = event.target.files && event.target.files[0];
        if (!picked) {
            // dialog closed without a file: keep what we have
        } else if (!allowedUploadTypes.includes(picked.type)) {
            notify({ type: 'ERROR', title: Text[defaultLanguage].common.error, message: t.wrongType });
        } else if (picked.size > maxUploadBytes) {
            notify({ type: 'ERROR', title: Text[defaultLanguage].common.error, message: t.tooBig });
        } else {
            onChange(picked);
        }
        event.target.value = '';
    };

    return (
        <div className={`image-uploader ${file ? 'has-file' : ''}`}>
            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                hidden
                onChange={handlePick}
            />
            {preview ? (
                <img className="image-uploader-preview" src={preview} alt="Petition preview" />
            ) : (
                <button type="button" className="image-uploader-drop" onClick={() => inputRef.current.click()}>
                    <PhotoCameraIcon fontSize="large" />
                    <span>{t.choose}</span>
                </button>
            )}
            {file ? <Button onClick={() => inputRef.current.click()}>{t.change}</Button> : null}
        </div>
    );
}
