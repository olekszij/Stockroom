"use strict";

const warehouse3DLocationTypes = {
  RECEP: "Réception", BULK: "Réserve palettes", PICK: "Picking", EXPED: "Expédition", STAGE: "Transit"
};

let warehouse3DScene;
let warehouse3DModule;

function warehouseHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function warehouseViewData(state, ui) {
  const warehouse = ui.activeWarehouse;
  const locations = state.locations.filter(location => location.warehouse === warehouse);
  const stock = state.stock.filter(row => row.warehouse === warehouse);
  const data = { warehouse, locations, stock };
  data.context = warehouseExerciseContext(state, ui, data);
  const stocked = stock.find(row => row.location !== "STAGE");
  const fallback = data.context.line?.from || data.context.route?.from ||
    ([2, 8].includes(ui.warehouseExercise) ? stocked?.location : null) ||
    ([6, 9].includes(ui.warehouseExercise) ? locations.find(location => location.type === "EXPED")?.code : null);
  const code = ui.warehouse3DLocation || fallback;
  data.location = code === "STAGE" ? { code, type: "STAGE" } : (locations.find(location => location.code === code) || locations[0]);
  data.selected = data.location?.code;
  data.guide = warehouseMapGuide(ui, data);
  data.route = data.guide.route;
  data.markers = data.guide.markers;
  return data;
}

function warehouseMapGuide(ui, data) {
  const exercise = ui.warehouseExercise;
  const { line, route, destination, choices, replenishment } = data.context;
  const inbound = data.locations.find(location => location.type === "RECEP")?.code;
  const outbound = data.locations.find(location => location.type === "EXPED")?.code;
  const marker = (code, text, tone = "action") => ({ code, text, tone });
  let title = "", detail = "", markers = [], path = route;

  if (line && route) {
    const pick = line.workType === "Pick";
    title = exercise === 9 ? `Scanner ${pick ? route.from : route.to}` : pick ? "Prendre la palette" : "Déposer la palette";
    detail = `${line.licensePlate} · ${line.qty} × ${line.sku} · ${route.from} → ${route.to}`;
    markers = [marker(route.from, pick ? "PRENDRE" : "TRANSIT"), marker(route.to, pick ? "TRANSIT" : "DÉPOSER", "target")];
    if (pick && destination && destination !== route.to) markers.push(marker(destination, "PUIS DÉPOSER", "preview"));
  } else {
    switch (exercise) {
      case 1:
        title = data.warehouse;
        detail = `${data.locations.length} emplacements · Changez d’entrepôt dans le bandeau.`;
        markers = [marker(inbound, "RÉCEPTION"), marker(outbound, "EXPÉDITION", "target")];
        break;
      case 2:
        title = "Comparer le stock physique et réservable";
        detail = "Bloquez une LP. La palette reste en place et change de couleur.";
        markers = [marker(data.selected, "PALETTES À CONTRÔLER")];
        break;
      case 3:
        title = "Une nouvelle palette apparaît au quai";
        detail = "Validez une ligne de réception pour générer sa plaque LP.";
        markers = [marker(inbound, "QUAI DE RÉCEPTION")];
        break;
      case 4:
        title = "Le quai, le transit, puis le rangement";
        detail = "Réceptionnez une palette pour tracer son trajet réel.";
        markers = [marker(inbound, "1 / PRENDRE"), marker("STAGE", "2 / TRANSIT", "preview")];
        break;
      case 5:
        title = "La directive choisit le rangement";
        detail = choices[0] ? `${choices[0].code} · ${choices[0].directive.id || choices[0].directive.name} · ${choices[0].freeSpace} unités libres` : "Aucun emplacement proposé.";
        markers = [marker(inbound, "DÉPART"), marker(route?.to, "EMPLACEMENT PROPOSÉ", "target")];
        break;
      case 6:
      case 9:
        title = exercise === 6 ? "Lancer une vague de préparation" : "Préparer une commande à scanner";
        detail = "La vague crée les prélèvements qui alimentent le quai d’expédition.";
        markers = [marker(outbound, "QUAI D’EXPÉDITION", "target")];
        break;
      case 7:
        title = "Remplir le picking depuis la réserve";
        if (replenishment) {
          const rule = replenishmentRule;
          detail = `${replenishment.available} disponibles · Min ${rule.min} / Max ${rule.max}`;
          const source = replenishment.lines[0]?.row.location;
          markers = [marker(source, "RÉSERVE"), marker(rule.to, "PICKING À REMPLIR", "target")];
          if (source) path = { from: source, to: rule.to };
        } else detail = "Sélectionnez WH-MAIN pour utiliser la règle Min/Max.";
        break;
      case 8:
        title = "Compter le stock à un emplacement";
        detail = `${data.selected || "Emplacement à choisir"} · Le comptage affiche l’écart et met le stock à jour.`;
        markers = [marker(data.selected, "EMPLACEMENT À COMPTER")];
        break;
    }
  }
  const result = ui.warehouseFeedback?.marker;
  if (result) {
    if (["receive", "ship"].includes(ui.warehouseFeedback.command)) title = result.text;
    markers = [...markers.filter(entry => entry.code !== result.code), result];
    if (!line && ui.warehouseFeedback.route) {
      path = ui.warehouseFeedback.route;
      title = result.text;
      detail = ui.warehouseFeedback.message;
    }
  }
  return { title, detail, markers: markers.filter(entry => entry.code), route: path };
}

