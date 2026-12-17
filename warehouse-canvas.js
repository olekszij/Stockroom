"use strict";

const warehouseSceneColors = {
  RECEP: "#78e5b4", BULK: "#86b7ff", PICK: "#ffc94d", EXPED: "#ff92ae", STAGE: "#b9a2ff",
  stock: "#fbb47b", blocked: "#ff647f", reserved: "#66bfff", selected: "#fff2a1",
  background: "#ded1ff", deck: "#fff5db", base: "#76618e", frame: "#51435f",
  ink: "#221a2b", route: "#ffe947"
};

const warehouseMarkerColors = {
  action: "#ffe947", target: "#78e5b4", preview: "#f6ecff", done: "#bafe99", error: "#ff92ae"
};

function warehouseMarkerPoint(slot) {
  return [slot.x, slot.y + (slot.rack ? 1.72 : 1.46), slot.z + slot.d * 0.26];
}

function getWarehouseFloor(warehouse) {
  return warehouse === "WH-RETAIL" ? { width: 23, depth: 17, dockX: 8.15, rackZ: -3.2, dockZ: 5.2, crossAisle: 0.9 } :
    { width: 31, depth: 20, dockX: 11.35, rackZ: -4.85, dockZ: 6.55, crossAisle: 1.05 };
}

function layoutWarehouseLocations(locations, floor) {
  const layout = new Map();
  const docks = new Map();
  const racks = new Map();
  for (const { code, type, isDock, modelIndex } of locations) {
    if (isDock) {
      const offset = docks.get(type) || 0;
      const x = (type === "RECEP" ? -1 : 1) * floor.dockX;
      layout.set(code, { x, y: 0.04, z: floor.dockZ - offset * 3.8, w: 4.2, d: 3.5, approach: -1 });
      docks.set(type, offset + 1);
      continue;
    }
    const address = modelIndex !== undefined ? [null, String(Math.floor(modelIndex/3)), String(modelIndex%3+1)] : code.match(/^(.+)-(\d+)$/);
    const key = `${type}/${address ? address[1] : code}`;
    if (!racks.has(key)) {
      const index = [...racks.values()].filter(rack => rack.type === type).length;
      racks.set(key, {
        x: (type === "BULK" ? -8.1 : 5.6) + (index % 2) * 3.42,
        z: floor.rackZ - Math.floor(index / 2) * 2.85,
        type
      });
    }
    const rack = racks.get(key);
    const level = Math.max(0, (Number(address?.[2]) || 1) - 1);
    layout.set(code, { x: rack.x, y: 0.2 + level * 1.8, z: rack.z, w: 3.22, d: 1.92, rack: key, approach: 1 });
  }
  layout.set("STAGE", { x: floor.dockX * 0.22, y: 0.045, z: floor.dockZ, w: 6.2, d: 3.65, approach: -1 });
  return layout;
}

function warehouseAislePoints(source, destination, crossAisle) {
  return [[source.x, source.y + 0.13, source.z],
    [source.x, 0.13, source.z + source.approach * (source.d / 2 + 0.44)],
    [source.x, 0.13, crossAisle], [destination.x, 0.13, crossAisle],
    [destination.x, 0.13, destination.z + destination.approach * (destination.d / 2 + 0.44)],
    [destination.x, destination.y + 0.13, destination.z]];
}

