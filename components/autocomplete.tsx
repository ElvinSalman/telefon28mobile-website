"use client";
import {useEffect, useId, useRef, useState, type CSSProperties} from 'react';
import {createPortal} from 'react-dom';
import {normalizeSearch} from '@/lib/selection-options';
import '@/app/autocomplete.css';

export type AutocompleteOption = {value: string; label: string};
type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSelect?: (option: AutocompleteOption) => void;
  options: AutocompleteOption[];
  emptyText: string;
  loadingText?: string;
  loading?: boolean;
  required?: boolean;
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  filterOptions?: boolean;
};

/** Editable ARIA combobox. The portal keeps suggestions outside clipping containers. */
export function Autocomplete({label, value, onChange, onSelect, options, emptyText, loadingText, loading = false, required, name, placeholder, disabled, filterOptions = true}: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const [position, setPosition] = useState<CSSProperties>({position: 'fixed', visibility: 'hidden'});
  const query = normalizeSearch(value);
  const matches = filterOptions ? options.filter(option => normalizeSearch(option.label).includes(query)) : options;
  const highlighted = highlight >= 0 && highlight < matches.length ? highlight : -1;
  const visible = open && !disabled;

  useEffect(() => {
    if (!visible) return;
    const place = () => {
      const bounds = input.current?.getBoundingClientRect();
      if (!bounds) return;
      setPosition({position: 'fixed', top: bounds.bottom + 6, left: Math.max(8, bounds.left), width: Math.min(bounds.width, window.innerWidth - 16), maxHeight: Math.max(100, Math.min(280, window.innerHeight - bounds.bottom - 14))});
    };
    const outside = (event: PointerEvent) => {
      if (!input.current?.contains(event.target as Node) && !popup.current?.contains(event.target as Node)) setOpen(false);
    };
    place();
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [visible]);

  useEffect(() => {
    if (visible && highlighted >= 0) popup.current?.querySelectorAll('[role="option"]')[highlighted]?.scrollIntoView({block: 'nearest'});
  }, [highlighted, visible]);

  function choose(option: AutocompleteOption) {
    if (onSelect) onSelect(option); else onChange(option.label);
    setOpen(false);
    setHighlight(-1);
    input.current?.focus();
  }

  return <div className="autocompleteField">
    <label htmlFor={id}>{label}</label>
    <input ref={input} id={id} name={name} value={value} placeholder={placeholder} required={required} disabled={disabled} autoComplete="off" role="combobox" aria-autocomplete="list" aria-expanded={visible} aria-controls={visible ? id + '-list' : undefined} aria-activedescendant={visible && highlighted >= 0 ? id + '-option-' + highlighted : undefined} aria-busy={loading}
      onFocus={() => {setOpen(true); setHighlight(-1);}}
      onBlur={event => {if (!popup.current?.contains(event.relatedTarget as Node)) setOpen(false);}}
      onChange={event => {onChange(event.target.value); setHighlight(-1); setOpen(true);}}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault(); setOpen(true);
          if (matches.length) setHighlight(event.key === 'ArrowDown' ? (highlighted + 1) % matches.length : highlighted <= 0 ? matches.length - 1 : highlighted - 1);
        } else if (event.key === 'Enter') {
          event.preventDefault();
          if (visible && highlighted >= 0) choose(matches[highlighted]);
          else setOpen(false);
        } else if (event.key === 'Escape') {
          if (visible) {event.preventDefault(); event.stopPropagation();}
          setOpen(false); setHighlight(-1);
        } else if (event.key === 'Tab') setOpen(false);
      }}/>
    {visible && createPortal(<div ref={popup} className="autocompletePopup" style={position}>
      {loading ? <p role="status">{loadingText || emptyText}</p> : matches.length ? <div id={id + '-list'} role="listbox" aria-label={label}>
        {matches.map((option, index) => <div key={option.value} id={id + '-option-' + index} role="option" aria-selected={index === highlighted} className="autocompleteOption" onPointerDown={event => event.preventDefault()} onMouseMove={() => setHighlight(index)} onClick={() => choose(option)}>{option.label}</div>)}
      </div> : <p id={id + '-list'} role="status">{emptyText}</p>}
    </div>, document.body)}
  </div>;
}