function warehouseExerciseLink(id, label) {
  return `<a class="warehouse-course-link" href="${warehouseLessonHref(id)}" data-action="warehouse-3d-lesson" data-lesson-id="${id}">${label} →</a>`;
}

function renderWarehouse3DView(state, ui) {
  const data = warehouseViewData(state, ui);
  const location = data.location;
  const stock = data.stock.filter(row => row.location === data.selected);
  const profile = D365_SETUP.locationProfiles.find(entry => entry.id === location?.profile);
  const zone = D365_SETUP.zones.find(entry => entry.id === location?.zone);
  const total = stock.reduce((sum, row) => sum + row.qty, 0);
  const available = stock.reduce((sum, row) => sum + (row.status === "Disponible" ? row.qty - (row.reservedQty || 0) : 0), 0);
  const legend = Object.entries(warehouse3DLocationTypes).map(([type, label]) =>
    `<li><span class="warehouse-swatch" data-type="${type}"></span>${label}</li>`).join("");

  return `
    <section class="warehouse-3d" aria-labelledby="warehouse-3d-title">
      <header class="warehouse-heading">
        <div>
          <p>FR01 / Ivry / ${warehouseHTML(data.warehouse)}</p>
          <h1 id="warehouse-3d-title">Entrepôt 3D</h1>
        </div>
        <div class="warehouse-exercise-choice">
          <label for="warehouse-exercise">Exercice du cours</label>
          <select class="input-select" id="warehouse-exercise" data-action="warehouse-3d-exercise">
            ${warehouseExercises.map((label, index) => `<option value="${index}" ${ui.warehouseExercise === index ? "selected" : ""}>${index ? `${index}. ` : ""}${label}</option>`).join("")}
          </select>
        </div>
      </header>
      <div class="warehouse-grid">
        <div class="warehouse-map">
          <div class="warehouse-map-tools">
            <strong>Plan interactif <span>· ${data.locations.length} emplacements</span></strong>
            <div class="warehouse-camera" aria-label="Caméra">
              <button type="button" class="btn btn-secondary btn-sm" data-action="warehouse-3d-camera" data-direction="-1" aria-label="Tourner à gauche">↶</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="warehouse-3d-camera" data-direction="reset">Vue initiale</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="warehouse-3d-camera" data-direction="top" aria-label="Vue du dessus">Dessus</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="warehouse-3d-camera" data-direction="zoom-out" aria-label="Réduire le zoom">−</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="warehouse-3d-camera" data-direction="zoom-in" aria-label="Agrandir le plan">+</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="warehouse-3d-camera" data-direction="1" aria-label="Tourner à droite">↷</button>
            </div>
          </div>
          ${data.guide.title ? `<div class="warehouse-map-guide" aria-live="polite">
            <strong>${warehouseHTML(data.guide.title)}</strong><span>${warehouseHTML(data.guide.detail)}</span>
          </div>` : ""}
          <div class="warehouse-scene" id="warehouse-3d-scene"><p role="status">Chargement du plan 3D…</p></div>
          <ul class="warehouse-legend" aria-label="Zones du plan">${legend}</ul>
        </div>
        <div class="warehouse-side">
        ${ui.warehouseExercise !== 2 ? renderWarehouseExercise(state, ui, data, data.context) : ""}
        <aside class="warehouse-inspector" aria-labelledby="warehouse-location-label">
          <label for="warehouse-location" id="warehouse-location-label">Emplacement</label>
          <select class="input-select" id="warehouse-location" data-action="warehouse-3d-location">
            ${[...data.locations, { code: "STAGE", type: "STAGE" }].map(entry => `
              <option value="${warehouseHTML(entry.code)}" ${entry.code === data.selected ? "selected" : ""}>${warehouseHTML(entry.code)} — ${warehouse3DLocationTypes[entry.type]}</option>`).join("")}
          </select>
          <dl class="warehouse-location-details">
            ${zone ? `<div><dt>Zone</dt><dd>${warehouseHTML(zone.name)}</dd></div>` : ""}
            ${profile ? `<div><dt>Profil</dt><dd>${warehouseHTML(profile.name)}</dd></div>` : ""}
            <div><dt>Stock physique</dt><dd>${total}${Number.isFinite(location?.capacity) ? ` / ${location.capacity}` : ""}</dd></div>
            <div><dt>Stock réservable</dt><dd>${available}</dd></div>
          </dl>
          <h2>Plaques LP et stock</h2>
          ${ui.warehouseExercise === 2 ? (stockroomLanguage === "ru" ? renderStockroomTeacherCurrentAction(ui, data, state) :
            `<p class="warehouse-exercise-observe">${warehouseHTML(getStockroomTheory(2).observe)}</p>`) : ""}
          ${ui.warehouseExercise === 2 ? renderWarehouseFeedback(ui) : ""}
          ${stock.length ? `<ul class="warehouse-pallets">${stock.map(row => `
            <li>
              <strong>${warehouseHTML(row.licensePlate || row.id)}</strong>
              <span>${warehouseHTML(row.sku)} · ${row.qty} unités</span>
              <small>${warehouseHTML(row.status)}${row.reservedQty ? ` · ${row.reservedQty} réservées` : ""}${row.batch ? ` · ${warehouseHTML(row.batch)}` : ""}${row.expDate ? ` · ${warehouseHTML(row.expDate)}` : ""}</small>
              ${ui.warehouseExercise === 2 ? warehouseCommandButton(row.status === "Disponible" ? "Bloquer la LP" : "Débloquer la LP", "status", {
                licensePlate: row.licensePlate, location: data.selected, status: row.status === "Disponible" ? "Bloqué" : "Disponible"
              }, "secondary") : ""}
              ${ui.warehouseExercise === 2 && row.status === "Disponible" ? warehouseCommandButton("Mettre en quarantaine", "status", {
                licensePlate: row.licensePlate, location: data.selected, status: "Quarantaine"
              }, "secondary") : ""}
            </li>`).join("")}</ul>` : '<p class="warehouse-muted">Emplacement vide.</p>'}
          ${ui.warehouseExercise === 2 ? (stockroomLanguage === "ru" ? renderStockroomTeacherControls(2) : renderWarehouseTheory(2, true)) : ""}
        </aside>
        </div>
      </div>
    </section>`;
}

