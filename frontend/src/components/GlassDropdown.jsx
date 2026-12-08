import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export default function GlassDropdown({
  id,
  label,
  value,
  onChange,
  options = [],
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const selectedOption =
    options.find((opt) => opt.value === value) || options[0] || { label: 'Select' };

  return (
    <div ref={containerRef} className={`relative ${className}`.trim()}>
      <div className="flex items-center gap-2">
        {label && (
          <label
            htmlFor={id}
            className="text-xs font-medium text-[#6B6259] whitespace-nowrap"
          >
            {label}
          </label>
        )}

        <button
          id={id}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="glass-input w-full sm:w-44 inline-flex items-center justify-between gap-2 px-3.5 py-2 text-sm font-medium text-[#191714] min-h-[40px] cursor-pointer"
        >
          <span className="truncate capitalize">{selectedOption.label}</span>
          <ChevronDown
            className={`h-4 w-4 text-[#82796F] shrink-0 transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {open && (
        <ul
          role="listbox"
          aria-label={label || 'Options'}
          className="glass-dropdown absolute right-0 mt-1.5 w-full sm:w-48 p-1.5 z-40 animate-page-enter"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm text-left transition-colors capitalize cursor-pointer ${
                    isSelected
                      ? 'bg-[#E35336]/12 text-[#A0522D] font-semibold'
                      : 'text-[#191714] hover:bg-[#191714]/5'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 text-[#E35336] shrink-0" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
