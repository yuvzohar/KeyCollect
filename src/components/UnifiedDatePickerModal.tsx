import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export function UnifiedDatePickerModal({
  isOpen,
  onClose,
  selectedDate,
  onChange,
  language,
  showTimePicker = false,
  title,
}: {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date | null;
  onChange: (date: Date) => void;
  language: string;
  showTimePicker?: boolean;
  title?: string;
}) {
  const isRTL = language === 'he';
  const initialDate = selectedDate ? new Date(selectedDate) : new Date();
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth()); // 0-indexed
  const [tempDate, setTempDate] = useState<Date>(initialDate);

  // Sync state if selectedDate changes
  useEffect(() => {
    if (selectedDate) {
      const d = new Date(selectedDate);
      setCurrentYear(d.getFullYear());
      setCurrentMonth(d.getMonth());
      setTempDate(d);
    }
  }, [selectedDate, isOpen]);

  if (!isOpen) return null;

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const monthsEN = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const monthsHE = [
    "ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני",
    "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"
  ];

  const daysOfWeekEN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const daysOfWeekHE = ["א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ש'"];

  const currentMonthName = isRTL ? monthsHE[currentMonth] : monthsEN[currentMonth];
  const daysOfWeek = isRTL ? daysOfWeekHE : daysOfWeekEN;

  const dayCells = [];

  // Empty slots for preceding days of week
  for (let i = 0; i < firstDayIndex; i++) {
    dayCells.push(<div key={`dp-empty-${currentYear}-${currentMonth}-${i}`} className="h-9 w-9" />);
  }

  const handleSelectDay = (day: number) => {
    const newD = new Date(tempDate);
    newD.setFullYear(currentYear);
    newD.setMonth(currentMonth);
    newD.setDate(day);
    setTempDate(newD);
    if (!showTimePicker) {
      onChange(newD);
      onClose();
    }
  };

  // Populate day cells
  for (let d = 1; d <= daysInMonth; d++) {
    const isSelected = tempDate.getDate() === d && tempDate.getMonth() === currentMonth && tempDate.getFullYear() === currentYear;
    const isToday = new Date().getDate() === d && new Date().getMonth() === currentMonth && new Date().getFullYear() === currentYear;
    dayCells.push(
      <button
        key={`dp-day-${currentYear}-${currentMonth}-${d}-${d}`}
        type="button"
        onClick={() => handleSelectDay(d)}
        className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold transition-all border-0 cursor-pointer ${
          isSelected 
            ? 'bg-[#2ecc71] text-[#005027] scale-110 shadow-lg shadow-[#2ecc71]/20' 
            : isToday 
              ? 'border border-[#2ecc71]/40 text-[#2ecc71] bg-[#1a211b]'
              : 'text-[#dce5da] hover:bg-[#1a211b] hover:text-[#2ecc71]'
        }`}
      >
        {d}
      </button>
    );
  }

  // Time slots
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 }, (_, i) => i);

  const handleHourChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newD = new Date(tempDate);
    newD.setHours(parseInt(e.target.value));
    setTempDate(newD);
  };

  const handleMinuteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newD = new Date(tempDate);
    newD.setMinutes(parseInt(e.target.value));
    setTempDate(newD);
  };

  const handleConfirm = () => {
    onChange(tempDate);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-[999] flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-[#121a14] border border-[#1a211b] rounded-3xl p-5 w-full max-w-sm space-y-4 shadow-2xl relative"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1a211b] pb-3">
          <button 
            type="button"
            onClick={onClose}
            className="text-[#869486] hover:text-white bg-transparent border-0 cursor-pointer p-1"
          >
            <X size={18} />
          </button>
          <h3 className="text-sm font-black text-white uppercase tracking-wider">
            {title || (isRTL ? 'בחר תאריך' : 'Select Date')}
          </h3>
          <div className="w-6 h-6" /> {/* Spacer */}
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between px-1">
          <button 
            type="button" 
            onClick={prevMonth} 
            className="p-1.5 rounded-lg bg-[#1a211b] hover:bg-[#252f26] text-[#2ecc71] border border-[#2ecc71]/10 cursor-pointer transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-black text-white uppercase tracking-wider font-sans">
            {currentMonthName} {currentYear}
          </span>
          <button 
            type="button" 
            onClick={nextMonth} 
            className="p-1.5 rounded-lg bg-[#1a211b] hover:bg-[#252f26] text-[#2ecc71] border border-[#2ecc71]/10 cursor-pointer transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Week Days */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-black text-[#869486] uppercase tracking-wider">
          {daysOfWeek.map((d, idx) => (
            <div key={`dp-dow-${d}-${idx}`} className="py-1">{d}</div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1 justify-items-center">
          {dayCells}
        </div>

        {/* Time Picker */}
        {showTimePicker && (
          <div className="border-t border-[#1a211b] pt-4 space-y-2.5">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block">
              {isRTL ? 'בחר שעה' : 'Select Time'}
            </label>
            <div className="flex items-center gap-2 justify-center" dir="ltr" style={{ direction: 'ltr' }}>
              <select 
                value={tempDate.getHours()} 
                onChange={handleHourChange}
                className="bg-[#1a211b] border border-[#3d4a3e]/30 text-white font-bold p-2.5 rounded-xl text-center text-sm outline-none w-20 cursor-pointer"
              >
                {hours.map((h, idx) => (
                  <option key={`dp-h-${h}-${idx}`} value={h}>{h.toString().padStart(2, '0')}</option>
                ))}
              </select>
              <span className="text-white font-black text-sm">:</span>
              <select 
                value={tempDate.getMinutes()} 
                onChange={handleMinuteChange}
                className="bg-[#1a211b] border border-[#3d4a3e]/30 text-white font-bold p-2.5 rounded-xl text-center text-sm outline-none w-20 cursor-pointer"
              >
                {minutes.map((m, idx) => (
                  <option key={`dp-m-${m}-${idx}`} value={m}>{m.toString().padStart(2, '0')}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Confirmation Button */}
        {showTimePicker && (
          <button 
            type="button"
            onClick={handleConfirm}
            className="w-full bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] font-black py-3.5 rounded-xl active:scale-95 transition-all cursor-pointer border-0 text-xs uppercase tracking-widest mt-2"
          >
            {isRTL ? 'אשר' : 'Confirm'}
          </button>
        )}
      </motion.div>
    </div>
  );
}