const warehouseExercises = ["Plan et stock", "Hiérarchie D365", "Statuts d’inventaire", "Réception fournisseur",
  "Travaux Pick / Put", "Directives d’emplacement", "Vagues et expédition", "Réapprovisionnement Min/Max",
  "Inventaire tournant", "Terminal mobile et clôture"];

function warehouseExerciseContext(state, ui, data) {
  const exercise = ui.warehouseExercise;
  const type = { 6: "SO", 7: "REPLEN", 9: "SO" }[exercise];
  const works = state.works.filter(work => work.warehouse === data.warehouse && work.status !== "Closed" &&
    work.status !== "Cancelled" && (!type || type === work.orderType));
  const work = works.find(entry => entry.id === ui.warehouseWorkId) || works[0];
  const line = work?.lines.find(entry => entry.status !== "Closed");
  if (line && [4, 6, 7, 9].includes(exercise)) {
    const put = line.workType === "Put" ? line : work.lines.find(entry => entry.lineNum === line.lineNum + 1);
    const storage = data.locations.filter(location => !location.isDock);
    const destination = put?.to || storage.find(location => location.code === ui.warehousePutLocation)?.code || storage[0]?.code;
    return { works, work, line, storage, destination, route: { from: line.from, to: line.workType === "Pick" ? line.to : destination } };
  }
  if (exercise === 5) {
    const sku = ui.warehouseDirectiveSku || "CAF-1KG";
    const choices = getPutawayChoices(state, sku, data.warehouse);
    const dock = data.locations.find(location => location.type === "RECEP");
    const route = choices[0] && dock ? { from: dock.code, to: choices[0].code } : null;
    return { sku, choices, route };
  }
  if (exercise === 7 && data.warehouse === replenishmentRule.warehouse) return { works, replenishment: getReplenishmentPlan(state) };
  return { works };
}

