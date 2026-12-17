"use strict";

function companyKey(key, entity) {
  return entity === "FR02" ? key + ".FR02" : key;
}

function blankCompany() {
  const state = createFreshWarehouseState();
  for (const key of Object.keys(state)) if (Array.isArray(state[key])) state[key] = [];
  state.entity = "FR02";
  return state;
}

function setupCompany({site, warehouse, location, sku, capacity}) {
  const codes = [site, warehouse, location, sku];
  if (!codes.every(code => typeof code === "string" && /^[A-Z][A-Z0-9-]{1,14}$/.test(code)) ||
      ["RECEPTION","EXPEDITION","STAGE","ALL"].includes(location) || warehouse === "ALL" ||
      !Number.isSafeInteger(capacity) || capacity < 10 || capacity > 10000) return null;
  const state = blankCompany();
  const defaults = createFreshWarehouseState();
  state.site = site;
  state.warehouse = warehouse;
  state.locations = defaults.locations.filter(l => l.warehouse === "WH-MAIN" && l.isDock)
    .map(l => ({...l,warehouse}));
  state.locations.push({code:location,warehouse,zone:"ZONE-BULK",type:"BULK",profile:"PROF-BULK",capacity,isDock:false});
  state.items.push({sku,name:sku,zone:"ZONE-BULK",tracking:"none",unit:"PCS",unitWeight:1,unitVol:0.001});
  state.workTemplates = defaults.workTemplates.filter(w => w.orderType !== "REPLEN");
  state.locationDirectives = defaults.locationDirectives.filter(d => d.targetZone !== "ZONE-PICK")
    .map(d => ({...d,warehouse}));
  state.waveTemplates = defaults.waveTemplates.map(w => ({...w,warehouse}));
  state.purchaseOrders.push({id:"PO-2101",supplier:"Atelier Lyon",warehouse,lines:[{sku,ordered:10,received:0}]});
  addLog(state, "FR02 · " + site + " / " + warehouse + " / " + location);
  return state;
}

function renderCompanySetup() {
  const t = (fr,ru) => stockroomLanguage === "ru" ? ru : fr;
  const field = (name,label,value) => `<label>${label}<input required name="${name}" maxlength="15" pattern="[A-Za-z][A-Za-z0-9\\-]{1,14}" value="${value}"></label>`;
  return `<section class="company-setup">
    <small>FR02 · Lyon Distribution SAS</small>
    <h2>${t("Créer votre premier entrepôt","Создайте первый склад")}</h2>
    <p>${t("Préparez la réception de 10 pièces. Le site regroupe les entrepôts. L’emplacement BULK accueillera le stock.",
      "Подготовьте приёмку 10 единиц товара. Площадка объединяет склады, а ячейка BULK будет хранить товар.")}</p>
    <form id="company-setup">
      ${field("site",t("Site","Площадка"),"LYON")}
      ${field("warehouse",t("Entrepôt","Склад"),"WH-LYON")}
      ${field("location",t("Emplacement BULK","Ячейка BULK"),"L-01-01")}
      <label>${t("Capacité (10 à 10 000)","Вместимость (10–10 000)")}<input type="number" name="capacity" min="10" max="10000" required value="100"></label>
      ${field("sku",t("Article · SKU","Товар · SKU"),"BOX-01")}
      <button class="btn btn-primary">${t("Créer et ouvrir PO-2101","Создать и открыть PO-2101")}</button>
    </form>
    <p>${t("Codes de 2 à 15 caractères, première lettre latine, puis lettres latines, chiffres ou tirets. Les quais, modèles de travail et directives sont préconfigurés.",
      "Коды от 2 до 15 символов. Сначала латинская буква, далее латинские буквы, цифры или дефис. Зоны приёмки и отгрузки, шаблоны и директивы создаются автоматически.")}</p>
    <p role="alert"></p>
  </section>`;
}

// Older FR02 saves predate editable layouts. Derive their initial profile from the wizard.
function companyProfiles(state) {
  if (state.entity !== "FR02") return D365_SETUP.locationProfiles;
  const first = state.locations.find(l => l.profile === "PROF-BULK");
  return D365_SETUP.locationProfiles.filter(p => p.id !== "PROF-PICK").map(p =>
    p.id === "PROF-BULK" ? {...p,maxCapacity:first?.capacity ?? p.maxCapacity} : p
  ).concat(state.extraProfiles || []);
}

