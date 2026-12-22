export default function ColorPalette({ colors, activeColor, onAdd, onSelect, onRemove }) {
  return (
    <section className="mt-6 border-t border-[#343348] pt-5" aria-label="Color palette">
      <div className="flex items-center justify-between">
        <h2 className="m-0 font-mono text-[9px] font-medium tracking-[.75px] text-[#a09db1]">PALETTE</h2>
        <button
          type="button"
          onClick={onAdd}
          disabled={colors.includes(activeColor)}
          className="rounded border border-[#5b4b82] px-2 py-1 font-mono text-[9px] text-lilac transition hover:bg-[#302b49] disabled:cursor-not-allowed disabled:opacity-40"
        >
          + Add color
        </button>
      </div>
      {colors.length ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {colors.map((color) => (
            <div key={color} className={`flex min-w-0 items-center gap-2 rounded border p-1.5 ${activeColor === color ? 'border-[#8d77c4] bg-[#302b49]' : 'border-[#343348] bg-[#202034]'}`}>
              <button
                type="button"
                aria-label={`Select color ${color}`}
                aria-pressed={activeColor === color}
                onClick={() => onSelect(color)}
                className="size-5 shrink-0 cursor-pointer rounded-sm border border-white/20"
                style={{ backgroundColor: color }}
              />
              <span className="min-w-0 flex-1 truncate font-mono text-[8px] text-[#b2afc2]">{color.toUpperCase()}</span>
              <button
                type="button"
                aria-label={`Remove color ${color}`}
                onClick={() => onRemove(color)}
                className="cursor-pointer px-0.5 text-xs text-[#858297] hover:text-[#f2effa]"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-[10px] leading-relaxed text-[#858297]">Choose a color above, then add it here.</p>
      )}
    </section>
  );
}
