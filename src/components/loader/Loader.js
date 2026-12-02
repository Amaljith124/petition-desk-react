import React from 'react';
import './loader.scss';

export default function Loader() {
    return (
        <div className="loader-overlay" role="status" aria-label="Loading">
            <div className="loader-ring" />
        </div>
    );
}