function companyZones(state) {
  if (state.entity !== "FR02") return D365_SETUP.zones;
  return D365_SETUP.zones.filter(z => z.id !== "ZONE-PICK").concat(state.extraZones || []);
}

function addLayoutEntry(state, kind, data) {
  const t = (fr,ru) => stockroomLanguage === "ru" ? ru : fr;
  const id = String(data.code || "").trim().toUpperCase();
  if (state.entity !== "FR02" || !state.warehouse || !/^[A-Z][A-Z0-9-]{1,14}$/.test(id) ||
      ["ALL","STAGE","RECEPTION","EXPEDITION","ZONE-STORAGE"].includes(id)) {
    return t("Code invalide ou réservé. Utilisez 2 à 15 caractères, par exemple A-01.","Недопустимый или зарезервированный код. Используйте 2–15 символов, например A-01.");
  }
  const profiles = companyProfiles(state);
  const zones = companyZones(state);
  const duplicate = t("Ce code existe déjà.","Этот код уже используется.");
  if (kind === "item") {
    if (state.items.some(item=>item.sku===id)) return duplicate;
    const unit=data.unit||"PCS", tracking=data.tracking||"none", packSize=Number(data.packSize||1);
    if (!["PCS","KG","L"].includes(unit) || !["none","batch","serial"].includes(tracking) ||
      !Number.isInteger(packSize) || packSize<1 || packSize>10000 ||
      (tracking==="serial" && (unit!=="PCS" || packSize!==1)))
      return t("Série : PCS uniquement, conditionnement de 1. Vérifiez les unités.","Для серийного учёта выберите PCS и упаковку по 1. Проверьте единицы.");
    state.items.push({sku:id,name:id,zone:"ZONE-BULK",tracking,unit,packSize,unitWeight:1,unitVol:0.001});
  } else if (kind === "profile") {
    if (profiles.some(p => p.id === id)) return duplicate;
    const maxCapacity = Number(data.capacity);
    if (!Number.isInteger(maxCapacity) || maxCapacity < 1 || maxCapacity > 10000)
      return t("Capacité de 1 à 10 000 unités.","Вместимость от 1 до 10 000 единиц.");
    if (data.format && !state.setupRegisters?.formats?.some(f=>f.id===data.format && addressMask(f.value)))
      return t("Format invalide.","Неверный формат.");
    (state.extraProfiles ||= []).push({id,name:id,capacityType:"quantity",maxCapacity,format:data.format||"",
      requireLP:true,allowMixedItems:data.mix === "yes"});
  } else if (kind === "zone") {
    if (zones.some(z => z.id === id)) return duplicate;
    (state.extraZones ||= []).push({id,name:id,group:"ZG-STORAGE"});
    const rules = getLocationDirectives(state,"PO","Put",state.warehouse);
    const sequence = (rules.at(-1)?.sequence || 0) + 10;
    state.locationDirectives.push({id:"PUT-"+id,sequence,warehouse:state.warehouse,
      orderType:"PO",workType:"Put",name:"Put · "+id,targetZone:id,strategy:"ConsolidateEmpty",
      description:"SKU → "+id});
  } else if (kind === "location") {
    if (state.locations.some(l => l.code === id)) return duplicate;
    const profile = profiles.find(p => p.id === data.profile && p.capacityType === "quantity");
    const zone = zones.find(z => z.id === data.zone && z.group === "ZG-STORAGE");
    if (!profile || !zone) return t("Choisissez une zone de stockage et un profil.","Выберите зону хранения и профиль.");
    if (profile.format) {
      const format=state.setupRegisters?.formats?.find(f=>f.id===profile.format);
      if (!format || !addressMask(id) || addressMask(id)!==addressMask(format.value))
        return t("Adresse incompatible avec le format du profil.","Адрес не соответствует формату профиля.")+" "+(format?.value||"");
    }
    state.locations.push({warehouse:state.warehouse,code:id,type:"BULK",isDock:false,
      zone:zone.id,profile:profile.id,capacity:profile.maxCapacity});
  } else return t("Action inconnue.","Неизвестная операция.");
  addLog(state,state.warehouse+" · "+kind+" + "+id);
  return null;
}