function warehouseCommandButton(label, command, fields = {}, style = "primary") {
  const inputs = Object.entries(fields).map(([name, value]) =>
    `<input type="hidden" name="${warehouseHTML(name)}" value="${warehouseHTML(value)}">`).join("");
  return `<form class="warehouse-inline" data-warehouse-command="${command}">${inputs}
    <button class="btn btn-${style} btn-sm" type="submit">${label}</button></form>`;
}

function renderWarehouseReceipt(state, warehouse) {
  const orders = state.purchaseOrders.filter(order => order.warehouse === warehouse);
  const lines = orders.flatMap(order => order.lines.map((line, index) => ({ order, line, index })))
    .filter(({ line }) => line.received < line.ordered);
  if (!lines.length) return '<p class="warehouse-muted">Aucune ligne de réception ouverte pour cet entrepôt.</p>';
  return `<form data-warehouse-command="receive" class="warehouse-form">
    <label for="warehouse-receipt-line">Commande et article</label>
    <select class="input-select" id="warehouse-receipt-line" name="line" required>
      ${lines.map(({ order, line, index }) => `<option value="${warehouseHTML(order.id)}/${index}">${warehouseHTML(order.id)} · ${warehouseHTML(line.sku)} · ${line.ordered - line.received} à recevoir</option>`).join("")}
    </select>
    <label for="warehouse-receipt-qty">Quantité</label>
    <input class="input-select" type="number" id="warehouse-receipt-qty" name="qty" min="1" step="1" value="20" required>
    <button class="btn btn-primary btn-sm" type="submit">Réceptionner</button>
  </form>`;
}

function renderWarehouseWork(context, mobile, empty) {
  const { works, work, line, storage, destination } = context;
  if (!line) return `<p class="warehouse-muted">${empty}</p>`;
  const isPick = line.workType === "Pick";
  const expected = isPick ? line.from : destination;
  return `<div class="warehouse-work">
    <label for="warehouse-work-id">Travail ouvert</label>
    <select class="input-select" id="warehouse-work-id" data-action="warehouse-3d-work">
      ${works.map(entry => `<option value="${warehouseHTML(entry.id)}" ${entry.id === work.id ? "selected" : ""}>${warehouseHTML(entry.id)} · ${warehouseHTML(entry.ref)} · ${warehouseHTML(entry.status)}</option>`).join("")}
    </select>
    <p><strong>${isPick ? "Prendre (Pick)" : "Déposer (Put)"}</strong> · ${warehouseHTML(line.licensePlate)} · ${line.qty} × ${warehouseHTML(line.sku)} · ${warehouseHTML(line.from)} → ${warehouseHTML(isPick ? line.to : destination)}</p>
    ${line.directive ? `<p class="warehouse-muted">${warehouseHTML(line.directive)}</p>` : ""}
    <form class="warehouse-form" data-warehouse-command="${mobile ? "scan" : "work"}">
      <input type="hidden" name="workId" value="${warehouseHTML(work.id)}">
      <input type="hidden" name="lineNum" value="${line.lineNum}">
      ${!isPick && !line.to ? `<label for="warehouse-put-location">Destination</label><select class="input-select" name="destination" id="warehouse-put-location" data-action="warehouse-3d-destination" required>
        ${storage.map(location => `<option value="${warehouseHTML(location.code)}" ${location.code === destination ? "selected" : ""}>${warehouseHTML(location.code)}</option>`).join("")}
      </select>` : ""}
      ${mobile ? `<label for="warehouse-scan-location">Code d’emplacement</label><input id="warehouse-scan-location" class="input-select" name="locationCode" placeholder="${warehouseHTML(expected)}" autocomplete="off" required>
        <label for="warehouse-scan-lp">Code de la plaque LP</label><input id="warehouse-scan-lp" class="input-select" name="licensePlate" placeholder="${warehouseHTML(line.licensePlate)}" autocomplete="off" required>` : ""}
      <button class="btn btn-primary btn-sm" type="submit">${mobile ? "Valider le scan" : isPick ? "Confirmer le Pick" : "Confirmer le Put"}</button>
    </form>
  </div>`;
}

