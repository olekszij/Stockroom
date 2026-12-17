"use strict";

function renderERP(state, ui) {
  const t = (fr, ru) => ui.professional ? professionalLabel(fr) : stockroomLanguage === "ru" ? ru : fr;
  const h = warehouseHTML;
  const modules = {
    purchaseOrders: ["Purchase orders", t("Achats", "Закупки"), "reception"],
    salesOrders: ["Sales orders", t("Ventes", "Продажи"), "expedition"],
    works: ["Work", t("Travail en entrepôt", "Складские задания"), "travaux"],
    stock: ["On-hand list", t("Stock disponible", "Складские остатки")],
    config: ["Setup", t("Configuration WMS", "Настройка склада")]
  };
  const key = ui.erpModule || "purchaseOrders";
  const [name, label, tab] = modules[key];
  const shell = body => `<section class="erp" data-mode="${ui.professional?"pro":"learning"}" data-module="${key}">
    ${workspaceNav(modules,key,ui)}
    <div class="erp-content">
      <div class="ws-top"><small>Stockroom ERP / ${h(ui.entity || "FR01")} / ${h(ui.activeWarehouse)}</small>
        <div role="group" aria-label="ERP mode">${["Learning","Professional"].map(mode=>`<button data-action="erp-mode" data-mode="${mode}" aria-pressed="${!!ui.professional===(mode==="Professional")}">${mode}</button>`).join("")}</div></div>
      ${body}
    </div>
  </section>`;
  if (key === "stock" || key === "config") {
    const path = key === "stock" ? "Inventory management / Inquiries and reports" : "Warehouse management / Setup";
    return shell(`<div class="ws-page"><small>${path}</small>${key==="stock"?renderOnHand(state,ui):renderSetupPage(state,ui)}</div>`);
  }
  const rows = k => state[k].filter(r => (r.warehouse || "WH-MAIN") === ui.activeWarehouse);
  const records = rows(key);
  const work = key === "works";
  const po = key === "purchaseOrders";
  const link = (k, id) => `<button data-action="erp-module" data-module="${k}" data-record="${h(id)}">${h(id)}</button>`;

  function related(r) {
    if (work) {
      const source = {PO:"purchaseOrders", SO:"salesOrders"}[r.orderType];
      return source && rows(source).some(o => o.id === r.ref) ? link(source, r.ref) : h(r.ref);
    }
    return rows("works").filter(w => w.ref === r.id).map(w => link("works", w.id)).join(" ") ||
      t("Aucun travail créé", "Заданий пока нет");
  }

  function statusOf(r) {
    return po ? (r.lines.every(l => l.received >= l.ordered) ? "Received" :
      r.lines.some(l => l.received > 0) ? "Partially received" : "Open") : r.status;
  }

  function record(r) {
    return `<article data-erp-row data-text="${h(searchText(r))}" ${matches(r) ? "" : "hidden"}><strong>${link(key,r.id)}</strong>
      <span>${h(r.supplier || r.customer || r.ref)}</span><b>${h(statusOf(r))}</b>
      <small>${r.lines.map(l => h(l.sku)).join(" · ")}</small></article>`;
  }

  function card(r) {
    const editing = ui.erpEditing && canEditERP(key, r);
    const field = po ? "ordered" : "qty";
    const next = work && r.status !== "Cancelled" && r.lines.find(l => l.status === "Open");
    const missing = next && next.workType === "Put" && r.orderType === "PO" && !next.to;
    const alternatives = missing ? getPutawayChoices(state,next.sku,r.warehouse).filter(c=>c.freeSpace>=next.qty) : [];
    const destination = missing && alternatives.length ?
      `<select aria-label="Put" id="work-dest-${h(r.id)}-${next.lineNum}">${alternatives.map(c=>`<option value="${h(c.code)}">${h(c.code)} · ${c.freeSpace}</option>`).join("")}</select>` : "";
    const back = `<button data-action="erp-module" data-module="${key}">← ${name}</button>`;
    const actions = editing ?
      `<button type="submit" form="erp-edit">${t("Enregistrer","Сохранить")}</button>
       <button data-action="erp-module" data-module="${key}" data-record="${h(r.id)}">${t("Annuler","Отмена")}</button>` :
      `${canEditERP(key,r) ? `<button data-action="erp-edit">${t("Modifier les quantités","Изменить количество")}</button>` : ""}
       ${!work && !po && r.status === "open" ? `<button data-action="release-so" data-so-id="${h(r.id)}">${t("Lancer vers l’entrepôt","Передать на склад")}</button>` : ""}
       ${key==="salesOrders" && r.status==="picked" ? `<button data-action="ship-so" data-so-id="${h(r.id)}">Confirm shipment</button>`:""}
       ${destination}
       ${missing && !alternatives.length ? `<strong>${t("Aucun emplacement compatible. Vérifiez la capacité et le profil.","Нет подходящей ячейки. Проверьте вместимость и профиль.")}</strong>` : next ? `<button data-action="execute-work-${next.workType.toLowerCase()}" data-work-id="${h(r.id)}" data-line-num="${next.lineNum}">${t("Confirmer","Подтвердить")} ${h(next.workType)} · ${h(next.sku)} × ${next.qty} ${next.to ? "→ "+h(next.to) : ""}</button>` : ""}`;
    const receipt = po && !editing && r.lines.some(l => l.received < l.ordered);
    const receipts = po ? (state.receipts||[]).filter(entry=>entry.poId===r.id) : [];
    const columns = work ? ["sku","workType","licensePlate","qty","from","to","status"] : po ? ["sku","ordered","received"] : ["sku","qty"];
    const titles = {licensePlate:"License plate",sku:"Item", ordered:"Ordered", received:"Received", workType:"Work type", qty:"Quantity", from:"From", to:"To", status:"Status"};
    const line = (l,i) => {
      const item=state.items.find(item=>item.sku===l.sku);
      const remaining = l.ordered - l.received;
      const limit = item?.tracking==="serial" ? 1 : remaining;
      const cells = columns.map(c => editing && c === field ?
        `<td><input form="erp-edit" name="qty-${i}" aria-label="${h(l.sku)}" type="number" min="1" step="1" required value="${l[c]}"></td>` :
        `<td>${h(l[c])}${c==="sku" && state.entity==="FR02" ? `<small>${h(item?.unit)} · ${h(l.serial || l.batch || item?.tracking)}</small>`:""}</td>`).join("");
      return `<tr>${cells}${receipt ? `<td>${remaining > 0 ? `<form data-erp-receive="${i}">
        <input id="input-rcv-${h(r.id)}-${i}" name="qty" type="number" required min="1" max="${limit}" step="1" value="${limit}" aria-label="${h(l.sku)}">
        ${state.entity==="FR02"?receiptFields(item,remaining):""}
        <button>${t("Recevoir","Принять")}</button><span role="alert"></span></form>` : "✓"}</td>` : ""}</tr>`;
    };
    return `<h2>${h(r.id)} · ${h(statusOf(r))}</h2>
      <div class="erp-tools">${back}${actions}</div>
      ${editing || ui.professional ? "" : renderERPGuide(state,ui)}
      <form id="erp-edit"></form>
      <div class="erp-card"><div>
      <details open><summary>${t("Général","Общие сведения")}</summary>
        <p>${work ? "Work template" : po ? "Vendor" : "Customer"} · ${h(work ? r.templateId : r.supplier || r.customer)}</p>
        <p>Warehouse · ${h(ui.activeWarehouse)}</p></details>
      <details open><summary>${t("Lignes","Строки")} · ${r.lines.length}</summary>
        <div class="erp-lines"><table><thead><tr>${columns.map(c => `<th>${titles[c]}</th>`).join("")}
        ${receipt ? "<th>Receive</th>" : ""}</tr></thead><tbody>${r.lines.map(line).join("")}</tbody></table></div></details>
      ${key==="salesOrders" ? renderSalesTrace(state,r) : ""}
      ${receipts.length?`<details open><summary>Product receipts · ${receipts.length}</summary>
        <div class="erp-lines"><table><thead><tr><th>Item</th><th>Quantity</th><th>License plate</th><th>Batch / Serial</th><th>Expiration</th></tr></thead>
        <tbody>${receipts.map(entry=>`<tr><td>${h(entry.sku)}</td><td>${entry.qty} ${h(entry.unit)}</td><td>${h(entry.licensePlate)}</td>
          <td>${h(entry.serial||entry.batch||"—")}</td><td>${h(entry.expDate||"—")}</td></tr>`).join("")}</tbody></table></div></details>`:""}
      ${work ? renderTerminal(state,ui,r,next) : ""}
      ${work && !ui.professional && r.putawayDecision ? `<details><summary>${t("Pourquoi cet emplacement ?","Почему эта ячейка?")} · ${t("à la réception","на момент приёмки")}</summary>${renderDecision(r.putawayDecision)}</details>` : ""}
      </div><aside><strong>${work ? t("Origine","Источник") : t("Travaux associés","Связанные задания")}</strong>
        <p>${related(r)}</p>
        <strong>${t("Progression","Выполнение")}</strong>
        <p>${po ? r.lines.map(l => `${h(l.sku)} · ${l.received} / ${l.ordered}`).join("<br>") :
          work ? `${r.lines.filter(l => l.status === "Closed").length} / ${r.lines.length}` : h(r.status)}</p>
      </aside></div>`;
  }
  const scope = erpScope(ui);
  const filter = erpFilter(scope);
  const party = r => r.supplier || r.customer || r.ref || "";
  const sortValue = {id:r => r.id, party, status:statusOf}[filter.sort];
  records.sort((a,b) => sortValue(a).localeCompare(sortValue(b),stockroomLanguage,{numeric:true}) * (filter.desc ? -1 : 1));
  const searchText = r => [r.id,party(r),statusOf(r),...r.lines.map(l => l.sku)].join(" ").toLowerCase();
  const matches = r => searchText(r).includes(filter.query.trim().toLowerCase());
  const messages = (state.erpMessages || []).filter(m => m.warehouse === ui.activeWarehouse);
  const close = `<form method="dialog"><button aria-label="${t("Fermer","Закрыть")}">✕</button></form>`;
  const tools = `<div class="erp-access">
    ${ui.erpEditing ? "" : `<button data-action="erp-dialog" data-id="erp-lookup">${t("Rechercher un document","Найти документ")} ↗</button>`}
    <button data-action="erp-dialog" data-id="erp-log">Infolog · ${messages.length}</button>
    </div>
    <dialog id="erp-lookup" aria-labelledby="erp-lookup-title">${close}
      <h3 id="erp-lookup-title">${name} · ${h(ui.activeWarehouse)}</h3>
      <input type="search" autofocus id="erp-find" placeholder="ID / SKU" aria-label="ID / SKU">
      ${records.map(r => `<div data-lookup-row data-text="${h(searchText(r))}">${link(key,r.id)} ${h(party(r))} · ${h(statusOf(r))}</div>`).join("")}
      <p ${records.length ? "hidden" : ""}>${t("Aucun résultat","Ничего не найдено")}</p>
    </dialog>
    <dialog id="erp-log" aria-labelledby="erp-log-title">${close}
      <h3 id="erp-log-title">Infolog · ${h(ui.activeWarehouse)}</h3>
      ${messages.map(m => `<p class="${m.error ? "erp-error" : "erp-ok"}"><small>${h(m.time)} · ${h(m.id)}</small>${m.error ? "⚠" : "✓"} ${h(m.message)}</p>`).join("") || t("Aucune opération ERP","Операций ERP пока нет")}
    </dialog>`;
  const selected = records.find(r => r.id === ui.erpRecord);
  return shell(`${tools}
      ${selected ? card(selected) : `<h2>${name} · ${records.length}</h2>
      ${key==="salesOrders" && state.entity==="FR02" ? renderSalesForm(state,ui) : ""}
      ${po && state.entity === "FR02" ? renderPurchasing(state,ui.professional) : ""}
      <div class="erp-tools"><input type="search" id="erp-search" data-scope="${h(scope)}" value="${h(filter.query)}" aria-label="${t("Rechercher", "Поиск")}"
        placeholder="${t("Rechercher par ID, nom, article…", "Поиск по номеру, названию, SKU…")}">
      <button data-action="erp-open" data-tab="${tab}">${t("Ouvrir les opérations", "Перейти к операциям")} →</button></div>
      ${erpToolbar(scope,filter,t)}
      ${records.map(record).join("")}
      <p class="erp-empty" ${records.some(matches) ? "hidden" : ""}>${t("Aucun résultat pour cet entrepôt.", "На этом складе ничего не найдено.")}</p>`}`);
}

