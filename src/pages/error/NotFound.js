import React from 'react';
import { Link } from 'react-router-dom';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';

export default function NotFound() {
    const t = Text[defaultLanguage].errors;
    return (
        <div className="page" style={{ textAlign: 'center' }}>
            <h1>{t.notFound}</h1>
            <p>{t.notFoundText}</p>
            <Link to="/">{t.home}</Link>
        </div>
    );
}
