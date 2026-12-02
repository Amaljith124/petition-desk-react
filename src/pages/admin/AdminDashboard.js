import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoaderContext } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { adminPetitionGetAllRequest } from '../../webservices/Webservice';
import { adminMenu, defaultLanguage, statusCodes } from '../../constants/data';
import Text from '../../constants/Text';
import './admin.scss';

// Admin home: shortcuts to every manage screen and a count of the latest petitions by status.
// Failed readings are called out because only an admin can run the AI pipeline again.
export default function AdminDashboard() {
    const t = Text[defaultLanguage].admin;
    const { showLoader, hideLoader } = useContext(LoaderContext);
    const notify = useNotification();
    const [petitions, setPetitions] = useState([]);

    useEffect(() => {
        showLoader();
        adminPetitionGetAllRequest({ page: 1 })
            .then((data) => {
                hideLoader();
                setPetitions(data ? data : []);
            })
            .catch((error) => {
                console.error('[AdminDashboard.load] get petitions failed', error);
                hideLoader();
                notify({
                    type: 'ERROR',
                    message: error.message ? error.message : error,
                    title: error.title ? error.title : 'Error!!!'
                });
            });
    }, []);

    const failed = petitions.filter((p) => p.statusId === 3).length;

    return (
        <div>
            <h1 className="page-title">{t.dashboard}</h1>
            {failed > 0 ? (
                <div className="admin-alert fade-up">
                    {failed} petition(s) failed to be read. <Link to="/admin/petitions">{t.petitions}</Link>{' '}
                </div>
            ) : null}
            <div className="admin-tiles stagger">
                {adminMenu
                    .filter((m) => m.key !== 'dashboard')
                    .map((m) => (
                        <Link key={m.key} to={m.path} className="admin-tile card">
                            <strong>{t[m.key]}</strong>
                        </Link>
                    ))}
            </div>
            <h2 className="section-title">Latest petitions by status</h2>
            <div className="admin-tiles stagger">
                {Object.keys(statusCodes).map((id) => (
                    <div key={id} className="admin-tile card">
                        <span className="admin-count">{petitions.filter((p) => String(p.statusId) === id).length}</span>
                        {statusCodes[id].code}
                    </div>
                ))}
            </div>
        </div>
    );
}
