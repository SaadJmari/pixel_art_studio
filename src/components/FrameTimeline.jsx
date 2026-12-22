export default function FrameTimeline({ frames, activeFrameId, playing, onionSkin, activeDuration, onSelect, onAdd, onDelete, onDurationChange, onTogglePlayback, onToggleOnionSkin }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-3 border-t border-[#302f43] py-3" aria-label="Animation frames">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <h2 className="mr-1 m-0 font-mono text-[9px] font-medium tracking-[.75px] text-[#a09db1]">FRAMES</h2>
        {frames.map((frame, index) => (
          <div key={frame.id} className={`flex h-8 items-center rounded border ${activeFrameId === frame.id ? 'border-[#8d77c4] bg-[#302b49]' : 'border-[#343348] bg-[#202034]'}`}>
            <button
              type="button"
              aria-pressed={activeFrameId === frame.id}
              aria-label={`Select frame ${index + 1}`}
              onClick={() => onSelect(frame.id)}
              className={`h-full cursor-pointer px-2.5 font-mono text-[9px] ${activeFrameId === frame.id ? 'text-lilac' : 'text-[#b2afc2] hover:text-lilac'}`}
            >
              {String(index + 1).padStart(2, '0')}
            </button>
            {frames.length > 1 && <button type="button" aria-label={`Delete frame ${index + 1}`} onClick={() => onDelete(frame.id)} className="h-full cursor-pointer px-1.5 text-xs text-[#858297] hover:text-[#f2effa]">×</button>}
          </div>
        ))}
        <button type="button" aria-label="Add frame" onClick={onAdd} className="grid size-8 cursor-pointer place-items-center rounded border border-[#343348] font-mono text-base text-[#b2afc2] hover:border-[#5b4b82] hover:text-lilac">+</button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-8 items-center gap-1.5 font-mono text-[8px] tracking-[.5px] text-[#9693a4]">
          DURATION
          <input
            aria-label="Frame duration in milliseconds"
            type="number"
            min="50"
            max="2000"
            step="50"
            value={activeDuration}
            onChange={(event) => onDurationChange(Number(event.target.value))}
            className="h-7 w-[58px] rounded border border-[#343348] bg-[#202034] px-1.5 font-mono text-[10px] text-[#eeeaf5] outline-none focus:border-[#8d77c4]"
          />
          ms
        </label>
        <button
          type="button"
          aria-pressed={onionSkin}
          disabled={frames.length < 2}
          onClick={onToggleOnionSkin}
          className={`flex h-8 items-center rounded border px-2.5 font-mono text-[9px] transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${onionSkin ? 'border-[#8d77c4] bg-[#302b49] text-lilac' : 'border-[#343348] text-[#9693a4] hover:border-[#5b4b82] hover:text-lilac'}`}
        >
          ONION SKIN
        </button>
        <button
          type="button"
          aria-label={playing ? 'Pause animation' : 'Play animation'}
          disabled={frames.length < 2}
          onClick={onTogglePlayback}
          className="flex h-8 items-center gap-2 rounded border border-[#5b4b82] px-3 font-mono text-[9px] text-lilac hover:bg-[#302b49] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <span className="font-sans text-sm" aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>{playing ? 'PAUSE' : 'PLAY'}
        </button>
      </div>
    </section>
  );
}
