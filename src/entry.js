import { range } from "./range.js";

let reverse = false;
fetch("/graphql", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ query: "query TimelineZoomSettings { configuration { plugins } }" }),
}).then(r => r.json()).then(({data}) => {
  reverse = data?.configuration?.plugins?.timelineZoom?.reverseScroll === true;
}).catch(() => console.warn("Timeline Zoom using default scroll direction"));

let active;
function attach(content) {
  const slider = content.querySelector(".scrubber-slider");
  const indicator = content.querySelector("#scrubber-position-indicator");
  const items = [...slider.querySelectorAll("[data-sprite-item-id]")];
  const tile = parseFloat(items[0]?.style.width);
  if (!indicator || !tile) return;

  const strip = document.createElement("div");
  strip.className = "tz-strip";
  const resize = new ResizeObserver(() => draw());
  const removal = new MutationObserver(() => {
    if (!content.isConnected) close();
  });
  const changes = new MutationObserver(() => {
    if (!content.isConnected || !slider.contains(items[0])) close();
    else draw();
  });
  let level = 0, view, drag;
  function close() {
    changes.disconnect();
    removal.disconnect();
    resize.disconnect();
    strip.remove();
    active = undefined;
  }

  function draw(step = 0) {
    const width = content.clientWidth;
    if (!width) return;
    const progress = Number(indicator.style.transform.match(/translateX\(([\d.]+)%/)?.[1] ?? 0) / 100;
    const next = range(items.length, width, tile, level + step, progress);
    level = next.zoom;
    if (!level) return close();
    const { start, span, slots } = next;
    strip.style.setProperty("--tz-position", ((progress * items.length - start) / span * 100) + "%");
    if (drag) return;
    // Stash supplies the full scene duration through Video.js middleware.
    // A transcoded media element may report only the remaining time or Infinity.
    const duration = document.getElementById("VideoJsPlayer")?.player?.duration?.();
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < slots; i++) {
      // Include both ends of the range while keeping the original sprite aspect ratio.
      const index = Math.floor(start + (slots === 1 ? (span - 1) / 2 : i * (span - 1) / (slots - 1)));
      const source = items[Math.min(items.length - 1, index)];
      const frame = document.createElement("div");
      frame.className = "tz-frame";
      frame.dataset.position = index;
      const crop = (width / slots - tile) / 2;
      Object.assign(frame.style, {
        left: i * 100 / slots + "%", width: 100 / slots + "%",
        backgroundImage: source.style.backgroundImage,
        backgroundSize: source.style.backgroundSize,
        backgroundPositionX: parseFloat(source.style.backgroundPositionX) + crop + "px",
        backgroundPositionY: source.style.backgroundPositionY,
      });
      const label = document.createElement("span");
      label.textContent = source.textContent.split(" - ")[0];
      // Native seeks use equal-width tiles, while VTT timestamps can drift.
      const seconds = label.textContent.split(":").reduce((sum, part) => sum * 60 + Number(part), 0);
      if (Number.isFinite(duration) && duration > 0 && seconds >= 0 && seconds < duration) {
        frame.dataset.position = seconds / duration * items.length;
      }
      frame.append(label);
      fragment.append(frame);
    }
    for (const marker of slider.querySelectorAll("[data-marker-id]")) {
      const position = parseFloat(marker.style.left) / tile;
      if (position < start || position >= start + span) continue;
      const tag = marker.cloneNode(true);
      tag.style.left = (position - start) / span * 100 + "%";
      tag.style.maxWidth = "25%";
      tag.dataset.position = position;
      fragment.append(tag);
    }
    view = next;
    strip.replaceChildren(fragment);
    if (!strip.isConnected) content.append(strip);
  }

  // Hand the seek back to Stash so player state and playback controls stay in sync.
  function seek(position) {
    const index = Math.min(items.length - 1, Math.floor(position));
    const source = items[index];
    source.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    const up = new MouseEvent("mouseup", { bubbles: true });
    Object.defineProperty(up, "offsetX", { value: (position - index) * tile });
    source.dispatchEvent(up);
  }
  strip.onmousedown = e => e.stopPropagation();
  strip.onpointerdown = e => {
    if (e.button || !e.isPrimary) return;
    drag = { x: e.clientX, marker: e.target.closest("[data-position]")?.dataset.position };
    strip.setPointerCapture(e.pointerId);
  };
  strip.onlostpointercapture = () => { drag = undefined; };
  strip.onpointerup = e => {
    if (!drag || !e.isPrimary) return;
    const bounds = strip.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - bounds.left) / bounds.width));
    const selected = Math.abs(e.clientX - drag.x) < 4 && drag.marker;
    drag = undefined;
    seek(selected ? Number(selected) : view.start + x * view.span);
  };
  resize.observe(content);
  changes.observe(indicator, { attributes: true, attributeFilter: ["style"] });
  changes.observe(slider, { childList: true });
  removal.observe(document.body, { childList: true, subtree: true });
  return { content, draw, close };
}

let delta = 0, last = 0;
document.addEventListener("wheel", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.buttons || !e.deltaY ||
      Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const content = e.target.closest?.(".scrubber-wrapper .scrubber-content");
  if (!content?.querySelector(".scrubber-slider [data-sprite-item-id]")) return;
  e.preventDefault();
  e.stopPropagation();
  if (e.timeStamp - last > 200 || delta * e.deltaY < 0) delta = 0;
  last = e.timeStamp;
  delta += e.deltaMode ? Math.sign(e.deltaY) * 100 : e.deltaY;
  if (Math.abs(delta) < 50) return;
  const step = Math.sign(delta) * (reverse ? -1 : 1);
  delta = 0;
  if (active?.content !== content) {
    active?.close();
    if (step < 0) return;
    active = attach(content);
  }
  active?.draw(step);
}, { passive: false, capture: true });
