"use strict";

const inventoryFields = {
  sku:"Item number",site:"Site",warehouse:"Warehouse",location:"Location",
  licensePlate:"License plate",batch:"Batch number",status:"Inventory status",serial:"Serial number"
};
const setupTitles = {
  warehouses:"Warehouses",formats:"Location formats",profiles:"Location profiles",
  groups:"Zone groups",zones:"Zones",locations:"Locations",directives:"Location directives",
  templates:"Work templates",classes:"Work classes",waves:"Wave templates",
  replen:"Replenishment templates",mobile:"Mobile device menu items",workers:"Workers",
  acceptance:"Acceptance tests"
};

function workspacePreference(key,fallback) {
  try {return JSON.parse(localStorage.getItem("stockroom.erp."+key)) ?? fallback;}
  catch {return fallback;}
}

function workspaceSave(key,value) {
  try {localStorage.setItem("stockroom.erp."+key,JSON.stringify(value));return true;}
  catch {return false;}
}

function inventoryDimensions(ui) {
  const saved = ui.inventoryFields || workspacePreference("dimensions."+ui.entity,["site","warehouse","location","status"]);
  return Object.keys(inventoryFields).filter(k=>k==="sku" || Array.isArray(saved) && saved.includes(k));
}

function inventoryGroups(state,ui) {
  const dimensions = inventoryDimensions(ui);
  const groups = new Map();
  const search = (ui.inventoryQuery || "").trim().toLowerCase();
  for (const row of state.stock) {
    if (row.warehouse!==ui.activeWarehouse || (ui.stockFilterStatus && ui.stockFilterStatus!=="ALL" && row.status!==ui.stockFilterStatus)) continue;
    if (search && !Object.keys(inventoryFields).some(k=>String(row[k]??"").toLowerCase().includes(search))) continue;
    const values = dimensions.map(k=>row[k]??"");
    const id = JSON.stringify(values);
    if (!groups.has(id)) groups.set(id,{...Object.fromEntries(dimensions.map((k,i)=>[k,values[i]])),qty:0,reserved:0,available:0,rows:[]});
    const group = groups.get(id);
    group.qty += row.qty;
    group.reserved += row.reservedQty || 0;
    if (row.status==="Disponible") group.available += Math.max(0,row.qty-(row.reservedQty||0));
    group.rows.push(row);
  }
  const key = [...dimensions,"qty","reserved","available"].includes(ui.inventorySort) ? ui.inventorySort : "sku";
  return [...groups.values()].sort((a,b)=>(typeof a[key]==="number" ? a[key]-b[key] :
    String(a[key]).localeCompare(String(b[key]),"en",{numeric:true}))*(ui.inventoryDesc?-1:1));
}

