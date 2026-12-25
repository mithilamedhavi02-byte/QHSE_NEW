import React from 'react';

export default function YesNoRadio({ name, label, value = 'Yes', onChange, disabled = false }) {
  return (
    <div
      role="radiogroup"
      aria-label={label || name}
      className="inline-flex items-center gap-2"
    >
      {['Yes', 'No'].map((option) => {
        const checked = value === option;
        return (
          <label
            key={option}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-sm font-medium transition ${
              disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
            } ${
              checked
                ? 'bg-[#064e3b] text-white border-[#064e3b]'
                : 'bg-white text-slate-700 border-slate-300 hover:border-[#064e3b]'
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={checked}
              disabled={disabled}
              onChange={() => onChange(option)}
              className="accent-[#064e3b]"
            />
            <span>{option}</span>
          </label>
        );
      })}
    </div>
  );
}