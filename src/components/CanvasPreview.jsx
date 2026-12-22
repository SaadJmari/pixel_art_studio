import React from 'react';
import FrameTimeline from './FrameTimeline.jsx';

export default function CanvasPreview({ dimensions, activeTool, brushColor, onColorChange, layers, activeLayerId, backgroundMode, initialArtwork, onArtworkChange, onLayerThumbnailsChange }) {
  const { width, height } = dimensions;
  const canvasRef = React.useRef(null);
  const previousFrameRef = React.useRef(null);
  const nextFrameRef = React.useRef(null);
  const layerCanvasesRef = React.useRef(new Map());
  const lastPixelRef = React.useRef(null);
  const nextFrameIdRef = React.useRef(initialArtwork?.frames?.length ? Math.max(...initialArtwork.frames.map((frame) => frame.id)) + 1 : 2);
  const undoStackRef = React.useRef([]);
  const redoStackRef = React.useRef([]);
  const hydratedRef = React.useRef(false);
  const [artworkRevision, setArtworkRevision] = React.useState(0);
  const [frames, setFrames] = React.useState(() => initialArtwork?.frames?.length ? initialArtwork.frames.map((frame) => ({ duration: 200, ...frame })) : [{ id: 1, duration: 200 }]);
  const [activeFrameId, setActiveFrameId] = React.useState(() => initialArtwork?.activeFrameId ?? initialArtwork?.frames?.[0]?.id ?? 1);
  const [playing, setPlaying] = React.useState(false);
  const [onionSkin, setOnionSkin] = React.useState(false);
  const [canUndo, setCanUndo] = React.useState(false);
  const [canRedo, setCanRedo] = React.useState(false);

  function getLayerCanvas(layerId, frameId = activeFrameId) {
    const key = `${frameId}:${layerId}`;
    let canvas = layerCanvasesRef.current.get(key);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      layerCanvasesRef.current.set(key, canvas);
    }
    return canvas;
  }

  function renderComposite() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, width, height);
    for (const layer of layers) {
      const layerCanvas = layerCanvasesRef.current.get(`${activeFrameId}:${layer.id}`);
      if (layer.visible && layerCanvas) {
        context.globalAlpha = (layer.opacity ?? 100) / 100;
        context.drawImage(layerCanvas, 0, 0);
      }
    }
    context.globalAlpha = 1;
  }

  function renderGhostFrame(frameId, target, color) {
    const canvas = target.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, width, height);
    if (frameId === undefined) return;
    for (const layer of layers) {
      const layerCanvas = layerCanvasesRef.current.get(`${frameId}:${layer.id}`);
      if (layer.visible && layerCanvas) {
        context.globalAlpha = (layer.opacity ?? 100) / 100;
        context.drawImage(layerCanvas, 0, 0);
      }
    }
    context.globalAlpha = 1;
    context.globalCompositeOperation = 'source-in';
    context.fillStyle = color;
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = 'source-over';
  }

  function renderOnionSkin() {
    if (!onionSkin) return;
    const currentIndex = frames.findIndex((frame) => frame.id === activeFrameId);
    const previousId = currentIndex > 0 ? frames[currentIndex - 1].id : undefined;
    const nextId = currentIndex < frames.length - 1 ? frames[currentIndex + 1].id : undefined;
    renderGhostFrame(previousId, previousFrameRef, '#f27caa');
    renderGhostFrame(nextId, nextFrameRef, '#63d8cb');
  }

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    for (const frame of frames) {
      for (const layer of layers) {
        const layerCanvas = getLayerCanvas(layer.id, frame.id);
        const previous = document.createElement('canvas');
        previous.width = layerCanvas.width;
        previous.height = layerCanvas.height;
        if (previous.width && previous.height) previous.getContext('2d').drawImage(layerCanvas, 0, 0);
        layerCanvas.width = width;
        layerCanvas.height = height;
        if (previous.width && previous.height) {
          const context = layerCanvas.getContext('2d');
          context.imageSmoothingEnabled = false;
          context.drawImage(previous, 0, 0);
        }
      }
    }
    undoStackRef.current = [];
    redoStackRef.current = [];
    setCanUndo(false);
    setCanRedo(false);
    renderComposite();
  }, [width, height]);

  React.useEffect(() => {
    const validKeys = new Set();
    for (const frame of frames) {
      for (const layer of layers) {
        const key = `${frame.id}:${layer.id}`;
        validKeys.add(key);
        getLayerCanvas(layer.id, frame.id);
      }
    }
    for (const key of layerCanvasesRef.current.keys()) {
      if (!validKeys.has(key)) layerCanvasesRef.current.delete(key);
    }
    const validFrameIds = new Set(frames.map((frame) => frame.id));
    const validLayerIds = new Set(layers.map((layer) => layer.id));
    undoStackRef.current = undoStackRef.current.filter((entry) => validFrameIds.has(entry.frameId) && validLayerIds.has(entry.layerId));
    redoStackRef.current = redoStackRef.current.filter((entry) => validFrameIds.has(entry.frameId) && validLayerIds.has(entry.layerId));
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
    renderComposite();
  }, [frames, layers, activeFrameId]);

  React.useEffect(() => {
    renderOnionSkin();
  }, [frames, layers, activeFrameId, width, height, onionSkin, artworkRevision]);

  React.useEffect(() => {
    if (!playing || frames.length < 2) return undefined;
    const currentIndex = frames.findIndex((frame) => frame.id === activeFrameId);
    const currentFrame = frames[currentIndex];
    const timer = window.setTimeout(() => {
      setActiveFrameId((currentId) => {
        const index = frames.findIndex((frame) => frame.id === currentId);
        return frames[(index + 1) % frames.length].id;
      });
    }, currentFrame?.duration ?? 200);
    return () => window.clearTimeout(timer);
  }, [playing, frames, activeFrameId]);

  React.useEffect(() => {
    if (initialArtwork?.pixels) {
      for (const savedLayer of initialArtwork.pixels) {
        const canvas = getLayerCanvas(savedLayer.layerId, savedLayer.frameId);
        const context = canvas.getContext('2d');
        if (savedLayer.data?.length !== width * height * 4) continue;
        const image = context.createImageData(width, height);
        image.data.set(savedLayer.data);
        context.putImageData(image, 0, 0);
      }
    }
    hydratedRef.current = true;
    renderComposite();
    setArtworkRevision((revision) => revision + 1);
  }, []);

  React.useEffect(() => {
    if (!hydratedRef.current || playing) return;
    const pixels = [];
    for (const frame of frames) {
      for (const layer of layers) {
        const canvas = layerCanvasesRef.current.get(`${frame.id}:${layer.id}`);
        if (!canvas) continue;
        pixels.push({
          frameId: frame.id,
          layerId: layer.id,
          data: new Uint8ClampedArray(canvas.getContext('2d').getImageData(0, 0, width, height).data),
        });
      }
    }
    onArtworkChange({ frames, activeFrameId, pixels });
  }, [frames, activeFrameId, layers, width, height, playing, artworkRevision]);

  React.useEffect(() => {
    if (!hydratedRef.current) return;
    const thumbnails = {};
    for (const layer of layers) {
      const source = layerCanvasesRef.current.get(`${activeFrameId}:${layer.id}`);
      const thumbnail = document.createElement('canvas');
      thumbnail.width = 48;
      thumbnail.height = 48;
      const context = thumbnail.getContext('2d');
      const cellSize = 8;
      for (let y = 0; y < thumbnail.height; y += cellSize) {
        for (let x = 0; x < thumbnail.width; x += cellSize) {
          context.fillStyle = (x / cellSize + y / cellSize) % 2 === 0 ? '#eee' : '#cfcfd0';
          context.fillRect(x, y, cellSize, cellSize);
        }
      }
      if (source) {
        context.imageSmoothingEnabled = false;
        const scale = Math.min(thumbnail.width / width, thumbnail.height / height);
        const drawWidth = width * scale;
        const drawHeight = height * scale;
        context.globalAlpha = (layer.opacity ?? 100) / 100;
        context.drawImage(source, (thumbnail.width - drawWidth) / 2, (thumbnail.height - drawHeight) / 2, drawWidth, drawHeight);
        context.globalAlpha = 1;
      }
      thumbnails[layer.id] = thumbnail.toDataURL('image/png');
    }
    onLayerThumbnailsChange(thumbnails);
  }, [frames, activeFrameId, layers, width, height, artworkRevision]);

  function recordChange() {
    const context = getLayerCanvas(activeLayerId, activeFrameId).getContext('2d');
    undoStackRef.current.push({ frameId: activeFrameId, layerId: activeLayerId, image: context.getImageData(0, 0, width, height) });
    if (undoStackRef.current.length > 50) undoStackRef.current.shift();
    redoStackRef.current = [];
    setCanUndo(true);
    setCanRedo(false);
  }

  function restoreSnapshot(sourceStack, destinationStack) {
    if (!sourceStack.length) return;
    const entry = sourceStack.pop();
    const layerCanvas = layerCanvasesRef.current.get(`${entry.frameId}:${entry.layerId}`);
    if (!layerCanvas) return;
    const context = layerCanvas.getContext('2d');
    destinationStack.push({ frameId: entry.frameId, layerId: entry.layerId, image: context.getImageData(0, 0, width, height) });
    context.putImageData(entry.image, 0, 0);
    renderComposite();
    setArtworkRevision((revision) => revision + 1);
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
  }

  function undo() {
    restoreSnapshot(undoStackRef.current, redoStackRef.current);
  }

  function redo() {
    restoreSnapshot(redoStackRef.current, undoStackRef.current);
  }

  function exportPng() {
    const source = canvasRef.current;
    const scale = 3;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = width * scale;
    exportCanvas.height = height * scale;
    const context = exportCanvas.getContext('2d');
    context.imageSmoothingEnabled = false;
    if (backgroundMode === 'white') {
      context.fillStyle = '#fff';
      context.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    }
    context.drawImage(source, 0, 0, exportCanvas.width, exportCanvas.height);
    const link = document.createElement('a');
    link.download = `pixel-art-${width}x${height}-3x.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
  }

  function getPixelPosition(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
    return {
      x: Math.floor((x / rect.width) * width),
      y: Math.floor((y / rect.height) * height),
    };
  }

  function drawLine(from, to) {
    const context = getLayerCanvas(activeLayerId, activeFrameId).getContext('2d');
    context.fillStyle = brushColor;
    let x = from.x;
    let y = from.y;
    const dx = Math.abs(to.x - x);
    const dy = Math.abs(to.y - y);
    const stepX = x < to.x ? 1 : -1;
    const stepY = y < to.y ? 1 : -1;
    let error = dx - dy;

    while (true) {
      if (activeTool === 'eraser') context.clearRect(x, y, 1, 1);
      else context.fillRect(x, y, 1, 1);
      if (x === to.x && y === to.y) break;
      const doubledError = error * 2;
      if (doubledError > -dy) {
        error -= dy;
        x += stepX;
      }
      if (doubledError < dx) {
        error += dx;
        y += stepY;
      }
    }
    renderComposite();
  }

  function fillArea(point) {
    const canvas = getLayerCanvas(activeLayerId, activeFrameId);
    const context = canvas.getContext('2d');
    const image = context.getImageData(0, 0, width, height);
    const pixels = image.data;
    const start = (point.y * width + point.x) * 4;
    const target = Array.from(pixels.slice(start, start + 4));
    const replacement = [
      Number.parseInt(brushColor.slice(1, 3), 16),
      Number.parseInt(brushColor.slice(3, 5), 16),
      Number.parseInt(brushColor.slice(5, 7), 16),
      255,
    ];

    if (target.every((channel, index) => channel === replacement[index])) return;
    recordChange();

    const stack = [point.y * width + point.x];
    function replacePixel(index) {
      const offset = index * 4;
      if (pixels[offset] !== target[0] || pixels[offset + 1] !== target[1] || pixels[offset + 2] !== target[2] || pixels[offset + 3] !== target[3]) return false;
      pixels.set(replacement, offset);
      return true;
    }

    replacePixel(stack[0]);
    while (stack.length) {
      const index = stack.pop();
      const x = index % width;
      if (x > 0 && replacePixel(index - 1)) stack.push(index - 1);
      if (x < width - 1 && replacePixel(index + 1)) stack.push(index + 1);
      if (index >= width && replacePixel(index - width)) stack.push(index - width);
      if (index < width * (height - 1) && replacePixel(index + width)) stack.push(index + width);
    }

    context.putImageData(image, 0, 0);
    renderComposite();
    setArtworkRevision((revision) => revision + 1);
  }

  function startStroke(event) {
    if (event.button !== 0) return;
    event.preventDefault();
    if (playing) setPlaying(false);
    const pixel = getPixelPosition(event);
    if (!pixel) return;
    if (activeTool === 'picker') {
      const context = canvasRef.current.getContext('2d');
      const [red, green, blue, alpha] = context.getImageData(pixel.x, pixel.y, 1, 1).data;
      if (alpha > 0) {
        const sampledColor = [red, green, blue].map((channel) => channel.toString(16).padStart(2, '0')).join('');
        onColorChange(`#${sampledColor}`);
      }
      return;
    }
    if (activeTool === 'fill') {
      fillArea(pixel);
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    recordChange();
    lastPixelRef.current = pixel;
    drawLine(pixel, pixel);
  }

  function continueStroke(event) {
    if (activeTool === 'fill' || activeTool === 'picker' || !(event.buttons & 1)) return;
    const pixel = getPixelPosition(event);
    if (!pixel) {
      lastPixelRef.current = null;
      return;
    }
    if (lastPixelRef.current) drawLine(lastPixelRef.current, pixel);
    else drawLine(pixel, pixel);
    lastPixelRef.current = pixel;
  }

  function endStroke() {
    lastPixelRef.current = null;
    setArtworkRevision((revision) => revision + 1);
  }

  function addFrame() {
    setPlaying(false);
    const id = nextFrameIdRef.current++;
    for (const layer of layers) {
      const source = getLayerCanvas(layer.id, activeFrameId);
      const copy = document.createElement('canvas');
      copy.width = width;
      copy.height = height;
      copy.getContext('2d').drawImage(source, 0, 0);
      layerCanvasesRef.current.set(`${id}:${layer.id}`, copy);
    }
    const duration = frames.find((frame) => frame.id === activeFrameId)?.duration ?? 200;
    setFrames((current) => [...current, { id, duration }]);
    setActiveFrameId(id);
  }

  function deleteFrame(id) {
    if (frames.length === 1) return;
    setPlaying(false);
    const remaining = frames.filter((frame) => frame.id !== id);
    setFrames(remaining);
    if (activeFrameId === id) {
      const index = frames.findIndex((frame) => frame.id === id);
      setActiveFrameId(remaining[Math.max(0, index - 1)].id);
    }
    if (remaining.length < 2) setPlaying(false);
  }

  function selectFrame(id) {
    setPlaying(false);
    setActiveFrameId(id);
  }

  function updateFrameDuration(duration) {
    if (!Number.isFinite(duration)) return;
    const boundedDuration = Math.max(50, Math.min(2000, duration));
    setFrames((current) => current.map((frame) => frame.id === activeFrameId ? { ...frame, duration: boundedDuration } : frame));
  }

  return (
    <section className="flex min-w-0 flex-col px-[2.5%] pt-0 pb-[17px] max-[760px]:min-h-[460px] max-[760px]:px-5 max-[760px]:pt-0 max-[760px]:pb-[14px]" aria-label="Canvas preview">
      <div className="flex min-h-[55px] flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-[#302f43] py-2">
        <div className="font-mono text-[8px] font-medium tracking-[1.25px] text-[#858297] max-[420px]:hidden">WORKSPACE <span className="px-[7px] text-[#5b596f]">/</span> CANVAS</div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Undo" title="Undo" disabled={!canUndo} onClick={undo} className="grid size-8 place-items-center rounded border border-[#343348] bg-[#202034] font-sans text-lg text-[#b2afc2] transition hover:border-[#5b4b82] hover:text-lilac disabled:cursor-not-allowed disabled:opacity-35">↶</button>
          <button type="button" aria-label="Redo" title="Redo" disabled={!canRedo} onClick={redo} className="grid size-8 place-items-center rounded border border-[#343348] bg-[#202034] font-sans text-lg text-[#b2afc2] transition hover:border-[#5b4b82] hover:text-lilac disabled:cursor-not-allowed disabled:opacity-35">↷</button>
          <div className="ml-1 flex items-center gap-2 font-mono text-[9px] tracking-[.5px] text-lilac"><span className="size-1.5 rounded-full bg-lilac shadow-[0_0_9px_#b9a0ff66]" />{activeTool.toUpperCase()}</div>
        </div>
        <button type="button" onClick={exportPng} className="flex h-8 items-center gap-2 rounded bg-lilac px-3 font-mono text-[9px] font-medium tracking-[.5px] text-[#211b32] transition hover:bg-[#cbbaff]">
          <span className="font-sans text-sm" aria-hidden="true">↓</span>EXPORT PNG
        </button>
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[.3px] text-[#c2bfd0]"><span className="size-1.5 rounded-full bg-lilac shadow-[0_0_9px_#b9a0ff66]" />{width} × {height} px</div>
      </div>
      <div className="relative flex min-h-[450px] flex-1 flex-col items-center justify-center px-3 py-6 max-[760px]:min-h-[360px] max-[420px]:px-[5px] before:absolute before:inset-x-0 before:inset-y-[25px] before:content-[''] before:bg-[radial-gradient(#48465c_1px,transparent_1px)] before:bg-size-[18px_18px] before:opacity-40 before:[mask-image:linear-gradient(90deg,transparent,#000_16%,#000_84%,transparent)]">
        <div className="relative mb-[11px] font-mono text-[8px] font-medium tracking-[1.15px] text-[#858297]">ARTBOARD <span className="ml-[7px] text-[#b5b1c4]">001</span></div>
        <div className={`relative max-h-[82vh] w-[min(92%,860px)] overflow-hidden shadow-[0_18px_60px_#0006,0_0_0_1px_#ffffff15] max-[760px]:w-[88%] max-[420px]:w-[92%] ${backgroundMode === 'white' ? 'bg-white' : 'bg-[#eeeee8] bg-[linear-gradient(45deg,#d6d6cf_25%,transparent_25%),linear-gradient(-45deg,#d6d6cf_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#d6d6cf_75%),linear-gradient(-45deg,transparent_75%,#d6d6cf_75%)] bg-size-[16px_16px] bg-position-[0_0,0_8px,8px_-8px,-8px_0]'}`} style={{ aspectRatio: `${width} / ${height}` }}>
          {onionSkin && (
            <>
              <canvas ref={previousFrameRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-25 [image-rendering:pixelated]" />
              <canvas ref={nextFrameRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] h-full w-full opacity-25 [image-rendering:pixelated]" />
            </>
          )}
          <canvas
            ref={canvasRef}
            className="relative z-10 block h-full w-full touch-none [image-rendering:pixelated]"
            aria-label={`${width} by ${height} pixel canvas. Draw with the pencil.`}
            onPointerDown={startStroke}
            onPointerMove={continueStroke}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
          />
        </div>
      </div>
      <FrameTimeline
        frames={frames}
        activeFrameId={activeFrameId}
        playing={playing}
        onionSkin={onionSkin}
        activeDuration={frames.find((frame) => frame.id === activeFrameId)?.duration ?? 200}
        onSelect={selectFrame}
        onAdd={addFrame}
        onDelete={deleteFrame}
        onDurationChange={updateFrameDuration}
        onTogglePlayback={() => setPlaying((current) => !current)}
        onToggleOnionSkin={() => setOnionSkin((current) => !current)}
      />
    </section>
  );
}
