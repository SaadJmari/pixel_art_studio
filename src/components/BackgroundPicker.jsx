export default function BackgroundPicker({ value, onChange }) {
  return (
    <fieldset className="mt-7 border-0 border-t border-[#343348] p-0 pt-5">
      <legend className="font-mono text-[9px] font-medium tracking-[.75px] text-[#a09db1]">BACKGROUND</legend>
      <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Canvas background">
        {[
          { id: 'transparent', label: 'Transparent', swatch: 'bg-[#eeeee8] bg-[linear-gradient(45deg,#d6d6cf_25%,transparent_25%),linear-gradient(-45deg,#d6d6cf_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#d6d6cf_75%),linear-gradient(-45deg,transparent_75%,#d6d6cf_75%)] bg-size-[8px_8px] bg-position-[0_0,0_4px,4px_-4px,-4px_0]' },
          { id: 'white', label: 'White', swatch: 'bg-white' },
        ].map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={value === option.id}
            onClick={() => onChange(option.id)}
            className={`flex min-h-[54px] flex-col items-start gap-1.5 rounded border p-2 text-left font-mono text-[9px] transition-colors ${value === option.id ? 'border-[#8d77c4] bg-[#302b49] text-lilac' : 'border-[#343348] bg-[#202034] text-[#b2afc2] hover:border-[#5b4b82]'}`}
          >
            <span className={`h-5 w-full rounded-sm border border-white/15 ${option.swatch}`} />
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