function renderWarehouseOutbound(state, warehouse, manageWaves) {
  const waves = state.waves.filter(entry => entry.warehouse === warehouse);
  const shipments = state.shipments.filter(entry => entry.warehouse === warehouse);
  if (!waves.length && !shipments.length) return '<p class="warehouse-muted">Aucune expédition de démonstration pour cet entrepôt.</p>';
  const shipmentRows = shipments.map(shipment => {
    const order = state.salesOrders.find(entry => entry.id === shipment.orderId);
    const wave = waves.find(entry => entry.id === shipment.waveId);
    const load = state.loads.find(entry => entry.id === shipment.loadId);
    return `<li><div><strong>${warehouseHTML(shipment.orderId)} · ${warehouseHTML(shipment.id)}</strong>
      <p class="warehouse-muted">${warehouseHTML(load?.id || "Sans chargement")}${load ? ` (${warehouseHTML(load.status)})` : ""} · ${warehouseHTML(wave?.id || "Sans vague")} · ${warehouseHTML(order?.status || shipment.status)}</p></div>
      ${order?.status === "picked" ? warehouseCommandButton("Confirmer l’expédition", "ship", { orderId: order.id }) : ""}
      ${order?.status === "open" && (!wave || wave.status === "Executed") ? warehouseCommandButton("Lancer la préparation", "release", { orderId: order.id }, "secondary") : ""}
    </li>`;
  }).join("");
  const openWaves = waves.filter(wave => wave.status === "Created");
  const unassigned = shipments.filter(shipment => !shipment.waveId && shipment.status === "Open" &&
    state.salesOrders.some(order => order.id === shipment.orderId && order.status === "open"));
  return `<div class="warehouse-outbound">
    ${manageWaves && state.waveTemplates.some(template => template.warehouse === warehouse) ?
      warehouseCommandButton("Créer une vague", "create-wave", {}, "secondary") : ""}
    ${manageWaves && openWaves.length && unassigned.length ? `<form class="warehouse-form" data-warehouse-command="assign-wave">
      <label for="warehouse-wave-shipment">Expédition</label>
      <select class="input-select" id="warehouse-wave-shipment" name="shipmentId">${unassigned.map(shipment =>
        `<option value="${warehouseHTML(shipment.id)}">${warehouseHTML(shipment.id)} · ${warehouseHTML(shipment.orderId)}</option>`).join("")}</select>
      <label for="warehouse-wave-assignment">Vague</label>
      <select class="input-select" id="warehouse-wave-assignment" name="waveId">${openWaves.map(wave =>
        `<option value="${warehouseHTML(wave.id)}">${warehouseHTML(wave.id)}</option>`).join("")}</select>
      <button class="btn btn-secondary btn-sm" type="submit">Ajouter à la vague</button>
    </form>` : ""}
    <ul class="warehouse-exercise-list" aria-label="Vagues">${waves.map(wave => `<li>
      <div><strong>${warehouseHTML(wave.id)}</strong><p class="warehouse-muted">${warehouseHTML(wave.status)} · ${wave.shipmentIds.length} expédition(s) · ${wave.workIds.length} travail(aux)</p></div>
      ${wave.status !== "Executed" && wave.shipmentIds.length ? warehouseCommandButton("Lancer la vague", "wave", { waveId: wave.id }) : ""}
    </li>`).join("")}</ul>
    <ul class="warehouse-exercise-list" aria-label="Commandes, expéditions et chargements">${shipmentRows}</ul>
  </div>`;
}