function renderLayout(state,page,professional) {
  const t = (fr,ru) => professional ? professionalLabel(fr) : stockroomLanguage === "ru" ? ru : fr;
  const h = warehouseHTML;
  const profiles = companyProfiles(state).filter(p => p.capacityType === "quantity");
  const zones = companyZones(state).filter(z => z.group === "ZG-STORAGE");
  const option = (v,label) => `<option value="${h(v)}">${h(label)}</option>`;
  const form = (kind,title,example,fields) => page && page!==kind+"s" ? "" : `<form data-layout="${kind}">
    <strong>${title}</strong>
    <label>${t("Code","Код")}<input name="code" required maxlength="15" placeholder="${example}"></label>
    ${fields}<button class="btn btn-primary btn-sm">${t("Ajouter","Добавить")}</button>
    <span role="alert"></span></form>`;
  const sku = state.items[0].sku;
  const choices = getPutawayChoices(state,sku,state.warehouse);
  const rows = state.locations.filter(l => !l.isDock).map(l => {
    const physical = getLocationPhysicalFreeSpace(state,l.code);
    const free = getLocationFreeSpace(state,l.code);
    return `<tr><td>${h(l.code)}</td><td>${h(l.zone)}</td><td>${h(l.profile)}</td><td>${l.capacity}</td>
      <td>${l.capacity-physical}</td><td>${physical-free}</td><td>${free}</td></tr>`;
  });
  const forms = `<div class="layout-forms">
    ${form("profile",t("1. Profil","1. Профиль"),"PAL-20",`
      <label>Location format<select name="format"><option value="">—</option>
        ${(state.setupRegisters?.formats||[]).filter(f=>addressMask(f.value)).map(f=>option(f.id,f.id+" · "+f.value)).join("")}
      </select></label>
      <label>${t("Capacité","Вместимость")}<input type="number" name="capacity" min="1" max="10000" required value="20"></label>
      <label><input type="checkbox" name="mix" value="yes"> ${t("Plusieurs articles par emplacement","Разные SKU в одной ячейке")}</label>`)}
    ${form("zone",t("2. Zone","2. Зона"),"RESERVE",`<small>ZG-STORAGE · ${zones.length} ${t("zone(s)","зон")}</small>`)}
    ${form("location",t("3. Emplacement","3. Ячейка"),"L-01-02",`
      <label>${t("Profil","Профиль")}<select name="profile">${profiles.reverse().map(p=>option(p.id,p.id+" · "+p.maxCapacity)).join("")}</select></label>
      <label>${t("Zone","Зона")}<select name="zone">${zones.reverse().map(z=>option(z.id,z.id)).join("")}</select></label>`)}
    </div>`;
  if (page) return `<details class="ws-new"><summary>+ New</summary>${forms}</details>`;
  return `<section class="layout-lab">
    <h3>${h(state.warehouse)} · ${t("Plan de stockage","Схема хранения")}</h3>
    <p>${t("Le profil fixe la capacité de chaque emplacement. Chaque nouvelle zone reçoit une directive Put en dernière priorité. Modifiez la priorité dans Directives d’emplacement.",
      "Профиль задаёт вместимость каждой ячейки. Новая зона получает директиву Put с последним приоритетом. Порядок можно изменить на вкладке директив.")}</p>
    ${forms}
    <p><strong>${t("Prochain rangement","Следующее размещение")} · ${h(sku)}</strong> — ${choices.map(c=>h(c.code)+" ("+c.freeSpace+")").join(" → ") || t("Aucune place disponible","Нет доступных ячеек")}</p>
    <div class="table-container"><table class="data-table"><thead><tr>
      ${[t("Emplacement","Ячейка"),t("Zone","Зона"),t("Profil","Профиль"),t("Capacité","Вместимость"),t("Occupé","Занято"),t("Planifié","Запланировано"),t("Libre","Свободно")].map(s=>`<th>${s}</th>`).join("")}
    </tr></thead><tbody>${rows.join("")}</tbody></table></div></section>`;
}

