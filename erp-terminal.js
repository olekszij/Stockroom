"use strict";

// The address example defines segment lengths and character types, not literal values.
function addressMask(example) {
  const code=String(example||"").trim().toUpperCase();
  return /^[A-Z][A-Z0-9-]{1,14}$/.test(code) && !code.endsWith("-") && !code.includes("--") ?
    code.replace(/[A-Z]/g,"A").replace(/[0-9]/g,"9") : "";
}

function terminalLinks(state,warehouse) {
  const reg=state.setupRegisters || {};
  const classes=(reg.classes||[]).filter(c=>state.workTemplates.some(w=>w.id===c.template));
  const menus=(reg.mobile||[]).filter(m=>classes.some(c=>c.id===m.classId));
  const workers=(reg.workers||[]).filter(w=>w.warehouse===warehouse && menus.some(m=>m.id===w.menu));
  return {classes,menus,workers};
}

function configureRegister(state,page,values,warehouse) {
  if (!Object.hasOwn(setupRegisters,page)) return false;
  const id=String(values.id||"").trim().toUpperCase();
  const value=String(values.value||"").trim();
  if (!/^[A-Z0-9][A-Z0-9-]{0,19}$/.test(id) || !value || value.length>60) return false;
  const list=state.setupRegisters?.[page]||[];
  const existing=list.find(r=>r.id===id);
  if (existing && values.update!==id) return false;
  const record={id,value};
  const {classes,menus}=terminalLinks(state,warehouse);
  if (page==="formats") {
    if (!addressMask(value)) return false;
    record.value=value.toUpperCase();
    if (existing && companyProfiles(state).some(p=>p.format===id &&
      state.locations.some(l=>l.profile===p.id && addressMask(l.code)!==addressMask(value)))) return false;
  }
  if (page==="classes") {
    if (!state.workTemplates.some(t=>t.id===values.template)) return false;
    record.template=values.template;
  }
  if (page==="mobile") {
    if (!classes.some(c=>c.id===values.classId)) return false;
    record.classId=values.classId;
  }
  if (page==="workers") {
    if (values.menu && !menus.some(m=>m.id===values.menu)) return false;
    record.warehouse=warehouse;
    record.menu=values.menu || "";
  }
  if (existing) Object.assign(existing,record);
  else ((state.setupRegisters ||= {})[page] ||= []).push(record);
  return true;
}

function terminalRegister(state,page,ui) {
  const h=warehouseHTML, reg=state.setupRegisters||{};
  const {classes,menus}=terminalLinks(state,ui.activeWarehouse);
  const fields={
    formats:[],classes:["template","Work template",state.workTemplates],
    mobile:["classId","Work class",classes],workers:["menu","Menu item",menus]
  };
  const [field,title,options]=fields[page];
  const entries=(reg[page]||[]).filter(r=>page!=="workers" || !r.warehouse || r.warehouse===ui.activeWarehouse);
  const current=entries.find(r=>r.id===ui.registerEdit);
  const label=setupRegisters[page][1];
  const columns=["ID",label,field?title:"Mask"];
  const rows=entries.map(r=>[r.id,r.value,field?r[field]||"—":addressMask(r.value)||"—"]);
  const prerequisite=field && !options.length && page!=="workers";
  const actions=`<form class="ws-actions" id="setup-record">
    ${current?`<input type="hidden" name="update" value="${h(current.id)}">`:""}
    <label>ID<input name="id" maxlength="20" required ${current?"readonly":""} value="${h(current?.id)}"></label>
    <label>${label}<input name="value" maxlength="60" required value="${h(current?.value)}" placeholder="${page==="formats"?"L-01-02":label}"></label>
    ${field?`<label>${title}<select name="${field}" ${page==="workers"?"":"required"}>
      <option value="">—</option>${options.map(o=>`<option value="${h(o.id)}" ${o.id===current?.[field]?"selected":""}>${h(o.id)}</option>`).join("")}</select></label>`:""}
    <button class="ws-primary" ${prerequisite?"disabled":""}>${current?"Save":"+ New"}</button>
    ${current?`<button type="button" data-action="setup-page" data-page="${page}">Cancel</button>`:""}
    <span role="alert"></span></form>`;
  const hints={
    formats:labText("L-01-02 accepte B-04-03. Associez le format à un nouveau profil dans FR02.","Пример L-01-02 допускает B-04-03. Выберите формат при создании профиля в FR02."),
    classes:labText("Associez la classe au modèle de travail, puis créez un élément de menu.","Свяжите класс с шаблоном работы, затем создайте пункт мобильного меню."),
    mobile:labText("La classe limite les tâches visibles au terminal.","Класс определяет, какие задания можно выполнять через терминал."),
    workers:labText("Affectez un menu à l’opérateur puis ouvrez Work. Sans menu, le scan est indisponible.","Назначьте сотруднику меню и откройте Work. Без меню сканирование недоступно.")
  };
  const note=prerequisite?"Required: "+title:ui.professional?"":hints[page];
  return {columns,rows,actions,note};
}

