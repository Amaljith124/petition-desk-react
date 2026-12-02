import { officeStorageKey } from '../constants/data';
// Reads the message of a server or client error for notify().
export const errorMessage = (error) => (error && error.message ? error.message : String(error));

export const openInNewTab = (url) => window.open(url, '_blank', 'noopener,noreferrer');

// Reads a text file chosen in an <input type="file"> and calls onText(text). Uses the browser FileReader callbacks (no try/catch).
export const readTextFile = (file, onText, onError) => {
    const reader = new FileReader();
    reader.onload = () => onText(String(reader.result));
    reader.onerror = () => onError(new Error('The file could not be read.'));
    reader.readAsText(file);
};

export const getSelectedOffice = () => Number(localStorage.getItem(officeStorageKey)) || null;
export const setSelectedOffice = (officeId) => localStorage.setItem(officeStorageKey, String(officeId));
