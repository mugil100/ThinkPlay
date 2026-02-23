import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

const Draggable = ({ id, children, disabled = false, data = {} }) => {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: id,
        disabled: disabled,
        data: data,
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        cursor: disabled ? 'default' : 'grab',
        opacity: isDragging ? 0.5 : 1,
        touchAction: 'none', // Crucial for touch devices
        position: 'relative',
        zIndex: isDragging ? 999 : 1,
        transition: isDragging ? 'none' : 'transform 0.2s ease', // Smooth return
    };

    return (
        <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
            {children}
        </div>
    );
};

export default Draggable;
