import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { DropdownOption } from '../types';

export function CustomDropdown({
  value,
  onChange,
  options,
  placeholder,
  className = "",
  inputBg = "bg-[#121a14] border-[#1a211b]",
  buttonClass = "",
  optionClass = "",
  direction = "auto",
  maxHeightClass = "max-h-56"
}: {
  value: string;
  onChange: (val: string) => void;
  options: DropdownOption[];
  placeholder: string;
  className?: string;
  inputBg?: string;
  buttonClass?: string;
  optionClass?: string;
  direction?: 'auto' | 'down' | 'up';
  maxHeightClass?: string;
}) {
  const { theme } = useLanguage();
  const isLight = theme === 'light';
  const [isOpen, setIsOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const [calculatedMaxHeight, setCalculatedMaxHeight] = useState<number>(240);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 600;
      const spaceBelow = viewportHeight - rect.bottom - 16;
      const spaceAbove = rect.top - 16;

      let shouldDropUp = false;
      if (direction === 'up') {
        shouldDropUp = true;
      } else if (direction === 'down') {
        shouldDropUp = false;
      } else {
        // If space below is constrained (< 220px) and there's more room above, drop upwards
        shouldDropUp = spaceBelow < 220 && spaceAbove > spaceBelow;
      }
      setDropUp(shouldDropUp);

      // Dynamically calculate the visible max-height so it never spills past the viewport
      const availableSpace = shouldDropUp ? spaceAbove : spaceBelow;
      const safeMaxHeight = Math.max(140, Math.min(280, availableSpace));
      setCalculatedMaxHeight(safeMaxHeight);
    }
  }, [isOpen, direction]);

  const selectedOption = options.find(o => o.value === value);
  const isDropUp = direction === 'up' || (direction === 'auto' && dropUp);

  return (
    <div ref={dropdownRef} className={`relative ${isOpen ? 'z-50' : 'z-10'} ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between ${
          isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] hover:border-[#129c47]/50' : `${inputBg} text-[#dce5da]`
        } border rounded-xl py-3.5 px-4 text-sm font-bold transition-all cursor-pointer focus:outline-none ${
          isLight ? 'focus:border-[#129c47]' : 'focus:border-[#2ece72]/40'
        } ${buttonClass}`}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        <ChevronDown 
          size={16} 
          className={`${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} transition-transform duration-200 ${isOpen ? `rotate-180 ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}` : ""}`} 
        />
      </button>

      {isOpen && (
        <div className={`absolute z-50 ${isDropUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'} left-0 right-0 w-full ${
          isLight ? 'bg-white border-[#d1dbd2] shadow-2xl text-[#0f1811]' : 'bg-[#111812] border-[#1e2721] shadow-2xl text-[#dce5da]'
        } border rounded-xl py-1 overflow-hidden animate-in fade-in duration-100`}>
          <div 
            style={{ maxHeight: `${calculatedMaxHeight}px` }}
            className={`overflow-y-auto overscroll-contain custom-scrollbar touch-pan-y focus:outline-none select-none`}
            onWheel={(e) => e.stopPropagation()}
          >
            {options.map((opt, optIdx) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={`customselect-${opt.value}-${optIdx}`}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left rtl:text-right px-4 py-3 text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    isSelected 
                      ? (isLight ? "bg-[#129c47]/10 text-[#129c47]" : "bg-[#2ece72]/10 text-[#2ece72]")
                      : (isLight ? "text-[#0f1811] hover:bg-[#f0f4f0] hover:text-[#129c47]" : "text-[#dce5da] hover:bg-white/5 hover:text-white")
                  } ${optionClass}`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check size={14} className={`${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} shrink-0 ml-2 rtl:ml-0 rtl:mr-2`} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
