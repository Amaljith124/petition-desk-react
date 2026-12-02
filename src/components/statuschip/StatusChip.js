import React from 'react';
import { statusCodes } from '../../constants/data';
import './statuschip.scss';
// Coloured pill for a petition status. Colour comes from constants/data.js statusCodes.
export default function StatusChip({ statusId, label }) {
    const colour = statusCodes[statusId] ? statusCodes[statusId].color : '#475569';
    return (
        <span className="status-chip" style={{ '--chip-color': colour }}>
            <i className="status-chip-dot" />
            {label}
        </span>
    );
}