function createCompanyOrder(state, values) {
  if (state.entity !== "FR02" || !state.warehouse) return null;
  const supplier = String(values.supplier || "").trim();
  if (!/^[\p{L}\p{M}\d .’'()-]{2,60}$/u.test(supplier)) return null;
  const lines = [];
  for (const [index,item] of state.items.entries()) {
    const ordered = Number(values["units-"+index] || 0);
    if (!Number.isSafeInteger(ordered) || ordered < 0 || ordered > 1000000) return null;
    if (ordered) lines.push({sku:item.sku,ordered,received:0});
  }
  if (!lines.length) return null;
  let number = 2102;
  while (state.purchaseOrders.some(order=>order.id==="PO-"+number)) number++;
  const order = {id:"PO-"+number,supplier,warehouse:state.warehouse,lines};
  state.purchaseOrders.push(order);
  addLog(state,order.id+" · "+supplier);
  return order;
}

function renderPurchasing(state,professional) {
  const t = professional ? professionalLabel : labText, h = warehouseHTML;
  return `<details class="layout-lab"><summary>+ ${t("Article ou commande fournisseur","Товар или заказ на закупку")}</summary>
    <div class="layout-forms">
      <form id="new-item"><strong>${t("Nouvel article","Новый товар")}</strong>
        <label>SKU<input name="code" maxlength="15" placeholder="BOX-02" required></label>
        <label>Inventory unit<select name="unit"><option>PCS</option><option>KG</option><option>L</option></select></label>
        <label>Tracking<select name="tracking"><option value="none">None</option><option value="batch">Batch</option><option value="serial">Serial · 1 PCS</option></select></label>
        <label>Base units per box<input type="number" name="packSize" min="1" max="10000" value="1" required></label>
        <button>${t("Ajouter le SKU","Добавить SKU")}</button><span role="alert"></span>
      </form>
      <form id="new-order"><strong>${t("Commande fournisseur","Заказ на закупку")}</strong>
        <label>${t("Fournisseur","Поставщик")}<input name="supplier" required maxlength="60" value="Atelier Lyon"></label>
        <small>${t("Laissez les articles non commandés vides.","Оставьте ненужные строки пустыми.")}</small>
        ${state.items.map((item,i)=>`<label>${h(item.sku)} · ${h(item.unit)}<input type="number" min="0" max="1000000" name="units-${i}" placeholder="0"></label>`).join("")}
        <button>${t("Créer la commande","Создать заказ")}</button><span role="alert"></span>
      </form>
    </div></details>`;
}

// Quantities in orders, stock and Work are always expressed in the base unit.
function validateTrackedReceipt(state,item,qty,remaining,fields) {
  const t=labText;
  const factor=fields.pack==="box" ? item.packSize : 1;
  const amount=Number(qty)*factor;
  if (!Number.isSafeInteger(Number(qty)) || !Number.isSafeInteger(amount) || amount<=0 || amount>remaining)
    return {error:t("Quantité invalide ou supérieure au solde.","Недопустимое количество или превышен остаток заказа.")};
  const code=value=>String(value||"").trim().toUpperCase();
  const valid=value=>/^[A-Z0-9][A-Z0-9._-]{0,39}$/.test(value);
  const batch=item.tracking==="batch"?code(fields.batch):null;
  const serial=item.tracking==="serial"?code(fields.serial):null;
  const expDate=batch?String(fields.expDate||""):null;
  const receipts=state.receipts||[];
  if (item.tracking==="serial") {
    if (amount!==1 || !valid(serial)) return {error:t("Un numéro de série par unité.","Принимайте по одной единице с серийным номером.")};
    if ([...receipts,...state.stock].some(r=>r.sku===item.sku && r.serial===serial))
      return {error:t("Numéro de série déjà enregistré.","Серийный номер уже зарегистрирован.")};
  }
  if (item.tracking==="batch") {
    if (!valid(batch) || !/^\d{4}-\d{2}-\d{2}$/.test(expDate) || !Number.isFinite(Date.parse(expDate)) ||
        new Date(expDate).toISOString().slice(0,10)!==expDate)
      return {error:t("Lot et date d’expiration valides requis.","Укажите номер партии и корректную дату окончания срока годности.")};
    if ([...receipts,...state.stock].some(r=>r.sku===item.sku && r.batch===batch && r.expDate!==expDate))
      return {error:t("Ce lot possède une autre date d’expiration.","Для этой партии уже зарегистрирована другая дата окончания срока годности.")};
  }
  return {amount,serial,batch,expDate};
}

function receiptFields(item,remaining) {
  if (!item) return "";
  const identifier='required maxlength="40" pattern="[A-Za-z0-9][A-Za-z0-9._\\-]{0,39}"';
  const unit=item.packSize>1 ? `<select name="pack" aria-label="Receipt unit"><option value="base">${item.unit}</option>
    <option value="box" ${remaining<item.packSize?"disabled":""}>BOX × ${item.packSize} ${item.unit}</option></select>` : "";
  if (item.tracking==="batch") return unit+`<label>Batch number<input name="batch" ${identifier}></label>
    <label>Expiration date<input name="expDate" type="date" required></label>`;
  if (item.tracking==="serial") return `<label>Serial number<input name="serial" ${identifier}></label>`;
  return unit;
}

function createCompanySale(state,values) {
  const customer=String(values.customer||"").trim();
  if (state.entity!=="FR02" || !state.warehouse || !/^[\p{L}\p{M}\d .’'()-]{2,60}$/u.test(customer)) return null;
  const lines=[];
  for (const [i,item] of state.items.entries()) {
    const qty=Number(values["units-"+i]||0);
    if (!Number.isSafeInteger(qty) || qty<0 || qty>1000000) return null;
    if (qty) lines.push({sku:item.sku,qty});
  }
  if (!lines.length) return null;
  let number=3101;
  while (state.salesOrders.some(s=>s.id==="SO-"+number)) number++;
  const warehouse=state.warehouse;
  const order={id:"SO-"+number,warehouse,customer,lines,status:"open",shortages:{}};
  const shipment={id:"SHP-"+number,warehouse,customer,orderId:order.id,loadId:"LOAD-"+number,waveId:null,status:"Open"};
  state.salesOrders.push(order);
  state.shipments.push(shipment);
  state.loads.push({id:shipment.loadId,warehouse,carrier:"Standard",status:"Open",shipmentIds:[shipment.id]});
  addLog(state,order.id+" · "+customer);
  return order;
}

function outboundAvailability(state,warehouse,sku) {
  const storage=new Set(state.locations.filter(l=>l.warehouse===warehouse&&!l.isDock).map(l=>l.code));
  return state.stock.filter(r=>r.sku===sku && r.warehouse===warehouse && storage.has(r.location) && r.status==="Disponible")
    .reduce((n,r)=>n+Math.max(0,r.qty-(r.reservedQty||0)),0);
}

function outboundShortage(state,orders) {
  const demand=new Map();
  for (const order of orders) for (const line of order.lines) demand.set(line.sku,(demand.get(line.sku)||0)+line.qty);
  const missing=[];
  for (const [sku,qty] of demand) {
    const shortage=qty-outboundAvailability(state,orders[0].warehouse,sku);
    if (shortage>0) missing.push(sku+" × "+shortage);
  }
  return missing.length ? "Insufficient stock · "+missing.join(", ") : null;
}

function renderSalesForm(state,ui) {
  const h=warehouseHTML;
  return `<details class="layout-lab"><summary>+ Sales order</summary>
    <div class="layout-forms"><form id="new-sale">
    <label>Customer<input name="customer" required minlength="2" maxlength="60" placeholder="Client Lyon"></label>
    ${state.items.map((item,i)=>`<label>${h(item.sku)} · ${h(item.unit)} · Available: ${outboundAvailability(state,ui.activeWarehouse,item.sku)}
      <input type="number" min="0" max="1000000" name="units-${i}" placeholder="0"></label>`).join("")}
    <button>Create sales order</button><span role="alert"></span></form></div></details>`;
}

function renderSalesTrace(state,order) {
  const shipment=state.shipments.find(s=>s.orderId===order.id);
  if (!shipment) return "";
  const h=warehouseHTML;
  const wave=state.waves.find(w=>w.id===shipment.waveId);
  const load=state.loads.find(l=>l.id===shipment.loadId);
  const tasks=state.tasks.filter(t=>t.type==="pick" && t.ref===order.id);
  return `<details open><summary>Shipment · ${h(shipment.id)} · ${h(shipment.status)}</summary>
    <p>Load · ${h(load?.id)} · ${h(load?.status)}<br>Wave · ${h(wave?.id||"—")} ${h(wave?.status)}</p>
    ${tasks.length?`<div class="erp-lines"><table><thead><tr><th>Item</th><th>Quantity</th><th>From</th><th>LP</th><th>Batch / Serial</th><th>Expiration</th></tr></thead>
    <tbody>${tasks.map(t=>`<tr><td>${h(t.sku)}</td><td>${t.qty}</td><td>${h(t.from)}</td><td>${h(t.licensePlate)}</td><td>${h(t.serial||t.batch||"—")}</td><td>${h(t.expDate||"—")}</td></tr>`).join("")}</tbody></table></div>`:""}</details>`;
}
