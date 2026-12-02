import React, { useContext, useEffect, useState } from 'react';
import { Button, TextField } from '@mui/material';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import {
    chatStartRequest,
    chatMessageRequest,
    presignUploadRequest,
    uploadToStorageRequest
} from '../../webservices/Webservice';
import ChatWindow from '../../components/chat/ChatWindow';
import { getSelectedOffice } from '../../utils/Common';
import Text from '../../constants/Text';
import { defaultLanguage, allowedUploadTypes, maxUploadBytes } from '../../constants/data';
import './public.scss';

// Public chatbot. Starts a session (name and email optional), sends each message to the server, shows the reply.
// An attached photo is uploaded to R2 first and its key travels with the next message, so the assistant can read and submit it.
export default function Chat() {
    const t = Text[defaultLanguage].chat;
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const officeId = getSelectedOffice();
    const [session, setSession] = useState(null);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [messages, setMessages] = useState([]);
    const [busy, setBusy] = useState(false);
    const [staged, setStaged] = useState(null); // { cloudKey, fileName }

    const showError = (error) =>
        notify({
            type: 'ERROR',
            message: error.message ? error.message : error,
            title: error.title ? error.title : 'Error!!!'
        });

    useEffect(() => {
        if (!officeId) {
            notify({
                type: 'INFO',
                title: 'Choose your office',
                message: 'Please choose an office on the home page first.'
            });
        } else {
            // office known: the visitor can start
        }
    }, []);

    const start = () => {
        showLoader();
        chatStartRequest(officeId, email || null, name || null)
            .then((data) => {
                hideLoader();
                setSession(data.session);
                setMessages([{ id: 'greeting', text: data.greeting, isSystem: true }]);
            })
            .catch((error) => {
                console.error('[Chat.start] start failed', officeId, error);
                hideLoader();
                showError(error);
            });
    };

    const attach = (file) => {
        if (!allowedUploadTypes.includes(file.type) || file.size > maxUploadBytes) {
            showError({ message: Text[defaultLanguage].submit.wrongType });
        } else {
            showLoader();
            presignUploadRequest(file.type)
                .then((presigned) => {
                    uploadToStorageRequest(presigned.uploadUrl, file)
                        .then(() => {
                            hideLoader();
                            setStaged({ cloudKey: presigned.cloudKey, fileName: file.name });
                        })
                        .catch((error) => {
                            console.error('[Chat.attach] storage upload failed', error);
                            hideLoader();
                            showError(error);
                        });
                })
                .catch((error) => {
                    console.error('[Chat.attach] presign failed', error);
                    hideLoader();
                    showError(error);
                });
        }
    };

    const send = (text) => {
        const cloudKey = staged ? staged.cloudKey : null;
        setMessages((m) => [
            ...m,
            { id: `u${Date.now()}`, text: staged ? `${text}\n   ${staged.fileName}` : text, isSystem: false }
        ]);
        setStaged(null);
        setBusy(true);
        chatMessageRequest(session.sessionId, text, cloudKey)
            .then((data) => {
                setBusy(false);
                setMessages((m) => [...m, { id: `a${Date.now()}`, text: data.reply, isSystem: true }]);
            })
            .catch((error) => {
                console.error('[Chat.send] message failed', session.sessionId, error);
                setBusy(false);
                showError(error);
            });
    };

    if (!session) {
        return (
            <div className="chat-start card fade-up">
                <h2 className="page-title">{t.title}</h2>
                <TextField size="small" label={t.yourName} value={name} onChange={(e) => setName(e.target.value)} />
                <TextField
                    size="small"
                    type="email"
                    label={t.yourEmail}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <Button variant="contained" size="large" disabled={!officeId} onClick={start}>
                    {t.start}
                </Button>
            </div>
        );
    } else {
        return (
            <div className="chat-page fade-up">
                <h2 className="page-title">{t.title}</h2>
                <ChatWindow
                    messages={messages}
                    busy={busy}
                    attachedName={staged ? staged.fileName : ''}
                    onSend={send}
                    onAttach={attach}
                />
            </div>
        );
    }
}
