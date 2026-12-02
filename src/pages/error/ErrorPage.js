import React from 'react';
import { Link } from 'react-router-dom';
import Text from '../../constants/Text';
import { defaultLanguage } from '../../constants/data';

// Shown for unexpected failures (CLAUDE.md §2.2). Public link pages with a bad token would also land here.
export default function ErrorPage() {
    const t = Text[defaultLanguage].errors;
    return (
        <div className="page" style={{ textAlign: 'center' }}>
            <h1>{t.generic}</h1>
            <Link to="/">{t.home}</Link>
        </div>
    );
}
