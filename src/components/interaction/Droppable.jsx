import React from 'react';
import { useDroppable } from '@dnd-kit/core';

const Droppable = ({ id, children, accept = [] }) => {
    const { isOver, setNodeRef } = useDroppable({
        id: id,
        data: { accept },
    });

    const style = {
        backgroundColor: isOver ? 'var(--color-success)' : 'var(--color-bg-main)',
        border: `2px dashed ${isOver ? 'var(--color-primary-dark)' : 'var(--color-primary)'}`,
        borderRadius: 'var(--radius-lg)',
        minWidth: '100px',
        minHeight: '100px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background-color 0.2s ease, border-color 0.2s ease',
        padding: '1rem',
    };

    return (
        <div ref={setNodeRef} style={style}>
            {children}
        </div>
    );
};

export default Droppable;