function renderWarehouseExercise(state, ui, data, context) {
  const exercise = ui.warehouseExercise;
  if (!exercise) return "";
  let body;
  switch (exercise) {
    case 1:
      body = '<p>Dans le bandeau, basculez entre WH-MAIN et WH-RETAIL, puis choisissez un emplacement sur le plan.</p>';
      break;
    case 3:
      body = renderWarehouseReceipt(state, data.warehouse) +
        (ui.warehouseFeedback?.marker && !ui.warehouseFeedback.error ? warehouseExerciseLink(4, "Ranger la palette") : "");
      break;
    case 4:
      body = renderWarehouseWork(context, false, "Aucun déplacement ouvert.") +
        (context.line ? "" : warehouseExerciseLink(3, "Réceptionner une palette"));
      break;
    case 5: {
      const directives = getLocationDirectives(state, "PO", "Put", data.warehouse);
      const suggested = context.choices[0];
      body = `<label for="warehouse-directive-sku">Article à simuler</label>
        <select class="input-select" id="warehouse-directive-sku" data-action="warehouse-3d-directive-sku">
          ${state.items.map(item => `<option ${item.sku === context.sku ? "selected" : ""}>${warehouseHTML(item.sku)}</option>`).join("")}
        </select>
        <p>${suggested ? `<strong>${warehouseHTML(suggested.code)}</strong> proposé par ${warehouseHTML(suggested.directive.id || suggested.directive.name)} · ${suggested.freeSpace} unités libres.` : "Aucun emplacement proposé."}</p>
        <ul class="warehouse-exercise-list" aria-label="Priorités de rangement">${directives.map((directive, index) => `<li>
          <span>${directive.sequence} · <strong>${warehouseHTML(directive.id)}</strong> · ${warehouseHTML(directive.name)}</span>
          <div class="warehouse-inline">
            ${index > 0 ? warehouseCommandButton("Monter", "directive", { id: directive.id, direction: -1 }, "secondary") : ""}
            ${index < directives.length - 1 ? warehouseCommandButton("Descendre", "directive", { id: directive.id, direction: 1 }, "secondary") : ""}
          </div>
        </li>`).join("")}</ul>`;
      break;
    }
    case 6:
    case 9:
      body = context.line
        ? renderWarehouseWork(context, exercise === 9, "") + renderWarehouseOutbound(state, data.warehouse, exercise === 6)
        : renderWarehouseOutbound(state, data.warehouse, exercise === 6) + renderWarehouseWork(context, exercise === 9,
          "Aucun prélèvement ouvert. Lancez une vague ou une préparation client.");
      break;
    case 7: {
      const rule = replenishmentRule;
      if (rule.warehouse !== data.warehouse) {
        body = '<p>Aucun seuil de réapprovisionnement pour cet entrepôt. Sélectionnez WH-MAIN.</p>';
        break;
      }
      const plan = context.replenishment || getReplenishmentPlan(state);
      const quantity = plan.lines.reduce((sum, line) => sum + line.qty, 0);
      body = `<p><strong>${rule.sku} · ${rule.to}</strong> · Disponible ${plan.available} · Min ${rule.min} / Max ${rule.max}</p>
        <meter class="warehouse-meter" min="0" max="${rule.max}" low="${rule.min}" optimum="${rule.max}" value="${plan.available}" aria-label="Stock disponible pour le picking">${plan.available} / ${rule.max}</meter>
        ${quantity ? warehouseCommandButton(`Générer le travail (${quantity} unités)`, "replenish") : ""}
        ${renderWarehouseWork(context, false, plan.available >= rule.min ? "Le seuil de déclenchement n’est pas atteint." :
          quantity ? "Générez le travail, puis déplacez le stock de la réserve au picking." : "Vérifiez la réserve et la capacité physique du picking.")}`;
      break;
    }
    case 8:
      body = data.location?.type === "STAGE" ? '<p>Sélectionnez un emplacement de l’entrepôt à compter.</p>' : `
        <p>Comptage physique en <strong>${warehouseHTML(data.selected)}</strong>.</p>
        <form class="warehouse-form" data-warehouse-command="count">
          <input type="hidden" name="location" value="${warehouseHTML(data.selected)}">
          <label for="warehouse-count-sku">Article</label><select class="input-select" id="warehouse-count-sku" name="sku" required>
            ${state.items.map(item => {
              const quantity = data.stock.reduce((sum, row) => sum + (row.location === data.selected && row.sku === item.sku ? row.qty : 0), 0);
              return `<option value="${warehouseHTML(item.sku)}">${warehouseHTML(item.sku)} · ${quantity} en stock</option>`;
            }).join("")}
          </select>
          <label for="warehouse-count-qty">Quantité comptée</label><input class="input-select" type="number" id="warehouse-count-qty" name="qty" min="0" step="any" required>
          <button class="btn btn-primary btn-sm" type="submit">Valider le comptage</button>
        </form>
        ${state.movementLogs.filter(log => log.text.startsWith("Ajustement d'inventaire")).slice(0, 3).map(log =>
          `<p class="warehouse-muted">${warehouseHTML(log.time)} · ${warehouseHTML(log.text)}</p>`).join("")}`;
      break;
    default:
      return "";
  }
  return `<section class="warehouse-exercise" aria-labelledby="warehouse-exercise-title">
    <h2 id="warehouse-exercise-title">${warehouseExercises[exercise]}</h2>
    ${stockroomLanguage === "ru" ? renderStockroomTeacherCurrentAction(ui, data, state) :
      `<p class="warehouse-exercise-observe">${warehouseHTML(getStockroomTheory(exercise)?.observe)}</p>`}
    ${renderWarehouseFeedback(ui)}
    ${body}
    ${stockroomLanguage === "ru" ? renderStockroomTeacherControls(exercise) : renderWarehouseTheory(exercise, true)}
  </section>`;
}

