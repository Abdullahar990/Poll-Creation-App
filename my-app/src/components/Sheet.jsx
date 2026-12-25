import { useId, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';

// A modal <dialog>: the browser traps focus in it. It is open for as long as it is mounted.
export default function Sheet({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();
  const closing = useRef(false);
  // Only a press that begins outside closes: selecting text may end outside, and the sheet has a rim.
  const outside = useRef(false);
  // Once only: Chrome can fire both `cancel` and `close` for one Esc.
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    onClose();
  };

  useLayoutEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    closing.current = false;
    dialog.showModal();
    // On the title, so a screen reader says where you are and no button gets a ring after a click.
    dialog.querySelector('h2').focus();
    return () => {
      dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={ref} className="sheet glass" data-refract aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClose={(e) => { if (!e.currentTarget.open && e.currentTarget.isConnected) close(); }}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        outside.current = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      }}
      onClick={(e) => { if (outside.current && e.target === e.currentTarget) close(); }}>
      <div className="sheet-scroll">
        <div className="sheet-head">
          <h2 id={titleId} tabIndex={-1}>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={close}><X className="icon" aria-hidden="true" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
