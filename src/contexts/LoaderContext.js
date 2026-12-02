import React, { createContext, useState, useCallback, useMemo } from 'react';
import Loader from '../components/loader/Loader';

export const LoaderContext = createContext({ showLoader: () => {}, hideLoader: () => {} });

// Counts overlapping loads so the loader stays up until the last one ends.
export const LoaderContextProvider = ({ children }) => {
    const [count, setCount] = useState(0);
    const showLoader = useCallback(() => setCount((c) => c + 1), []);
    const hideLoader = useCallback(() => setCount((c) => (c > 0 ? c - 1 : 0)), []);
    const value = useMemo(() => ({ showLoader, hideLoader }), [showLoader, hideLoader]);
    return (
        <LoaderContext.Provider value={value}>
            {children}
            {count > 0 ? <Loader /> : null}
        </LoaderContext.Provider>
    );
};
