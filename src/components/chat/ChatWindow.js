import React, { useEffect, useRef, useState } from 'react';
import { IconButton, TextField } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';
import './chat.scss';

// Presentational chat. messages: [{ id, text, isSystem }]. onSend(text) and onAttach(file) are handled by the page.
// `busy` shows the typing dots. `attachedName` shows the chip for a staged image.
export default function ChatWindow({ messages, busy, attachedName, onSend, onAttach }) {
    const t = Text[defaultLanguage].chat;
    const [draft, setDraft] = useState('');
    const bottomRef = useRef(null);
    const fileRef = useRef(null);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        } else {
            // not mounted yet
        }
    }, [messages, busy]);

    const submit = () => {
        if (draft.trim() && !busy) {
            onSend(draft.trim());
            setDraft('');
        } else {
            // nothing to send, or an answer is still coming
        }
    };

    return (
        <div className="chat-window">
            <div className="chat-messages">
                {messages.map((m) => (
                    <div key={m.id} className={`chat-bubble ${m.isSystem ? 'chat-bot' : 'chat-me'}`}>
                        {m.text}
                    </div>
                ))}
                {busy ? (
                    <div className="chat-bubble chat-bot chat-typing" aria-label={t.typing}>
                        <i />
                        <i />
                        <i />
                    </div>
                ) : null}
                <div ref={bottomRef} />
            </div>
            {attachedName ? (
                <div className="chat-attached">
                    {t.attached}: {attachedName}
                </div>
            ) : null}
            <div className="chat-input">
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                            onAttach(e.target.files[0]);
                        } else {
                            /* no file chosen */
                        }
                        e.target.value = '';
                    }}
                />
                <IconButton aria-label={t.attach} onClick={() => fileRef.current.click()}>
                    <AttachFileIcon />
                </IconButton>
                <TextField
                    fullWidth
                    size="small"
                    placeholder={t.placeholder}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            submit();
                        } else {
                            /* other key */
                        }
                    }}
                />
                <IconButton color="primary" aria-label={t.send} onClick={submit} disabled={busy}>
                    <SendIcon />
                </IconButton>
            </div>
            <p className="chat-disclaimer">{t.disclaimer}</p>
        </div>
    );
}
