import * as THREE from 'three';
import { OrbitControls } from './vendor/three/jsm/controls/OrbitControls.js';

const colors = warehouseSceneColors;

function aisleRoute(source, destination, crossAisle) {
  return warehouseAislePoints(source, destination, crossAisle).map(point => new THREE.Vector3(...point));
}

function disposeChildren(group) {
  for (const child of group.children) {
    child.traverse(object => {
      object.geometry?.dispose();
      if (object.isSprite) {
        object.material.map.dispose();
        object.material.dispose();
      }
      if (object.userData.ownMaterial) object.material.dispose();
    });
  }
  group.clear();
}

export function createWarehouseScene(container, onSelect) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.touchAction = 'none';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.append(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(colors.background);
  const camera = new THREE.OrthographicCamera(-12, 12, 8, -8, 0.1, 160);
  const controls = new OrbitControls(camera, canvas);
  controls.minPolarAngle = 0.03;
  controls.maxPolarAngle = Math.PI / 2.3;
  controls.minZoom = 0.65;
  controls.maxZoom = 4;
  controls.enablePan = false;
  controls.target.set(0, 0.2, 1.2);
  controls.mouseButtons.RIGHT = THREE.MOUSE.ROTATE;

  const sun = new THREE.DirectionalLight('#fff3e5', 1.65);
  sun.position.set(-4, 12, 6);
  scene.add(sun, new THREE.HemisphereLight('#ffffff', '#b99bd0', 2.4));
  const structure = new THREE.Group();
  const inventory = new THREE.Group();
  const indicators = new THREE.Group();
  scene.add(structure, inventory, indicators);

  const materials = new Map();
  const edgeMaterial = new THREE.LineBasicMaterial({ color: colors.ink });
  const hitTargets = [];
  let layout;
  let warehouse;
  let language;
  let bounds;
  let inventoryKey;
  let oldPositions = new Map();
  let moves = [];
  let frame = 0;
  let pointerStart;

  function box(group, x, y, z, width, height, depth, color) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.83 }));
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), materials.get(color));
    mesh.position.set(x, y, z);
    if (height >= 0.085 && width >= 0.14 && depth >= 0.14) {
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), edgeMaterial));
    }
    group.add(mesh);
    return mesh;
  }

  function label(group, title, x, y, z, color, primary = false) {
    title = stockroomText(title);
    const surface = document.createElement('canvas');
    surface.width = Math.max(260, 100 + title.length * 22);
    surface.height = 116;
    const ctx = surface.getContext('2d');
    const width = surface.width;
    ctx.fillStyle = colors.ink;
    ctx.fillRect(12, 14, width - 18, 98);
    ctx.fillStyle = color;
    ctx.fillRect(5, 5, width - 20, 98);
    ctx.lineWidth = primary ? 10 : 7;
    ctx.strokeStyle = colors.ink;
    ctx.strokeRect(5, 5, width - 20, 98);
    ctx.font = '900 48px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = colors.ink;
    ctx.fillText(title, (width - 10) / 2, 54, width - 36);
    const texture = new THREE.CanvasTexture(surface);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false, sizeAttenuation: false }));
    sprite.position.set(x, y, z);
    const height = primary ? 0.96 : 0.65;
    sprite.scale.set(height * width / surface.height, height, 1);
    sprite.renderOrder = primary ? 8 : 5;
    group.add(sprite);
    return sprite;
  }

  function drawBuilding() {
    const { width, depth, crossAisle, dockX, dockZ, rackZ } = bounds;
    const frontage = depth / 2;
    const concrete = colors.deck;
    const steel = colors.frame;
    const yellow = '#a27ade';
    const paint = (x, z, w, d, color = yellow) => box(structure, x, 0.025, z, w, 0.024, d, color);
    box(structure, 0, -0.29, 0, width + 0.36, 0.56, depth + 0.36, colors.base);
    box(structure, 0, -0.055, 0, width, 0.13, depth, concrete);
    box(structure, 0, -0.17, frontage + 1.48, width, 0.21, 3.0, '#ac97dc');
    box(structure, 0, 0.62, -frontage + 0.17, width, 1.35, 0.25, '#b8a2e8');
    for (const x of [-width / 2 + 0.17, width / 2 - 0.17]) {
      box(structure, x, 0.21, -2.0, 0.23, 0.45, depth * 0.65, steel);
    }
    for (const x of [-width / 2 + 0.5, -width / 4, 0, width / 4, width / 2 - 0.5]) {
      box(structure, x, 1.1, -frontage + 0.27, 0.19, 2.2, 0.24, steel);
    }
    const rail = width / 2 - 0.35;
    for (const side of [-1, 1]) {
      paint(0, crossAisle + side * 1.25, width - 0.7, 0.065);
      paint(side * rail, crossAisle, 0.06, 2.5);
      const x = side * dockX;
      for (const edge of [-1, 1]) {
        paint(x + edge * 2.25, (dockZ + crossAisle) / 2, 0.055, dockZ - crossAisle, '#fdf1d6');
        box(structure, x + edge * 2.15, 1.15, frontage - 0.1, 0.24, 2.3, 0.3, steel);
        const bollard = box(structure, x + edge * 2.32, 0.42, frontage - 0.65, 0.16, 0.84, 0.16, yellow);
        bollard.rotation.y = Math.PI / 4;
        box(structure, x + edge * 1.7, -0.042, frontage + 1.22, 0.075, 0.04, 2.18, '#e8e1cd');
      }
      box(structure, x, 2.27, frontage - 0.1, 4.48, 0.27, 0.35, steel);
      box(structure, x, 1.97, frontage - 0.09, 3.95, 0.24, 0.12, '#abb7c4');
      box(structure, x, 0.02, frontage - 0.06, 3.65, 0.07, 0.68, '#718392');
    }
    for (let x = -rail + 0.45; x < rail; x += 2.2) paint(x, crossAisle, 1.08, 0.065, '#e5e9e9');
    const separation = [0, width / 2 - 0.74];
    for (const x of separation) {
      paint(x, (rackZ + crossAisle) / 2, 0.88, crossAisle - rackZ - 2.5, '#a2b7b2');
      for (let z = crossAisle - 0.95; z <= crossAisle + 0.99; z += 0.31) paint(x, z, 0.7, 0.13, '#edf0e3');
    }
    if (width > 25) {
      paint(-6.4, rackZ, 8.5, 3.05, '#bac6d6');
      label(structure, 'RÉSERVE', -6.4, 0.18, rackZ + 2.4, colors.BULK);
    }
    paint(6.6, rackZ, 6.25, 3.05, '#c6c2ac');
    label(structure, 'PICKING', 7.0, 0.18, rackZ + 2.4, colors.PICK);
    for (const x of [3.65, 0.65]) {
      box(structure, x, 0.37, rackZ + 3.0, 0.14, 0.75, 0.58, steel);
    }
    box(structure, 2.15, 0.75, rackZ + 3.0, 3.25, 0.15, 0.86, '#778e9c');
    box(structure, 2.7, 0.94, rackZ + 2.95, 0.5, 0.25, 0.5, '#c59767');
    box(structure, 1.5, 0.97, rackZ + 2.97, 0.67, 0.31, 0.49, '#c59767');
  }

  function drawStructure(locations) {
    disposeChildren(structure);
    hitTargets.length = 0;
    bounds = getWarehouseFloor(warehouse);
    layout = layoutWarehouseLocations(locations, bounds);
    drawBuilding();
    const posts = new Map();
    const targets = [...locations, { code: 'STAGE', type: 'STAGE', isDock: true }];
    for (const { code, type, isDock } of targets) {
      const point = layout.get(code);
      const { x, y, z, w, d } = point;
      const color = colors[type] || colors.BULK;
      const shelf = box(structure, x, y, z, w, 0.12, d, color);
      shelf.userData.code = code;
      hitTargets.push(shelf);
      box(structure, x, y, z + d / 2, w, 0.16, 0.09, isDock ? color : '#465a76');
      if (isDock) {
        for (const side of [-1, 1]) {
          box(structure, x + side * w / 2, y + 0.07, z, 0.065, 0.025, d, '#fff3d3');
          for (let mark = -1; mark <= 1; mark++) {
            box(structure, x + mark * w / 3.1, y + 0.07, z + side * d / 2, 0.73, 0.025, 0.065, '#fff3d3');
          }
        }
      } else {
        const rack = posts.get(point.rack);
        if (!rack || rack.y < y) posts.set(point.rack, point);
      }
      const sign = label(structure, type === 'STAGE' ? 'TRANSIT' : code, x, y + (isDock ? 0.19 : 0.1), z + d / 2 + 0.44, color);
      sign.userData.code = code;
      hitTargets.push(sign);
    }
    for (const { x, y, z, w, d } of posts.values()) {
      const height = y + 1.18;
      for (const xSign of [-1, 1]) {
        for (const zSign of [-1, 1]) {
          box(structure, x + xSign * w / 2, height / 2, z + zSign * d / 2, 0.12, height, 0.12, '#3e536e');
        }
      }
      box(structure, x, height - 0.08, z - d / 2, w, 0.13, 0.13, '#3e536e');
    }
  }

  function drawStock(rows) {
    disposeChildren(inventory);
    const positions = new Map();
    const stockAt = new Map();
    moves = [];
    for (const row of rows) {
      if (!layout.has(row.location)) continue;
      if (!stockAt.has(row.location)) stockAt.set(row.location, new Map());
      const pallets = stockAt.get(row.location);
      const key = row.licensePlate || row.id;
      if (!pallets.has(key)) pallets.set(key, []);
      pallets.get(key).push(row);
    }
    const departing = new Map();
    for (const entry of oldPositions.values()) {
      const current = stockAt.get(entry.location)?.get(entry.key);
      const remaining = current?.reduce((sum, row) => sum + row.qty, 0) || 0;
      if (entry.quantity > remaining) departing.set(entry.key, entry);
    }
    for (const [location, pallets] of stockAt) {
      const point = layout.get(location);
      const columns = Math.min(4, pallets.size);
      const levels = Math.ceil(pallets.size / columns);
      const width = Math.min(0.92, (point.w - 0.2) / columns * 0.82);
      const depth = Math.min(0.98, (point.d - 0.16) / levels * 0.8);
      let index = 0;
      for (const [key, lines] of pallets) {
        const x = point.x + ((index % columns) - (columns - 1) / 2) * (width + 0.12);
        const z = point.z + (Math.floor(index / columns) - (levels - 1) / 2) * (depth + 0.1);
        const pallet = new THREE.Group();
        const color = lines.some(row => row.status !== 'Disponible') ? colors.blocked :
          lines.some(row => row.reservedQty > 0) ? colors.reserved : colors.stock;
        const height = Math.min(0.85, 0.35 + Math.log10(1 + lines.reduce((sum, row) => sum + row.qty, 0)) * 0.16);
        box(pallet, 0, 0.045, 0, width * 1.12, 0.09, depth * 1.12, '#856652');
        box(pallet, 0, 0.09 + height / 2, 0, width, height, depth, color);
        box(pallet, 0, 0.09 + height / 2, depth / 2 + 0.014, width * 0.29, height * 0.33, 0.025, '#fff5db');
        pallet.traverse(object => { object.userData.code = location; });
        inventory.add(pallet);
        const identity = `${key}/${location}`;
        const to = new THREE.Vector3(x, point.y + 0.075, z);
        const quantity = lines.reduce((sum, row) => sum + row.qty, 0);
        positions.set(identity, { key, location, quantity, position: to });
        const previous = departing.get(key);
        if (!oldPositions.has(identity) && previous && !reducedMotion.matches) {
          pallet.position.copy(previous.position);
          const points = aisleRoute(layout.get(previous.location), point, bounds.crossAisle);
          points[0] = previous.position;
          points[points.length - 1] = to;
          const path = new THREE.CurvePath();
          for (let step = 1; step < points.length; step++) {
            if (!points[step - 1].equals(points[step])) path.add(new THREE.LineCurve3(points[step - 1], points[step]));
          }
          moves.push({ pallet, path });
        } else {
          pallet.position.copy(to);
        }
        index++;
      }
    }
    oldPositions = positions;
  }

  function drawRoute(points) {
    function overlay(positions, color, order) {
      const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, depthTest: false, depthWrite: false });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.renderOrder = order;
      mesh.userData.ownMaterial = true;
      indicators.add(mesh);
    }

    function ribbon(width, color, order) {
      const positions = [];
      for (let i = 1; i < points.length; i++) {
        const start = points[i - 1], end = points[i];
        const dx = end.x - start.x, dz = end.z - start.z;
        const length = Math.hypot(dx, dz);
        if (length < 0.001) continue;
        const x = -dz / length * width / 2, z = dx / length * width / 2;
        const a = [start.x + x, start.y, start.z + z], b = [start.x - x, start.y, start.z - z];
        const c = [end.x + x, end.y, end.z + z], d = [end.x - x, end.y, end.z - z];
        positions.push(...a, ...b, ...c, ...c, ...b, ...d);
      }
      if (positions.length) overlay(positions, color, order);
    }
    ribbon(0.39, colors.ink, 3);
    ribbon(0.25, colors.route, 4);
    const tip = points.at(-1), previous = points.at(-2);
    const angle = Math.atan2(tip.z - previous.z, tip.x - previous.x);
    function arrow(length, halfWidth, inset, color, order) {
      const x = Math.cos(angle), z = Math.sin(angle);
      const backX = tip.x - x * length, backZ = tip.z - z * length;
      overlay([tip.x - x * inset, tip.y, tip.z - z * inset,
        backX + z * halfWidth, tip.y, backZ - x * halfWidth,
        backX - z * halfWidth, tip.y, backZ + x * halfWidth], color, order);
    }
    arrow(0.9, 0.43, 0, colors.ink, 5);
    arrow(0.81, 0.32, 0.12, colors.route, 6);
  }

  function drawIndicators(selected, route, markers = []) {
    disposeChildren(indicators);
    const point = layout.get(selected);
    if (point) {
      const { x, y, z, w, d } = point;
      for (const side of [-1, 1]) {
        box(indicators, x + side * (w / 2 + 0.09), y + 0.08, z, 0.14, 0.06, d + 0.2, colors.selected);
        box(indicators, x, y + 0.08, z + side * (d / 2 + 0.09), w + 0.2, 0.06, 0.14, colors.selected);
      }
    }
    const source = layout.get(route?.from);
    const destination = layout.get(route?.to);
    if (source && destination) drawRoute(aisleRoute(source, destination, bounds.crossAisle));
    for (const marker of markers) {
      const slot = layout.get(marker.code);
      if (!slot) continue;
      const position = warehouseMarkerPoint(slot);
      const pin = label(indicators, marker.text, ...position, warehouseMarkerColors[marker.tone], true);
      pin.userData.code = marker.code;
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(slot.x, slot.y + 0.1, slot.z), new THREE.Vector3(...position)
      ]), new THREE.LineBasicMaterial({ color: colors.ink, depthTest: false, depthWrite: false }));
      line.renderOrder = 7;
      line.userData.ownMaterial = true;
      indicators.add(line);
    }
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function render() {
    renderer.render(scene, camera);
  }

  function animate() {
    cancelAnimationFrame(frame);
    if (!moves.length) return;
    const start = performance.now();
    function step(time) {
      const progress = Math.min((time - start) / 790, 1);
      const easing = progress * progress * (3 - 2 * progress);
      for (const move of moves) {
        move.path.getPoint(easing, move.pallet.position);
      }
      render();
      if (progress < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height || !bounds) return;
    const aspect = width / height;
    const viewWidth = Math.max(bounds.width + 3.2, (bounds.depth * 0.77 + 6) * aspect);
    camera.left = -viewWidth / 2;
    camera.right = viewWidth / 2;
    camera.top = viewWidth / aspect / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }

  function reset() {
    camera.position.set(13, 19, 27);
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    controls.update();
    render();
  }

  const raycaster = new THREE.Raycaster();
  function select(event) {
    if (!pointerStart || Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 7) return;
    const rect = canvas.getBoundingClientRect();
    const pointer = new THREE.Vector2((event.clientX - rect.left) / rect.width * 2 - 1,
      -(event.clientY - rect.top) / rect.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const markerHits = indicators.children.filter(object => object.isSprite);
    const hit = raycaster.intersectObjects([...hitTargets, ...inventory.children, ...markerHits], true).find(entry => entry.object.userData.code);
    if (hit?.object.userData.code) onSelect(hit.object.userData.code);
  }

  canvas.addEventListener('pointerdown', event => { pointerStart = { x: event.clientX, y: event.clientY }; });
  canvas.addEventListener('pointerup', select);
  controls.addEventListener('change', render);
  const observer = new ResizeObserver(resize);
  observer.observe(container);

  return {
    update(view) {
      const changedWarehouse = warehouse !== view.warehouse;
      if (changedWarehouse || language !== stockroomLanguage) {
        warehouse = view.warehouse;
        language = stockroomLanguage;
        if (changedWarehouse) oldPositions.clear();
        drawStructure(view.locations);
        if (changedWarehouse) reset();
      }
      const nextKey = JSON.stringify(view.stock);
      if (changedWarehouse || inventoryKey !== nextKey) {
        inventoryKey = nextKey;
        drawStock(view.stock);
        animate();
      }
      drawIndicators(view.selected, view.route, view.markers);
      resize();
    },
    reset,
    top() {
      camera.position.set(0, 28, 2.2);
      camera.zoom = 1;
      camera.updateProjectionMatrix();
      controls.update();
      render();
    },
    rotate(direction) {
      const offset = camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), direction * Math.PI / 6);
      camera.position.copy(offset.add(controls.target));
      controls.update();
      render();
    },
    zoomBy(factor) {
      camera.zoom = THREE.MathUtils.clamp(camera.zoom * factor, controls.minZoom, controls.maxZoom);
      camera.updateProjectionMatrix();
      controls.update();
      render();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      for (const group of [structure, inventory, indicators]) disposeChildren(group);
      for (const material of materials.values()) material.dispose();
      edgeMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    }
  };
}