document.addEventListener("input", event => {
  if (event.target.id === "erp-find") {
    const dlg = event.target.closest("dialog");
    for (const row of dlg.querySelectorAll("[data-lookup-row]")) {
      row.hidden = !row.dataset.text.includes(event.target.value.trim().toLowerCase());
    }
    dlg.querySelector("p").hidden = !!dlg.querySelector("[data-lookup-row]:not([hidden])");
    return;
  }
  if (event.target.id !== "erp-search") return;
  if (event.target.dataset) {
    const filter = erpFilter(event.target.dataset.scope);
    filter.query = event.target.value;
    delete filter.name;
    document.getElementById("erp-view").value = "";
    document.querySelector('[data-action="erp-delete-view"]').disabled = true;
  }
  const panel = event.target.closest(".erp-content");
  const query = event.target.value.trim().toLowerCase();
  for (const row of panel.querySelectorAll("[data-erp-row]")) {
    row.hidden = !(row.dataset?.text ?? row.textContent.toLowerCase()).includes(query);
  }
  panel.querySelector(".erp-empty").hidden = !!panel.querySelector("[data-erp-row]:not([hidden])");
});

function canEditERP(key, order) {
  return key === "purchaseOrders" ? order.lines.every(l => l.received === 0) :
    key === "salesOrders" && order.status === "open";
}