function renderWarehouseFeedback(ui) {
  const feedback = ui.warehouseFeedback;
  return feedback ? `<p class="warehouse-feedback ${feedback.error ? "is-error" : ""}" role="status">${warehouseHTML(feedback.message)}</p>` : "";
}

function syncWarehouse3DScene(state, ui, select, getData = () => warehouseViewData(state, ui)) {
  const container = document.getElementById("warehouse-3d-scene");
  container.readView = getData;
  const data = getData();
  if (warehouse3DScene) {
    warehouse3DScene.update(data);
    return;
  }
  if (window.location.protocol === "file:") {
    mountWarehouseCanvas(container, data, select);
    return;
  }
  warehouse3DModule ||= import("./warehouse-3d.js?v=ru").catch(error => {
    console.info("Entrepôt 3D : affichage logiciel", error);
    return null;
  });
  warehouse3DModule.then(module => {
    if (!container.isConnected || container.closest("[hidden]") || warehouse3DScene) return;
    const currentData = container.readView();
    if (!module) {
      mountWarehouseCanvas(container, currentData, select);
      return;
    }
    try {
      container.replaceChildren();
      const scene = module.createWarehouseScene(container, select);
      warehouse3DScene = scene;
      container.querySelector("canvas").addEventListener("webglcontextlost", event => {
        event.preventDefault();
        if (warehouse3DScene !== scene || !container.isConnected) return;
        unmountWarehouse3DScene();
        mountWarehouseCanvas(container, container.readView(), select);
      }, { once: true });
      scene.update(currentData);
    } catch (error) {
      unmountWarehouse3DScene();
      console.info("Entrepôt 3D : affichage logiciel", error);
      mountWarehouseCanvas(container, currentData, select);
    }
  });
}

function mountWarehouseCanvas(container, data, select) {
  container.replaceChildren();
  try {
    warehouse3DScene = createWarehouseCanvasScene(container, select);
    warehouse3DScene.update(data);
  } catch (error) {
    unmountWarehouse3DScene();
    const message = document.createElement("p");
    message.textContent = stockroomText("L’affichage du plan a échoué. Le sélecteur d’emplacements et les exercices restent disponibles.");
    container.replaceChildren(message);
    console.warn("Entrepôt 3D :", error);
  }
}

function unmountWarehouse3DScene() {
  const scene = warehouse3DScene;
  warehouse3DScene = null;
  scene?.dispose();
}

function moveWarehouse3DCamera(direction) {
  if (direction === "reset") warehouse3DScene?.reset();
  else if (direction === "top") warehouse3DScene?.top();
  else if (direction === "zoom-in") warehouse3DScene?.zoomBy(1.25);
  else if (direction === "zoom-out") warehouse3DScene?.zoomBy(0.8);
  else warehouse3DScene?.rotate(Number(direction));
}
