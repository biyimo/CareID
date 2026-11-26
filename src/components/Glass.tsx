import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronDown } from './Icons';

/** Frosted-glass pop-up built on the native <dialog>, so focus, Esc and screen readers work out of the box. */
export function GlassDialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      d.querySelector<HTMLElement>('.glass')?.scrollTo({ top: 0 });
    }
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={title ? titleId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open ? (
        <div className="glass">
          {title ? <h3 id={titleId}>{title}</h3> : null}
          {children}
        </div>
      ) : null}
    </dialog>
  );
}

/** Dropdown whose option list opens on frosted glass. Keyboard: arrows, Home/End, Enter, Esc, type to jump. */
export function GlassSelect({ label, value, options, onChange, placeholder = 'Select' }: { label: string; value: string; options: string[]; onChange: (v: string) => void; placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(0);
  const [up, setUp] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', off);
    return () => document.removeEventListener('pointerdown', off);
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !box.current) return;
    const r = box.current.getBoundingClientRect();
    const scroller = box.current.closest('.glass');
    const bottom = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight;
    setUp(bottom - r.bottom < 260 && r.top > 260);
    list.current?.children[act]?.scrollIntoView({ block: 'nearest' });
  }, [open, act]);

  const show = () => {
    setAct(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };
  const pick = (i: number) => {
    onChange(options[i]);
    setOpen(false);
  };

  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(k)) {
        e.preventDefault();
        show();
      }
      return;
    }
    if (k === 'ArrowDown') setAct((a) => Math.min(options.length - 1, a + 1));
    else if (k === 'ArrowUp') setAct((a) => Math.max(0, a - 1));
    else if (k === 'Home') setAct(0);
    else if (k === 'End') setAct(options.length - 1);
    else if (k === 'Enter' || k === ' ') pick(act);
    else if (k === 'Escape') {
      e.stopPropagation();
      setOpen(false);
    } else if (k === 'Tab') {
      setOpen(false);
      return;
    } else if (k.length === 1) {
      const i = options.findIndex((o) => o.toLowerCase().startsWith(k.toLowerCase()));
      if (i >= 0) setAct(i);
      return;
    } else return;
    e.preventDefault();
  };

  return (
    <div className={`gs${open ? ' open' : ''}${up ? ' up' : ''}`} ref={box}>
      <label id={`${id}-l`} htmlFor={`${id}-b`}>
        {label}
      </label>
      <button
        id={`${id}-b`}
        type="button"
        className="gs-btn"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-l ${id}-b`}
        aria-activedescendant={open ? `${id}-o${act}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
      >
        <span style={{ color: value ? undefined : 'var(--soft)' }}>{value || placeholder}</span>
        <ChevronDown />
      </button>
      <ul className="gs-list" role="listbox" id={`${id}-list`} aria-labelledby={`${id}-l`} ref={list}>
        {options.map((o, i) => (
          <li
            key={o}
            id={`${id}-o${i}`}
            role="option"
            aria-selected={o === value}
            className={i === act ? 'act' : undefined}
            onPointerEnter={() => setAct(i)}
            onClick={() => pick(i)}
          >
            {o}
          </li>
        ))}
      </ul>
    </div>
  );
}