function updateERPQuantities(state, ui, quantities) {
  const key = ui.erpModule;
  if (!["purchaseOrders","salesOrders"].includes(key)) return false;
  const order = state[key].find(r => r.id === ui.erpRecord && (r.warehouse || "WH-MAIN") === ui.activeWarehouse);
  if (!order || !canEditERP(key,order) || quantities.length !== order.lines.length ||
      !quantities.every(q => Number.isSafeInteger(q) && q > 0)) return false;
  const field = key === "purchaseOrders" ? "ordered" : "qty";
  order.lines.forEach((l,i) => { l[field] = quantities[i]; });
  addLog(state, order.id + " · " + order.lines.map(l => l.sku + " × " + l[field]).join(", "));
  return true;
}

const erpFilters = new Map();
function erpScope(ui) {
  return companyKey("stockroom.erp.v1", ui.entity) + "." + ui.activeWarehouse + "." + (ui.erpModule || "purchaseOrders");
}

function erpFilter(scope) {
  if (!erpFilters.has(scope)) erpFilters.set(scope, {query:"", sort:"id", desc:false});
  return erpFilters.get(scope);
}

function erpViews(scope) {
  try {
    const data = JSON.parse(localStorage.getItem(scope));
    return Array.isArray(data) ? data.filter(v => v && typeof v.name === "string" &&
      typeof v.query === "string" && ["id","party","status"].includes(v.sort) && typeof v.desc === "boolean") : [];
  } catch { return []; }
}

