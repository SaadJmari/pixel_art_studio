import React from 'react';
import CanvasPreview from './components/CanvasPreview.jsx';
import CanvasSizeForm from './components/CanvasSizeForm.jsx';
import ToolSelector from './components/ToolSelector.jsx';
import ColorPalette from './components/ColorPalette.jsx';
import LayerPanel from './components/LayerPanel.jsx';
import BackgroundPicker from './components/BackgroundPicker.jsx';
import { loadProject, saveProject } from './lib/projectStorage.js';
import SidebarResizeHandle from './components/SidebarResizeHandle.jsx';

export default function App() {
  const [dimensions, setDimensions] = React.useState({ width: 128, height: 128 });
  const [activeTool, setActiveTool] = React.useState('pencil');
  const [brushColor, setBrushColor] = React.useState('#392d5a');
  const [backgroundMode, setBackgroundMode] = React.useState('transparent');
  const [palette, setPalette] = React.useState(['#392d5a']);
  const [layers, setLayers] = React.useState([{ id: 1, name: 'Layer 1', visible: true, opacity: 100 }]);
  const [activeLayerId, setActiveLayerId] = React.useState(1);
  const [layerThumbnails, setLayerThumbnails] = React.useState({});
  const nextLayerId = React.useRef(2);
  const [initialArtwork, setInitialArtwork] = React.useState(null);
  const [projectLoaded, setProjectLoaded] = React.useState(false);
  const [saveStatus, setSaveStatus] = React.useState('loading');
  const [artwork, setArtwork] = React.useState(null);
  const [projectKey, setProjectKey] = React.useState(0);
  const [leftSidebarWidth, setLeftSidebarWidth] = React.useState(205);
  const [rightSidebarWidth, setRightSidebarWidth] = React.useState(240);

  React.useEffect(() => {
    let cancelled = false;
    loadProject().then((saved) => {
      if (cancelled) return;
      if (saved?.version === 1) {
        setDimensions(saved.dimensions);
        setActiveTool(saved.activeTool);
        setBrushColor(saved.brushColor);
        setBackgroundMode(saved.backgroundMode);
        setPalette(saved.palette);
        setLayers(saved.layers.map((layer) => ({ opacity: 100, ...layer })));
        setActiveLayerId(saved.activeLayerId);
        setInitialArtwork(saved.artwork);
        setArtwork(saved.artwork);
        nextLayerId.current = Math.max(...saved.layers.map((layer) => layer.id)) + 1;
      }
      setProjectLoaded(true);
      setSaveStatus('saved');
    }).catch(() => {
      if (cancelled) return;
      setProjectLoaded(true);
      setSaveStatus('unavailable');
    });
    return () => { cancelled = true; };
  }, []);

  React.useEffect(() => {
    if (!projectLoaded || !artwork) return undefined;
    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      saveProject({
        version: 1,
        dimensions,
        activeTool,
        brushColor,
        backgroundMode,
        palette,
        layers,
        activeLayerId,
        artwork,
      }).then(() => setSaveStatus('saved')).catch(() => setSaveStatus('unavailable'));
    }, 500);
    return () => window.clearTimeout(timer);
  }, [projectLoaded, dimensions, activeTool, brushColor, backgroundMode, palette, layers, activeLayerId, artwork]);

  function addColorToPalette() {
    setPalette((colors) => colors.includes(brushColor) ? colors : [...colors, brushColor]);
  }

  function addLayer() {
    const id = nextLayerId.current++;
    setLayers((current) => [...current, { id, name: `Layer ${id}`, visible: true, opacity: 100 }]);
    setActiveLayerId(id);
  }

  function deleteLayer(id) {
    if (layers.length === 1) return;
    const remaining = layers.filter((layer) => layer.id !== id);
    setLayers(remaining);
    if (activeLayerId === id) setActiveLayerId(remaining[remaining.length - 1].id);
  }

  function moveLayer(id, direction) {
    setLayers((current) => {
      const index = current.findIndex((layer) => layer.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const reordered = [...current];
      [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
      return reordered;
    });
  }

  function createNewFile() {
    if (!window.confirm('Start a new file? The current project will be replaced.')) return;
    const defaultColor = '#392d5a';
    setDimensions({ width: 128, height: 128 });
    setActiveTool('pencil');
    setBrushColor(defaultColor);
    setBackgroundMode('transparent');
    setPalette([defaultColor]);
    setLayers([{ id: 1, name: 'Layer 1', visible: true, opacity: 100 }]);
    setActiveLayerId(1);
    setLayerThumbnails({});
    setInitialArtwork(null);
    setArtwork(null);
    nextLayerId.current = 2;
    setProjectKey((key) => key + 1);
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_78%_37%,#222238_0%,#171727_61%)]">
      <header className="relative flex h-[70px] items-center border-b border-[#343348] px-[4.1%] max-[760px]:h-[60px] max-[760px]:px-5">
        <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-[9px] text-xs text-[#d8d3e7] max-[760px]:text-[11px]"><span className="size-1.5 rounded-full bg-lilac shadow-[0_0_9px_#b9a0ff66]" />Untitled canvas <span className="border-l border-[#48465e] pl-[10px] text-[11px] text-[#9290a5]">{saveStatus === 'loading' ? 'Loading…' : saveStatus === 'saving' ? 'Saving…' : saveStatus === 'saved' ? 'Saved locally' : 'Local save unavailable'}</span></div>
        <button type="button" disabled={!projectLoaded} onClick={createNewFile} className="ml-auto rounded border border-[#5b4b82] px-3 py-2 font-mono text-[9px] tracking-[.5px] text-lilac transition hover:bg-[#302b49] disabled:cursor-not-allowed disabled:opacity-35">NEW FILE</button>
      </header>
      {!projectLoaded ? <div className="grid min-h-[calc(100vh-70px)] place-items-center font-mono text-xs text-[#a09db1]">Loading project…</div> : (
      <section style={{ '--left-sidebar-width': `${leftSidebarWidth}px`, '--right-sidebar-width': `${rightSidebarWidth}px` }} className="grid min-h-[calc(100vh-70px)] grid-cols-[var(--left-sidebar-width)_6px_minmax(0,1fr)_6px_var(--right-sidebar-width)] max-[760px]:grid-cols-1 max-[760px]:min-h-[calc(100vh-60px)]" aria-label="Pixel art workspace">
        <aside className="border-r border-[#343348] px-4 py-7 max-[1050px]:px-3 max-[760px]:border-r-0 max-[760px]:border-b max-[760px]:px-6 max-[760px]:py-6">
          <div className="font-mono text-[9px] font-medium tracking-[1.25px] text-[#a09db1]">TOOLS</div>
          <ToolSelector activeTool={activeTool} onSelect={setActiveTool} color={brushColor} onColorChange={setBrushColor} />
          <ColorPalette
            colors={palette}
            activeColor={brushColor}
            onAdd={addColorToPalette}
            onSelect={setBrushColor}
            onRemove={(color) => setPalette((colors) => colors.filter((savedColor) => savedColor !== color))}
          />
        </aside>
        <SidebarResizeHandle label="Left sidebar width" value={leftSidebarWidth} min={170} max={360} onChange={setLeftSidebarWidth} />
        <CanvasPreview key={projectKey} dimensions={dimensions} activeTool={activeTool} brushColor={brushColor} onColorChange={setBrushColor} layers={layers} activeLayerId={activeLayerId} backgroundMode={backgroundMode} initialArtwork={initialArtwork} onArtworkChange={setArtwork} onLayerThumbnailsChange={setLayerThumbnails} />
        <SidebarResizeHandle label="Right sidebar width" value={rightSidebarWidth} min={180} max={360} onChange={setRightSidebarWidth} />
        <aside className="border-l border-[#343348] px-5 py-7 max-[1050px]:px-4 max-[760px]:border-l-0 max-[760px]:border-t max-[760px]:px-6 max-[760px]:py-6">
          <div className="font-mono text-[9px] font-medium tracking-[1.25px] text-[#a09db1]">CANVAS SIZE</div>
          <h2 className="mt-5 mb-2 font-display text-xl font-semibold tracking-[-.5px] text-[#f2effa]">Dimensions</h2>
          <p className="m-0 text-[12px] leading-relaxed text-[#aaa7ba]">Artwork stays anchored at the top-left as you expand or crop the canvas.</p>
          <CanvasSizeForm dimensions={dimensions} onChange={setDimensions} />
          <BackgroundPicker value={backgroundMode} onChange={setBackgroundMode} />
          <LayerPanel
            layers={layers}
            activeLayerId={activeLayerId}
            thumbnails={layerThumbnails}
            onAdd={addLayer}
            onSelect={setActiveLayerId}
            onToggleVisibility={(id) => setLayers((current) => current.map((layer) => layer.id === id ? { ...layer, visible: !layer.visible } : layer))}
            onDelete={deleteLayer}
            onRename={(id, name) => setLayers((current) => current.map((layer) => layer.id === id ? { ...layer, name } : layer))}
            onMove={moveLayer}
            onOpacityChange={(id, opacity) => setLayers((current) => current.map((layer) => layer.id === id ? { ...layer, opacity } : layer))}
          />
        </aside>
      </section>
      )}
    </main>
  );
}
