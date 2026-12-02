import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import './datatable.scss';

// columns: [{ field, label, render?(row) }]. rows: array. onRowClick(row) optional. rowKey: field with a unique value.
// Booleans print Yes / No. A row with `emptyText` prop when there are no rows.
export default function DataTable({ columns, rows, rowKey, onRowClick, emptyText }) {
    return (
        <div className="data-table">
            <div className="data-table-scroll">
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            {columns.map((c) => (
                                <TableCell key={c.field}>{c.label}</TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody className="stagger-rows">
                        {rows.map((row) => (
                            <TableRow
                                key={row[rowKey]}
                                hover={Boolean(onRowClick)}
                                onClick={onRowClick ? () => onRowClick(row) : undefined}
                                className={onRowClick ? 'clickable' : ''}
                            >
                                {columns.map((c) => (
                                    <TableCell key={c.field}>
                                        {c.render
                                            ? c.render(row)
                                            : typeof row[c.field] === 'boolean'
                                              ? row[c.field]
                                                  ? 'Yes'
                                                  : 'No'
                                              : row[c.field]}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            {rows.length === 0 ? <p className="data-table-empty">{emptyText}</p> : null}
        </div>
    );
}
