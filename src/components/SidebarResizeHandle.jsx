import React from 'react';

export default function SidebarResizeHandle({ label, value, min, max, onChange }) {
  const dragRef = React.useRef(null);

  function startResize(event) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { startX: event.clientX, startWidth: value };
  }

  function resize(event) {
    if (!dragRef.current) return;
    const movement = event.clientX - dragRef.current.startX;
    const direction = label === 'Left sidebar width' ? 1 : -1;
    onChange(Math.max(min, Math.min(max, dragRef.current.startWidth + movement * direction)));
  }

  function stopResize() {
    dragRef.current = null;
  }

  function resizeFromKeyboard(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const widthDirection = label === 'Left sidebar width' ? direction : -direction;
    onChange(Math.max(min, Math.min(max, value + widthDirection * 10)));
  }

  return (
    <div
      role="separator"
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      tabIndex={0}
      onPointerDown={startResize}
      onPointerMove={resize}
      onPointerUp={stopResize}
      onPointerCancel={stopResize}
      onKeyDown={resizeFromKeyboard}
      className="relative z-10 w-1.5 cursor-col-resize touch-none bg-[#343348] transition-colors hover:bg-[#8d77c4] focus-visible:bg-lilac focus-visible:outline-none max-[760px]:hidden"
    />
  );
}
