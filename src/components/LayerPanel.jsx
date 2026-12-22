import React from 'react';

export default function LayerPanel({ layers, activeLayerId, thumbnails, onAdd, onSelect, onToggleVisibility, onDelete, onRename, onMove, onOpacityChange }) {
  const [editingLayerId, setEditingLayerId] = React.useState(null);
  const [draftName, setDraftName] = React.useState('');
  const cancelRenameRef = React.useRef(false);
  const activeLayer = layers.find((layer) => layer.id === activeLayerId);
  const activeLayerIndex = layers.findIndex((layer) => layer.id === activeLayerId);

  function startRename(layer) {
    setEditingLayerId(layer.id);
    setDraftName(layer.name);
  }

  function saveRename(id) {
    const name = draftName.trim();
    if (name) onRename(id, name);
    setEditingLayerId(null);
  }

  return (
    <section className="mt-8 border-t border-[#343348] pt-5" aria-label="Layers">
      <div className="flex items-center justify-between">
        <h2 className="m-0 font-mono text-[9px] font-medium tracking-[.75px] text-[#a09db1]">LAYERS <span className="text-[#68667d]">{layers.length}</span></h2>
        <button type="button" aria-label="Add layer" onClick={onAdd} className="grid size-7 place-items-center rounded border border-[#5b4b82] font-mono text-base text-lilac hover:bg-[#302b49]">+</button>
      </div>
      <div className="mt-3 flex max-h-[280px] flex-col gap-1.5 overflow-y-auto overscroll-contain pr-1">
        {[...layers].reverse().map((layer) => (
          <div key={layer.id} className={`flex min-h-[56px] shrink-0 items-center gap-2 rounded border px-2 ${activeLayerId === layer.id ? 'border-[#5b4b82] bg-[#302b49]' : 'border-[#343348] bg-[#202034]'}`}>
            <button
              type="button"
              aria-label={`${layer.visible ? 'Hide' : 'Show'} ${layer.name}`}
              aria-pressed={layer.visible}
              onClick={() => onToggleVisibility(layer.id)}
              className={`grid size-6 shrink-0 place-items-center cursor-pointer text-sm ${layer.visible ? 'text-lilac' : 'text-[#77748c]'}`}
            >
              {layer.visible ? '◉' : '○'}
            </button>
            {thumbnails[layer.id] ? (
              <img
                src={thumbnails[layer.id]}
                alt={`${layer.name} preview`}
                className={`size-11 shrink-0 rounded-sm border border-white/10 object-contain ${layer.visible ? 'opacity-100' : 'opacity-40'}`}
              />
            ) : <span aria-hidden="true" className="size-11 shrink-0 rounded-sm border border-white/10 bg-[#d8d8d8]" />}
            {editingLayerId === layer.id ? (
              <input
                autoFocus
                aria-label={`Rename ${layer.name}`}
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                onBlur={() => {
                  if (cancelRenameRef.current) {
                    cancelRenameRef.current = false;
                    return;
                  }
                  saveRename(layer.id);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') saveRename(layer.id);
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    cancelRenameRef.current = true;
                    event.currentTarget.blur();
                    setEditingLayerId(null);
                  }
                }}
                className="min-w-0 flex-1 rounded border border-[#5b4b82] bg-[#202034] px-1 font-mono text-[10px] text-[#f2effa] outline-none"
              />
            ) : (
              <button
                type="button"
                aria-pressed={activeLayerId === layer.id}
                onClick={() => onSelect(layer.id)}
                className="min-w-0 flex-1 cursor-pointer truncate text-left font-mono text-[10px] text-[#d8d3e7]"
              >
                {layer.name}
              </button>
            )}
            <button type="button" aria-label={`Rename layer ${layer.name}`} onClick={() => startRename(layer)} className="cursor-pointer px-1 text-xs text-[#858297] hover:text-lilac">✎</button>
            <button
              type="button"
              aria-label={`Delete ${layer.name}`}
              disabled={layers.length === 1}
              onClick={() => onDelete(layer.id)}
              className="cursor-pointer px-1 text-sm text-[#858297] hover:text-[#f2effa] disabled:cursor-not-allowed disabled:opacity-30"
            >
              ×
            </button>
          </div>
        ))}
      </div>
      {activeLayer && (
          <div className="mt-3 rounded border border-[#343348] bg-[#202034] p-2.5">
            <div className="truncate font-mono text-[9px] text-[#d8d3e7]">{activeLayer.name}</div>
            <div className="mt-2 flex items-center gap-2">
              <span className="mr-auto font-mono text-[8px] tracking-[.5px] text-[#9693a4]">ORDER</span>
              <button type="button" aria-label="Move layer up" disabled={activeLayerIndex === layers.length - 1} onClick={() => onMove(activeLayerId, 1)} className="grid size-7 place-items-center rounded border border-[#343348] text-[#b2afc2] hover:border-[#5b4b82] hover:text-lilac disabled:opacity-30">↑</button>
              <button type="button" aria-label="Move layer down" disabled={activeLayerIndex === 0} onClick={() => onMove(activeLayerId, -1)} className="grid size-7 place-items-center rounded border border-[#343348] text-[#b2afc2] hover:border-[#5b4b82] hover:text-lilac disabled:opacity-30">↓</button>
            </div>
            <label className="mt-3 block font-mono text-[8px] tracking-[.5px] text-[#9693a4]">
              OPACITY <span className="float-right text-[#d8d3e7]">{activeLayer.opacity ?? 100}%</span>
              <input type="range" min="0" max="100" value={activeLayer.opacity ?? 100} onChange={(event) => onOpacityChange(activeLayerId, Number(event.target.value))} aria-label={`Opacity of ${activeLayer.name}`} className="mt-2 block w-full accent-[#b9a0ff]" />
            </label>
          </div>
      )}
    </section>
  );
}