function erpSaveView(scope, name, remove = false) {
  const views = erpViews(scope).filter(v => v.name !== name);
  if (!remove) views.push({...erpFilter(scope), name});
  localStorage.setItem(scope, JSON.stringify(views));
}

function erpLog(state, ui, error, action) {
  if (ui.activeTab !== "erp") return;
  const entries = state.erpMessages ||= [];
  entries.unshift({warehouse:ui.activeWarehouse, id:ui.erpRecord, time:getNowTimeStr(),
    error:!!error, message:error || action});
  if (entries.length > 100) entries.length = 100;
}

function erpToolbar(scope, filter, t) {
  const h = warehouseHTML;
  const views = erpViews(scope);
  const current = views.findIndex(v => v.name === filter.name && v.query === filter.query &&
    v.sort === filter.sort && v.desc === filter.desc);
  return `<div class="erp-views">
    <select id="erp-view" aria-label="${t("Vues","Представления")}">
      <option value="">${t("Vues enregistrées","Сохранённые представления")}</option>
      ${views.map((v,i) => `<option value="${i}" ${i === current ? "selected" : ""}>${h(v.name)}</option>`).join("")}
    </select>
    <button data-action="erp-save-view">${t("Enregistrer sous…","Сохранить как…")}</button>
    <button data-action="erp-delete-view" ${current < 0 ? "disabled" : ""}>${t("Supprimer","Удалить")}</button>
    <button data-action="erp-reset">${t("Réinitialiser","Сбросить")}</button>
  </div>
  <div class="erp-sort">${[["id","ID"],["party",t("Tiers / origine","Контрагент / источник")],["status",t("Statut","Статус")]].map(([key,title]) =>
    `<button data-action="erp-sort" data-field="${key}">${title} ${filter.sort === key ? (filter.desc ? "↓" : "↑") : "↕"}</button>`).join("")}</div>`;
}

function erpViewAction(action, target, ui) {
  const scope = erpScope(ui);
  const filter = erpFilter(scope);
  const ru = stockroomLanguage === "ru";
  const select = document.getElementById("erp-view");
  let name;
  if (action === "erp-sort") {
    filter.desc = filter.sort === target.dataset.field && !filter.desc;
    filter.sort = target.dataset.field;
  } else if (action === "erp-reset") {
    erpFilters.delete(scope);
  } else if (action === "erp-view") {
    if (!select.value) { erpFilters.delete(scope); renderApp(); return; }
    const view = erpViews(scope)[Number(select.value)];
    if (!view) return;
    name = view.name;
    erpFilters.set(scope, view);
  } else {
    const remove = action === "erp-delete-view";
    name = remove ? erpViews(scope)[Number(select.value)]?.name :
      window.prompt(ru ? "Название представления" : "Nom de la vue")?.trim();
    if (!name || (remove && !select.value)) return;
    if (remove || erpViews(scope).some(v => v.name === name)) {
      const verb = remove ? (ru ? "Удалить" : "Supprimer") : (ru ? "Заменить" : "Remplacer");
      if (!window.confirm(verb + " «" + name + "» ?")) return;
    }
    try { erpSaveView(scope,name,remove); }
    catch {
      window.alert(ru ? "Не удалось сохранить представления." : "Impossible d’enregistrer les vues.");
      return;
    }
    filter.name = remove ? undefined : name;
  }
  renderApp();
}
