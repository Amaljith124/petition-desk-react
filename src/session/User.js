// Tokens and user per area in localStorage. area is 'employee' or 'admin'.
const key = (area, name) => `pd_${area}_${name}`;

export const getUser = (area) => {
    const raw = localStorage.getItem(key(area, 'user'));
    if (raw) {
        return JSON.parse(raw);
    } else {
        return null;
    }
};

export const getToken = (area) => localStorage.getItem(key(area, 'token'));
export const getRefreshToken = (area) => localStorage.getItem(key(area, 'refresh'));

export const setUserSession = (area, token, refreshToken, user) => {
    localStorage.setItem(key(area, 'token'), token);
    localStorage.setItem(key(area, 'refresh'), refreshToken);
    localStorage.setItem(key(area, 'user'), JSON.stringify(user));
    window.dispatchEvent(new Event('storage'));
};

// after a refresh only the tokens change
export const setNewSession = (area, token, refreshToken) => {
    localStorage.setItem(key(area, 'token'), token);
    localStorage.setItem(key(area, 'refresh'), refreshToken);
};

export const removeUserSession = (area) => {
    localStorage.removeItem(key(area, 'token'));
    localStorage.removeItem(key(area, 'refresh'));
    localStorage.removeItem(key(area, 'user'));
    window.dispatchEvent(new Event('storage'));
};
