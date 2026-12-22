import React from 'react';

const PRESET_SIZES = [64, 128, 192, 256];

export default function CanvasSizeForm({ dimensions, onChange }) {
  const [draftWidth, setDraftWidth] = React.useState(String(dimensions.width));
  const [draftHeight, setDraftHeight] = React.useState(String(dimensions.height));
  const [message, setMessage] = React.useState('');

  function selectSize(size) {
    setDraftWidth(String(size));
    setDraftHeight(String(size));
    onChange({ width: size, height: size });
    setMessage('');
  }

  function applyDimensions(event) {
    event.preventDefault();
    const width = Number(draftWidth);
    const height = Number(draftHeight);
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 8 || height < 8 || width > 256 || height > 256) {
      setMessage('Choose a whole number from 8 to 256.');
      return;
    }
    onChange({ width, height });
    setMessage('');
  }

  return (
    <form onSubmit={applyDimensions} className="mt-[35px] max-[760px]:mt-6">
      <div className="flex items-end gap-[10px]">
        <label className="block flex-1 text-[11px] text-[#c0bdce]">Width <span className="ml-[5px] font-mono text-[9px] text-[#858298]">px</span><input aria-label="Canvas width" inputMode="numeric" type="number" min="8" max="256" value={draftWidth} onChange={(event) => setDraftWidth(event.target.value)} className="mt-2 block h-[43px] w-full rounded border border-[#3c3a52] bg-[#202034] px-3 font-mono text-[13px] text-[#eeeaf5] outline-none transition-colors focus:border-lilac" /></label>
        <span className="pb-[14px] font-mono text-sm text-[#77748c]" aria-hidden="true">×</span>
        <label className="block flex-1 text-[11px] text-[#c0bdce]">Height <span className="ml-[5px] font-mono text-[9px] text-[#858298]">px</span><input aria-label="Canvas height" inputMode="numeric" type="number" min="8" max="256" value={draftHeight} onChange={(event) => setDraftHeight(event.target.value)} className="mt-2 block h-[43px] w-full rounded border border-[#3c3a52] bg-[#202034] px-3 font-mono text-[13px] text-[#eeeaf5] outline-none transition-colors focus:border-lilac" /></label>
      </div>
      <div className="mt-[25px] mb-[10px] font-mono text-[8px] font-medium tracking-[1.25px] text-[#8e8b9e]">QUICK SIZES</div>
      <div className="grid grid-cols-4 gap-[7px]">
        {PRESET_SIZES.map((size) => <button key={size} type="button" className={`h-[34px] cursor-pointer rounded-[3px] border font-mono text-[10px] transition-colors ${dimensions.width === size && dimensions.height === size ? 'border-[#8d77c4] bg-[#302b49] text-lilac' : 'border-[#3c3a52] bg-[#202034] text-[#b2afc2] hover:border-[#8d77c4] hover:bg-[#302b49] hover:text-lilac'}`} onClick={() => selectSize(size)}>{size}<span className="px-[3px] text-[#74718a]">×</span>{size}</button>)}
      </div>
      <button className="mt-[18px] flex h-[43px] w-full cursor-pointer items-center justify-center gap-[11px] rounded-[3px] bg-lilac text-xs font-semibold text-[#211b32] transition hover:-translate-y-px hover:bg-[#cbbaff] active:translate-y-0" type="submit">Resize canvas <span className="text-[15px]" aria-hidden="true">↗</span></button>
      <p className="mt-[9px] min-h-[14px] text-[10px] text-[#9693a4]" role="status">{message || 'Canvas dimensions: 8–256 pixels per side.'}</p>
    </form>
  );
}