function eligibleWorkers(state,work) {
  const {classes,menus,workers}=terminalLinks(state,work.warehouse);
  return workers.filter(worker=>{
    const menu=menus.find(m=>m.id===worker.menu);
    return classes.some(c=>c.id===menu.classId && c.template===work.templateId);
  });
}

function scanTerminal(state,warehouse,values) {
  const work=state.works.find(w=>w.id===values.work && w.warehouse===warehouse && ["Open","In progress"].includes(w.status));
  const line=work?.lines.find(l=>l.status==="Open");
  if (!line || line.lineNum!==Number(values.line)) return {error:"Work line unavailable."};
  const worker=eligibleWorkers(state,work).find(w=>w.id===values.worker);
  if (!worker) return {error:"Worker or menu item not eligible for this work."};
  const result=executeScannedWork(state,work.id,line.lineNum,String(values.location||""),String(values.lp||""),line.workType==="Put" ? line.to : null);
  if (!result.error) {
    line.worker=worker.id;
    line.menuItem=worker.menu;
    work.user=worker.id;
    addLog(state,work.id+" · "+worker.id+" · "+line.workType+" · "+worker.menu);
  }
  return result;
}

function renderTerminal(state,ui,work,next) {
  const h=warehouseHTML;
  const workers=eligibleWorkers(state,work);
  const history=work.lines.filter(l=>l.worker).map(l=>`<small>#${l.lineNum} · ${h(l.workType)} · ${h(l.worker)} / ${h(l.menuItem)}</small>`).join("");
  if (!next && !history) return "";
  const canScan=next && (next.workType==="Pick" || next.to);
  const help=ui.professional?"":labText("Scannez l’adresse puis la plaque LP. Le scan confirme la ligne immédiatement.","Введите адрес и номер палеты LP. Успешная проверка сразу выполняет строку задания.");
  return `<details class="terminal" ${ui.terminalOpen===work.id?"open":""}><summary>Mobile device · ${h(work.templateId)}</summary>
    ${history}
    ${!next?"":!canScan?"Select a destination in Work.":!workers.length?
      `<p>Setup → Work classes → Mobile device menu items → Workers</p>`:
      `<form class="ws-actions" id="terminal-scan">
        <input type="hidden" name="work" value="${h(work.id)}"><input type="hidden" name="line" value="${next.lineNum}">
        <label>Worker / Menu<select name="worker" required>${workers.map(w=>`<option value="${h(w.id)}" ${w.id===ui.terminalWorker?"selected":""}>${h(w.id)} · ${h(w.value)} / ${h(w.menu)}</option>`).join("")}</select></label>
        <label>${h(next.workType)} · Location<input name="location" required autocomplete="off"></label>
        <label>License plate<input name="lp" required autocomplete="off"></label>
        <button class="ws-primary">Confirm ${h(next.workType)}</button>
        <span role="alert"></span></form>
        ${help?`<p>${help} <strong>${h(next.workType==="Pick"?next.from:next.to)} · ${h(next.licensePlate)}</strong></p>`:""}`}
  </details>`;
}
