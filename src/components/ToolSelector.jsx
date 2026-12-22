const TOOLS = [
  { id: 'pencil', label: 'Pencil', icon: '✎', description: 'Draw individual pixels' },
  { id: 'eraser', label: 'Eraser', icon: '⌫', description: 'Clear pixels from the canvas' },
  { id: 'fill', label: 'Fill bucket', icon: '◩', description: 'Fill a connected area' },
  { id: 'picker', label: 'Color picker', icon: '⌖', description: 'Sample a canvas color' },
];

export default function ToolSelector({ activeTool, onSelect, color, onColorChange }) {
  return (
    <div className="mt-6 flex flex-col gap-2">
      {TOOLS.map((tool) => (
        <button
          key={tool.id}
          type="button"
          aria-pressed={activeTool === tool.id}
          onClick={() => onSelect(tool.id)}
          className={`flex min-h-[48px] items-center gap-3 rounded border px-3 text-left transition-colors ${activeTool === tool.id ? 'border-[#5b4b82] bg-[#302b49] text-lilac' : 'border-[#343348] bg-[#202034] text-[#b2afc2] hover:border-[#5b4b82] hover:text-lilac'}`}
        >
          <span className="w-5 text-center font-sans text-lg" aria-hidden="true">{tool.icon}</span>
          <span className="flex flex-col gap-0.5">
            <span className="font-mono text-[10px] tracking-[.5px]">{tool.label}</span>
            <span className="text-[10px] text-[#9693a4]">{tool.description}</span>
          </span>
        </button>
      ))}
      <label className="mt-5 flex items-center justify-between gap-3 border-t border-[#343348] pt-5 font-mono text-[9px] tracking-[.75px] text-[#a09db1]">
        ACTIVE COLOR
        <span className="flex items-center gap-2">
          <span className="text-[9px] text-[#b2afc2]">{color.toUpperCase()}</span>
          <input
            type="color"
            aria-label="Choose active color"
            value={color}
            onChange={(event) => onColorChange(event.target.value)}
            className="h-8 w-9 cursor-pointer rounded border border-[#5b4b82] bg-[#302b49] p-1"
          />
        </span>
      </label>
    </div>
  );
}