function createWarehouseCanvasScene(container, onSelect) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Canvas 2D indisponible");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.touchAction = "none";
  container.append(canvas);

  const colors = warehouseSceneColors;
  const cubeCorners = [[-1,-1,-1], [1,-1,-1], [1,1,-1], [-1,1,-1], [-1,-1,1], [1,-1,1], [1,1,1], [-1,1,1]];
  const cubeFaces = [
    { corners: [4,5,6,7], shade: 0.83 }, { corners: [5,1,2,6], shade: 0.69 },
    { corners: [1,0,3,2], shade: 0.77 }, { corners: [0,4,7,3], shade: 0.87 },
    { corners: [7,6,2,3], shade: 1 }, { corners: [0,1,5,4], shade: 0.61 }
  ];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let view, floor, layout;
  let width = 0, height = 0;
  let yaw = 0.44, pitch = 0.55, zoom = 1;
  let pointer, frame;
  let hits = [];
  let pallets = new Map();
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function shade(color, multiplier) {
    const rgb = color.slice(1).match(/../g).map(channel => Math.round(parseInt(channel, 16) * multiplier));
    return `rgb(${rgb.join(",")})`;
  }

  function journey(points, progress) {
    const segment = Math.min(points.length - 2, Math.floor(progress * (points.length - 1)));
    const fraction = progress * (points.length - 1) - segment;
    return points[segment].map((start, axis) => start + (points[segment + 1][axis] - start) * fraction);
  }

  function draw(now = performance.now()) {
    if (!view || !width || !height) return;
    const sinYaw = Math.sin(yaw), cosYaw = Math.cos(yaw);
    const sinPitch = Math.sin(pitch), cosPitch = Math.cos(pitch);
    const scale = Math.min(width / (floor.width + 3.2), height / (floor.depth * 0.77 + 6)) * zoom;
    function project(x, y, z) {
      y -= 0.2;
      z -= 1.2;
      const depth = x * sinYaw + z * cosYaw;
      return {
        x: width / 2 + scale * (x * cosYaw - z * sinYaw),
        y: height / 2 - scale * (y * cosPitch - depth * sinPitch),
        depth: depth * cosPitch + y * sinPitch
      };
    }

    const faces = [];
    function box(x, y, z, w, h, d, color, code = null, layer = 2) {
      const projected = cubeCorners.map(([dx, dy, dz]) => project(x + dx * w / 2, y + dy * h / 2, z + dz * d / 2));
      for (const face of cubeFaces) {
        const points = face.corners.map(index => projected[index]);
        const [a, b, c] = points;
        if ((b.x - a.x) * (c.y - a.y) >= (b.y - a.y) * (c.x - a.x)) continue;
        faces.push({ points, color: shade(color, face.shade), layer, code, outline: h >= 0.085 && w >= 0.14 && d >= 0.14,
          depth: points.reduce((sum, point) => sum + point.depth, 0) / points.length });
      }
    }

    box(0, -0.31, 0, floor.width + 0.25, 0.53, floor.depth + 0.25, colors.base, null, 0);
    box(0, -0.047, 0, floor.width, 0.11, floor.depth, colors.deck, null, 1);
    box(0, -0.20, floor.depth / 2 + 1.3, floor.width, 0.25, 2.6, "#ac97dc", null, 0);
    box(0, 0.62, -floor.depth / 2, floor.width, 1.35, 0.25, "#b8a2e8");
    for (const side of [-1, 1]) {
      box(side * (floor.width / 2 - 0.1), 0.18, -1.7, 0.24, 0.36, floor.depth * 0.66, colors.frame);
      box(0, 0.018, floor.crossAisle + side * 1.15, floor.width - 0.7, 0.03, 0.10, "#9d7adc", null, 2);
    }
    for (let x = -floor.width / 2 + 1; x < floor.width / 2 - 0.5; x += 2.1) {
      box(x, 0.022, floor.crossAisle, 1.08, 0.03, 0.076, "#b095d4", null, 2);
    }
    for (let z = floor.crossAisle - 0.9; z < floor.crossAisle + 1.1; z += 0.33) {
      box(0, 0.024, z, 0.72, 0.029, 0.12, "#9d7adc", null, 2);
    }

    const racks = new Map();
    const labels = [];
    for (const { code, type, isDock } of [...view.locations, { code: "STAGE", type: "STAGE", isDock: true }]) {
      const point = layout.get(code);
      const { x, y, z, w, d } = point;
      const color = colors[type] || colors.BULK;
      box(x, y, z, w, 0.12, d, color, code);
      if (code === view.selected) {
        for (const side of [-1, 1]) {
          box(x + side * w / 2, y + 0.07, z, 0.14, 0.06, d, colors.selected);
          box(x, y + 0.07, z + side * d / 2, w, 0.06, 0.14, colors.selected);
        }
      }
      if (!isDock) {
        if (!racks.has(point.rack) || racks.get(point.rack).y < y) racks.set(point.rack, point);
      } else if (type !== "STAGE") {
        for (const side of [-1, 1]) {
          box(x + side * 2.13, 1.1, floor.depth / 2, 0.23, 2.2, 0.25, colors.frame);
        }
        box(x, 2.15, floor.depth / 2, 4.45, 0.24, 0.3, colors.frame);
      }
      labels.push({ code, text: code === "STAGE" ? stockroomText("TRANSIT") : code, color, point: project(x, y + 0.12, z + d / 2 + 0.32) });
    }
    for (const { x, y, z, w, d } of racks.values()) {
      const top = y + 1.13;
      for (const dx of [-1, 1]) {
        for (const dz of [-1, 1]) box(x + dx * w / 2, top / 2, z + dz * d / 2, 0.15, top, 0.15, colors.frame);
      }
      box(x, top, z - d / 2, w, 0.16, 0.16, colors.frame);
    }

    let activeAnimation = false;
    for (const item of pallets.values()) {
      let [x, y, z] = item.point;
      if (item.path) {
        const t = clamp((now - item.start) / 750, 0, 1);
        [x, y, z] = journey(item.path, t);
        if (t < 1) activeAnimation = true;
        else item.path = null;
      }
      box(x, y + 0.05, z, item.w * 1.12, 0.1, item.d * 1.12, "#856652", item.location);
      box(x, y + 0.1 + item.h / 2, z, item.w, item.h, item.d, item.color, item.location);
      box(x, y + 0.1 + item.h / 2, z + item.d / 2 + 0.017, item.w * 0.29, item.h * 0.33, 0.03, "#fff5db", item.location);
    }

    ctx.fillStyle = colors.background;
    ctx.fillRect(0, 0, width, height);
    hits = [];
    faces.sort((a, b) => a.layer - b.layer || a.depth - b.depth);
    for (const { points, color, code, outline } of faces) {
      ctx.beginPath();
      points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      if (outline) {
        ctx.strokeStyle = colors.ink;
        ctx.lineWidth = 1.35;
        ctx.stroke();
      }
      if (code) hits.push({ points, code });
    }
    const from = layout.get(view.route?.from), to = layout.get(view.route?.to);
    if (from && to) {
      const points = warehouseAislePoints(from, to, floor.crossAisle).map(point => project(...point));
      ctx.beginPath();
      points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.strokeStyle = colors.route;
      ctx.lineWidth = 6;
      ctx.stroke();
      const end = points.at(-1), before = points.at(-2);
      const angle = Math.atan2(end.y - before.y, end.x - before.x);
      ctx.beginPath();
      ctx.moveTo(end.x, end.y);
      for (const side of [-1, 1]) {
        ctx.lineTo(end.x - Math.cos(angle + side * 0.55) * 19, end.y - Math.sin(angle + side * 0.55) * 19);
      }
      ctx.closePath();
      ctx.fillStyle = colors.route;
      ctx.fill();
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const marker of view.markers || []) {
      const slot = layout.get(marker.code);
      if (!slot) continue;
      const point = project(...warehouseMarkerPoint(slot));
      ctx.font = `900 ${width < 560 ? 11 : 14}px system-ui, sans-serif`;
      const text = stockroomText(marker.text);
      const margin = ctx.measureText(text).width / 2 + 15;
      point.x = clamp(point.x, margin, width - margin);
      point.y = clamp(point.y, 23, height - 23);
      const anchor = project(slot.x, slot.y + 0.12, slot.z);
      ctx.beginPath();
      ctx.moveTo(point.x, point.y);
      ctx.lineTo(anchor.x, anchor.y);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = colors.ink;
      ctx.stroke();
      labels.push({ ...marker, text, color: warehouseMarkerColors[marker.tone], point, primary: true });
    }
    for (const { text, code, color, point, primary } of labels) {
      ctx.font = `900 ${primary ? (width < 560 ? 11 : 14) : (width < 560 ? 10 : 12)}px system-ui, sans-serif`;
      const w = ctx.measureText(text).width + (primary ? 18 : 12), h = primary ? 30 : 20;
      const x = point.x - w / 2, y = point.y - h / 2;
      ctx.fillStyle = colors.ink;
      ctx.fillRect(x + 3, y + 3, w, h);
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = primary ? 2.5 : 1.5;
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = colors.ink;
      ctx.fillText(text, point.x, point.y);
      hits.push({ code, points: [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }] });
    }
    if (activeAnimation && frame === undefined) frame = requestAnimationFrame(time => { frame = undefined; draw(time); });
  }

  function buildPallets(next) {
    const grouped = new Map();
    for (const row of next.stock) {
      if (!layout.has(row.location)) continue;
      const key = row.licensePlate || row.id;
      if (!grouped.has(row.location)) grouped.set(row.location, new Map());
      const group = grouped.get(row.location);
      const pallet = group.get(key) || { quantity: 0, blocked: false, reserved: false };
      pallet.quantity += row.qty;
      pallet.blocked ||= row.status !== "Disponible";
      pallet.reserved ||= row.reservedQty > 0;
      group.set(key, pallet);
    }
    const current = new Map();
    for (const [location, group] of grouped) {
      const slot = layout.get(location);
      const columns = Math.min(4, group.size);
      const w = Math.min(0.94, slot.w / columns * 0.79);
      const d = Math.min(0.95, slot.d / Math.ceil(group.size / columns) * 0.77);
      let index = 0;
      for (const [key, pallet] of group) {
        const id = `${key}/${location}`;
        const point = [slot.x + (index % columns - (columns - 1) / 2) * (w + 0.11), slot.y + 0.07,
          slot.z + (Math.floor(index / columns) - (Math.ceil(group.size / columns) - 1) / 2) * (d + 0.1)];
        const item = { ...pallet, key, location, point, w, d, h: Math.min(0.84, 0.35 + Math.log10(pallet.quantity + 1) * 0.16),
          color: pallet.blocked ? colors.blocked : pallet.reserved ? colors.reserved : colors.stock };
        const previous = pallets.get(id);
        if (previous?.path) {
          item.start = previous.start;
          item.path = previous.path;
        } else if (!previous && !reducedMotion.matches) {
          const departure = [...pallets.values()].find(old => old.key === key &&
            old.quantity > (grouped.get(old.location)?.get(key)?.quantity || 0));
          if (departure) {
            item.start = performance.now();
            item.path = warehouseAislePoints(layout.get(departure.location), slot, floor.crossAisle);
            item.path[0] = departure.point;
            item.path[item.path.length - 1] = point;
          }
        }
        current.set(id, item);
        index++;
      }
    }
    pallets = current;
  }

  function resize() {
    width = container.clientWidth;
    height = container.clientHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * scale), pixelHeight = Math.round(height * scale);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
  }

  function select(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    for (let index = hits.length - 1; index >= 0; index--) {
      const { points, code } = hits[index];
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const a = points[i], b = points[j];
        if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inside = !inside;
      }
      if (inside) { onSelect(code); return; }
    }
  }

  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, pitch };
    canvas.setPointerCapture?.(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
    if (Math.hypot(dx, dy) < 6 && !pointer.moved) return;
    pointer.moved = true;
    yaw = pointer.yaw - dx * 0.008;
    pitch = clamp(pointer.pitch + dy * 0.007, 0.12, 1.56);
    draw();
  });
  canvas.addEventListener("pointerup", event => {
    if (pointer?.id === event.pointerId && !pointer.moved) select(event);
    pointer = null;
  });
  canvas.addEventListener("pointercancel", () => { pointer = null; });
  canvas.addEventListener("wheel", event => {
    event.preventDefault();
    zoom = clamp(zoom * Math.exp(-event.deltaY * 0.001), 0.65, 4);
    draw();
  }, { passive: false });

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  return {
    update(next) {
      if (view?.warehouse !== next.warehouse) {
        floor = getWarehouseFloor(next.warehouse);
        layout = layoutWarehouseLocations(next.locations, floor);
        pallets.clear();
        yaw = 0.44; pitch = 0.55; zoom = 1;
      }
      buildPallets(next);
      view = next;
      resize();
    },
    reset() { yaw = 0.44; pitch = 0.55; zoom = 1; draw(); },
    top() { yaw = 0; pitch = Math.PI / 2; zoom = 1; draw(); },
    rotate(direction) { yaw += direction * Math.PI / 6; draw(); },
    zoomBy(factor) { zoom = clamp(zoom * factor, 0.65, 4); draw(); },
    dispose() {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
      canvas.remove();
    }
  };
}