function renderOnHand(state,ui) {
  const h=warehouseHTML, fields=inventoryDimensions(ui), groups=inventoryGroups(state,ui);
  const labels={...inventoryFields,qty:"Physical inventory",reserved:"Physical reserved",available:"Available physical"};
  const measures=["qty","reserved","available"];
  const columns=[...fields,...measures];
  const statusNames={"ALL":"All statuses","Disponible":"Available","Bloqué":"Blocked","Quarantaine":"Quarantine"};
  const units=new Map(state.items.map(i=>[i.sku,i.unit]));
  const totals=new Map();
  for (const group of groups) {
    const unit=units.get(group.sku)||"";
    if (!totals.has(unit)) totals.set(unit,[0,0,0]);
    measures.forEach((key,i)=>{totals.get(unit)[i]+=group[key];});
  }
  const help = ui.professional ? "" : `<p class="ws-tip">${labText("Choisissez Dimensions pour regrouper les lignes. Ouvrez un article pour consulter les plaques et modifier leur statut.",
    "В Dimensions выберите детализацию. Например, отключите Location, чтобы объединить ячейки. Нажмите номер товара для просмотра палет и изменения их статуса.")}</p>`;
  return `<h2>On-hand list</h2>
    <div class="ws-actions">
      <button data-action="erp-dialog" data-id="dimensions-display">▥ Dimensions</button>
      <button data-action="inventory-reset">Clear filters</button>
      <span>${groups.length} rows</span>
    </div>
    ${help}
    <dialog id="dimensions-display" aria-labelledby="dimension-title">
      <form method="dialog"><button aria-label="Close">×</button></form>
      <h3 id="dimension-title">Dimensions display</h3>
      <form id="inventory-dimensions" class="ws-fields">
        ${Object.entries(inventoryFields).map(([k,label])=>`<label><input type="checkbox" name="${k}" ${fields.includes(k)?"checked":""} ${k==="sku"?"disabled":""}> ${label}</label>`).join("")}
        <label><input type="checkbox" name="persist"> Save setup</label>
        <button class="ws-primary">OK</button>
      </form>
    </dialog>
    <form class="ws-actions" id="inventory-filter">
      <input type="search" name="query" aria-label="Filter inventory" value="${h(ui.inventoryQuery)}" placeholder="Item, location, LP, batch…">
      <select id="filter-stock-status" name="status" aria-label="Inventory status">
        ${Object.entries(statusNames).map(([k,v])=>`<option value="${k}" ${ui.stockFilterStatus===k?"selected":""}>${v}</option>`).join("")}
      </select><button class="ws-primary">Apply</button>
    </form>
    <div class="ws-scroll"><table class="ws-grid"><thead><tr>
      ${columns.map(k=>`<th aria-sort="${ui.inventorySort===k?(ui.inventoryDesc?"descending":"ascending"):"none"}"><button data-action="inventory-sort" data-field="${k}">${labels[k]} ${ui.inventorySort===k?(ui.inventoryDesc?"↓":"↑"):""}</button></th>`).join("")}
    </tr></thead><tbody>
      ${groups.map((g,i)=>`<tr><td><button data-action="erp-dialog" data-id="inventory-detail-${i}">${h(g.sku)}</button><small>${h(units.get(g.sku))}</small></td>
        ${columns.slice(1).map(k=>`<td class="${measures.includes(k)?"ws-number":""}">${h(k==="status"?statusNames[g.status]||g.status:g[k])||"—"}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${columns.length}">No matching inventory</td></tr>`}
    </tbody><tfoot>${[...totals].map(([unit,amounts])=>`<tr><th colspan="${fields.length}">Total · ${h(unit)}</th>${amounts.map(n=>`<td class="ws-number">${n}</td>`).join("")}</tr>`).join("")}</tfoot></table></div>
    ${groups.map((g,i)=>`<dialog id="inventory-detail-${i}" aria-label="Inventory details">
      <form method="dialog"><button aria-label="Close">×</button></form><h3>${h(g.sku)} · Inventory details</h3>
      ${g.rows.map(r=>`<p>${h(r.location)} · ${h(r.licensePlate || "—")} · ${h(r.serial || r.batch || "—")} · ${h(r.expDate || "—")}<br>
        ${h(statusNames[r.status]||r.status)} · ${r.qty}
        ${r.licensePlate?`<button data-action="toggle-lp-status" data-lp="${h(r.licensePlate)}" data-current-status="${h(r.status)}">${r.status==="Disponible"?"Block":"Unblock"} LP</button>`:""}</p>`).join("")}</dialog>`).join("")}`;
}

function setupPage(ui) {
  return ui.configSubTab==="layout" ? "locations" : Object.hasOwn(setupTitles,ui.configSubTab) ? ui.configSubTab : "directives";
}

function workspaceNav(modules,key,ui) {
  const button = k=>`<button data-action="erp-module" data-module="${k}"
        ${key === k ? 'aria-current="page"' : ""}>${modules[k][0]}${ui.professional?"":`<small>${modules[k][1]}</small>`}</button>`;
  return `<nav aria-label="ERP"><strong>Modules</strong>
    <details open><summary>Procurement and sourcing</summary>${button("purchaseOrders")}</details>
    <details open><summary>Sales and marketing</summary>${button("salesOrders")}</details>
    <details open><summary>Inventory management</summary>${button("stock")}</details>
    <details open><summary>Warehouse management</summary>${button("works")}${button("config")}
      ${key==="config"?`<div class="ws-tree">${Object.entries(setupTitles).map(([id,title])=>
        `<button data-action="setup-page" data-page="${id}" ${setupPage(ui)===id?'aria-current="page"':""}>${title}</button>`).join("")}</div>`:""}
    </details></nav>`;
}

const setupRegisters = {
  formats:["Location formats","Format example"],
  classes:["Work classes","Class name"],
  workers:["Workers","Worker name"],
  mobile:["Mobile device menu items","Menu item title"]
};

function createSetupRecord(state,page,values,warehouse=state.warehouse||"WH-MAIN") {
  return configureRegister(state,page,values,warehouse);
}

function renderSetupPage(state,ui) {
  const page=setupPage(ui), h=warehouseHTML, wh=ui.activeWarehouse;
  const title=`<h2>${setupTitles[page]}</h2>`;
  if (page==="acceptance") return title+renderAcceptance(state,ui);
  const local=state.locations.filter(l=>l.warehouse===wh);
  const onSite=d=>d.warehouse===wh || d.warehouse==="ALL";
  const storage=state.entity==="FR02" && ["profiles","zones","locations"].includes(page);
  let columns,rows,actions="",note="",extra="";
  if (setupRegisters[page]) {
    ({columns,rows,actions,note}=terminalRegister(state,page,ui));
  } else switch(page) {
    case "warehouses":
      columns=["Warehouse","Site","Legal entity","Locations"];
      rows=[[wh,state.site||"SITE-01",ui.entity,local.length]];
      break;
    case "groups":
      columns=["Zone group","Name","Zones"];
      rows=D365_SETUP.zoneGroups.map(g=>[g.id,g.name,companyZones(state).filter(z=>z.group===g.id).map(z=>z.id).join(", ")]);
      break;
    case "zones":
      columns=["Zone","Zone group","Locations"];
      rows=companyZones(state).map(z=>[z.id,z.group,local.filter(l=>l.zone===z.id).length]);
      break;
    case "profiles":
      columns=["Profile","Location format","Capacity","Allow mixed items","License plate required"];
      rows=companyProfiles(state).map(p=>[p.id,p.format||"—",p.maxCapacity||"Unlimited",p.allowMixedItems?"Yes":"No",p.requireLP?"Yes":"No"]);
      break;
    case "locations":
      columns=["Location","Profile","Zone","Capacity","Physical","Planned","Free"];
      rows=local.map(l=>{
        const physical=state.stock.filter(r=>r.location===l.code&&r.warehouse===wh).reduce((n,r)=>n+r.qty,0);
        const pending=state.tasks.filter(t=>!t.done&&t.type==="putaway"&&t.to===l.code).reduce((n,t)=>n+t.qty,0);
        return [l.code,l.profile,l.zone,l.isDock?"Unlimited":l.capacity,physical,pending,l.isDock?"—":getLocationFreeSpace(state,l.code)];
      });
      break;
    case "directives":
      columns=["Sequence","Directive","Work order type","Work type","Target zone","Strategy"];
      rows=state.locationDirectives.filter(onSite).sort((a,b)=>a.sequence-b.sequence)
        .map(d=>[d.sequence,d.id,d.orderType,d.workType,d.targetZone,d.strategy]);
      if (!ui.professional) note=labText("Les priorités s’appliquent séparément par type de travail et de commande.",
        "Приоритет применяется внутри одной пары типов заказа и работы. Сначала проверяется наименьший номер.");
      break;
    case "templates":
      columns=["Work template","Work order type","Steps"];
      rows=state.workTemplates.map(w=>[w.id,w.orderType,w.steps.join(" → ")]);
      break;
    case "waves":
      columns=["Wave template","Warehouse","Steps","Automatic"];
      rows=state.waveTemplates.filter(onSite).map(w=>[w.id,w.warehouse,w.steps.join(" → "),w.autoProcess?"Yes":"No"]);
      break;
    case "replen":
      columns=["Warehouse","Item number","Location","Minimum","Maximum"];
      rows=state.entity!=="FR02" && onSite(replenishmentRule) ? [[wh,replenishmentRule.sku,replenishmentRule.to,replenishmentRule.min,replenishmentRule.max]]:[];
      break;
  }
  if (storage) actions=renderLayout(state,page,ui.professional);
  const query=(ui.setupQuery||"").trim().toLowerCase();
  const shown=rows.filter(row=>row.join(" ").toLowerCase().includes(query));
  const index=Math.max(0,shown.findIndex(row=>(page==="directives"?row[1]:row.join("|"))===ui.setupSelection));
  const current=shown[index];
  if (current && setupRegisters[page]) {
    extra=`<button data-action="register-edit" data-id="${h(current[0])}">Edit</button>`;
  }
  if (current && page==="directives") {
    const d=state.locationDirectives.find(d=>d.id===current[1]);
    const peers=getLocationDirectives(state,d.orderType,d.workType,d.warehouse);
    extra=`<div class="ws-actions">${[-1,1].map(n=>`<button data-action="move-directive-${n<0?"up":"down"}" data-directive-id="${h(d.id)}" ${peers[peers.indexOf(d)+n]?"":"disabled"}>${n<0?"↑ Move up":"↓ Move down"}</button>`).join("")}
      <button data-action="setup-page" data-page="acceptance">Acceptance tests</button></div>`;
  }
  const selection=row=>page==="directives"?row[1]:row.join("|");
  return title+`<form class="ws-actions" id="setup-search"><input type="search" name="query" aria-label="Filter" placeholder="Filter…" value="${h(ui.setupQuery)}">
    <button>Apply</button><button type="button" data-action="setup-page" data-page="${page}">Clear</button><span>${shown.length} rows</span></form>
    ${note?`<p class="ws-tip">${h(note)}</p>`:""}${actions}
    <div class="ws-scroll"><table class="ws-grid"><thead><tr>${columns.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>
    ${shown.map((r,i)=>`<tr class="${i===index?"ws-selected":""}">${r.map((v,j)=>`<td>${j===(page==="directives"?1:0)?`<button data-action="setup-select" data-row="${h(selection(r))}">${h(v)}</button>`:h(v)}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${columns.length}">No records</td></tr>`}
    </tbody></table></div>
    ${current?`<details class="ws-record" open><summary>General · ${h(current[page==="directives"?1:0])}</summary>${extra}<dl>${columns.map((c,i)=>`<div><dt>${c}</dt><dd>${h(current[i])}</dd></div>`).join("")}</dl></details>`:""}`;
}

function professionalLabel(fr) {
  return ({
    "Annuler":"Cancel","Enregistrer":"Save","Modifier les quantités":"Edit quantities",
    "Aucun emplacement compatible. Vérifiez la capacité et le profil.":"No compatible location. Check capacity and profile.",
    "Aucun résultat pour cet entrepôt.":"No results for this warehouse.","Aucun résultat":"No results",
    "Aucun travail créé":"No work created","Aucune opération ERP":"No messages",
    "Confirmer":"Confirm","Enregistrer sous…":"Save as…","Fermer":"Close","Général":"General",
    "Lancer vers l’entrepôt":"Release to warehouse","Lignes":"Lines","Origine":"Origin",
    "Ouvrir les opérations":"Operations","Recevoir":"Receive","Rechercher par ID, nom, article…":"Filter by ID, name or item…",
    "Rechercher un document":"Find record","Rechercher":"Search","Réinitialiser":"Reset","Statut":"Status",
    "Supprimer":"Delete","Tiers / origine":"Account / origin","Travaux associés":"Related work",
    "Vues enregistrées":"Saved views","Vues":"Views","1. Profil":"Location profile","2. Zone":"Zone",
    "3. Emplacement":"Location","Ajouter":"Add","Capacité":"Capacity","Profil":"Profile",
    "Plusieurs articles par emplacement":"Allow mixed items","zone(s)":"zones","Progression":"Progress",
    "Article ou commande fournisseur":"Product or purchase order","Nouvel article":"New product",
    "Ajouter le SKU":"Add item","Commande fournisseur":"Purchase order","Fournisseur":"Vendor",
    "Laissez les articles non commandés vides.":"Leave unused lines blank.","Créer la commande":"Create order",
    "Tout placer":"Full allocation","Aucune destination":"No destination","Placement partiel":"Partial allocation",
    "Tout placer sur plusieurs emplacements":"Split allocation","Tout placer, commencer par ":"Full allocation, first location ",
    "Quantité":"Quantity","Résultat attendu":"Expected result","Tester":"Run","Tester et enregistrer":"Run and save",
    "Tests enregistrés":"Saved tests","Supprimer ce test":"Delete test"
  })[fr] || fr;
}
