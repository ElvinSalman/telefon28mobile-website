"use client";
import {useEffect, useLayoutEffect, useId, useRef, useState, type CSSProperties} from 'react';
import {flushSync} from 'react-dom';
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
  const touch = useRef<{id:number;x:number;y:number;option:AutocompleteOption;moved:boolean}|null>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const [position, setPosition] = useState<CSSProperties>({position: 'absolute', visibility: 'hidden'});
  const query = normalizeSearch(value);
  const matches = filterOptions ? options.filter(option => normalizeSearch(option.label).includes(query)) : options;
  const highlighted = highlight >= 0 && highlight < matches.length ? highlight : -1;
  const visible = open && !disabled;

  useLayoutEffect(() => {
    if (!visible) return;
    const place = () => {
      const bounds = input.current?.getBoundingClientRect();
      if (!bounds) return;
      const vv=window.visualViewport;
      const available=(vv?vv.offsetTop+vv.height:window.innerHeight)-bounds.bottom-14;
      if(available<100 && bounds.top>(vv?.offsetTop||0)+40){
        const previous=window.scrollY;window.scrollBy(0,Math.min(bounds.top-(vv?.offsetTop||0)-40,140-available));
        if(window.scrollY!==previous){requestAnimationFrame(place);return;}
      }
      const width=Math.min(bounds.width,(vv?.width||window.innerWidth)-16);
      setPosition({position:'absolute',top:bounds.bottom+window.scrollY+6,left:`max(8px, min(${bounds.left+window.scrollX}px, calc(100% - ${width}px - 8px)))`,width,maxHeight:Math.max(0,Math.min(280,available)),visibility:available>0?'visible':'hidden'});
    };
    const outside = (event: PointerEvent) => {
      if (!input.current?.contains(event.target as Node) && !popup.current?.contains(event.target as Node)) setOpen(false);
    };
    place();
    let frame=0;const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(place);};
    const observer=new ResizeObserver(schedule);if(input.current)observer.observe(input.current);
    document.addEventListener('pointerdown', outside);
    window.visualViewport?.addEventListener('resize',schedule);
    window.visualViewport?.addEventListener('scroll',schedule);
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, true);
    return () => {
      observer.disconnect();cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', outside);
      window.visualViewport?.removeEventListener('resize',schedule);
      window.visualViewport?.removeEventListener('scroll',schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule, true);
    };
  }, [visible]);

  useEffect(() => {
    if (visible && highlighted >= 0) popup.current?.querySelectorAll('[role="option"]')[highlighted]?.scrollIntoView({block: 'nearest'});
  }, [highlighted, visible]);

  function choose(option: AutocompleteOption, pointer = false) {
    touch.current=null;
    flushSync(()=>{if (onSelect) onSelect(option); else onChange(option.label);});
    setOpen(false);
    setHighlight(-1);
    if(pointer) input.current?.blur();
    else input.current?.focus({preventScroll:true});
  }

  return <div className="autocompleteField">
    <label htmlFor={id}>{label}</label>
    <input ref={input} id={id} name={name} value={value} placeholder={placeholder} required={required} disabled={disabled} autoComplete="off" role="combobox" aria-autocomplete="list" aria-expanded={visible} aria-controls={visible ? id + '-list' : undefined} aria-activedescendant={visible && highlighted >= 0 ? id + '-option-' + highlighted : undefined} aria-busy={loading}
      onFocus={() => {setOpen(true); setHighlight(-1);}}
      onBlur={event => {if (!touch.current && !popup.current?.contains(event.relatedTarget as Node)) setOpen(false);}}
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
        {matches.map((option, index) => <div key={option.value} id={id + '-option-' + index} role="option" aria-selected={index === highlighted} className="autocompleteOption" onPointerDown={event => {if(event.pointerType==='mouse'){event.preventDefault();return;}touch.current={id:event.pointerId,x:event.clientX,y:event.clientY,option,moved:false};}} onPointerMove={event=>{const g=touch.current;if(g&&g.id===event.pointerId&&Math.hypot(event.clientX-g.x,event.clientY-g.y)>10)g.moved=true;}} onPointerCancel={()=>{touch.current=null;}} onPointerUp={event=>{const g=touch.current;if(g?.id===event.pointerId&&!g.moved){event.preventDefault();choose(g.option,true);}else touch.current=null;}} onMouseMove={() => setHighlight(index)} onClick={event => {if(event.detail===0||event.nativeEvent instanceof MouseEvent && !(event.nativeEvent as PointerEvent).pointerType || (event.nativeEvent as PointerEvent).pointerType==='mouse')choose(option);}}>{option.label}</div>)}
      </div> : <p id={id + '-list'} role="status">{emptyText}</p>}
    </div>, document.body)}
  </div>;
}
