"use strict";

function erpProcess(state,ui,chosen) {
  const key = ui.erpModule || "purchaseOrders";
  const warehouse = ui.activeWarehouse;
  const record = state[key].find(r=>r.id===ui.erpRecord && r.warehouse===warehouse);
  if (!record) return null;
  const t = labText;
  const po = key==="purchaseOrders", so = key==="salesOrders";
  const linked = key==="works" ? [record] : state.works.filter(w=>w.ref===record.id && w.warehouse===warehouse);
  const work = linked.find(w=>["Open","In progress"].includes(w.status)) || linked.find(w=>w.status==="Closed");
  const next = work?.lines.find(l=>l.status==="Open");
  const locations = state.locations.filter(l=>l.warehouse===warehouse);
  const dock = type=>locations.find(l=>l.type===type)?.code;
  const view = {warehouse,locations,stock:state.stock.filter(r=>r.warehouse===warehouse),markers:[]};
  const info = {view,work,record,next};
  const shortages = so ? Object.entries(record.shortages || {}).filter(([,n])=>n>0) : [];
  info.warning = shortages.length ? t("Manquant","Дефицит")+" · "+shortages.map(([sku,n])=>sku+" × "+n).join(", ") : "";
  let from, to;
  if (next) {
    from = next.from;
    to = next.to;
    const pick = next.workType==="Pick";
    if (!pick && !to) {
      to = chosen || getPutawayChoices(state,next.sku,warehouse).find(c=>c.freeSpace>=next.qty)?.code;
    }
    info.title = next.workType+" · "+next.sku+" × "+next.qty;
    info.detail = pick ? t("Confirmez le prélèvement pour déplacer cette quantité vers STAGE, la zone de transit. La dépose reste à faire.",
      "Подтвердите Pick, чтобы переместить это количество в транзитную зону STAGE. Размещение выполняется следующим шагом.") :
      !to ? t("La marchandise reste en transit. Libérez une place ou créez un emplacement compatible, puis revenez dans Work.",
      "Товар остаётся в транзитной зоне. Освободите место или создайте подходящую ячейку и вернитесь в Work.") :
      work.orderType==="SO" ? t("Confirmez Put pour déposer au quai. L’expédition reste à confirmer.","Подтвердите Put, чтобы доставить товар к воротам. Отгрузку нужно подтвердить отдельно.") :
      t("Vérifiez l’adresse de destination puis confirmez Put. Le stock quittera STAGE et sera comptabilisé à cette adresse.",
      "Сверьте адрес назначения и подтвердите Put. Остаток спишется из STAGE и появится в указанной ячейке.");
    if (po || so) info.detail = t("Ouvrez le travail lié. ","Откройте связанное задание. ")+info.detail;
  } else if (po && record.lines.some(l=>l.received<l.ordered)) {
    to = dock("RECEP");
    info.title = t("Réception attendue","Ожидается приёмка");
    info.detail = t("Indiquez la quantité livrée dans la ligne et cliquez sur Recevoir. Le système créera une plaque LP et un travail de rangement.",
      "Укажите доставленное количество в строке и нажмите «Принять». Система присвоит палете номер LP и создаст задание на размещение.");
  } else if (so && record.status==="open") {
    info.title = t("Réserver le stock","Резервирование");
    info.detail = t("Le lancement réserve les quantités disponibles et génère le travail de prélèvement. Le stock ne bouge pas encore.",
      "Передача заказа на склад резервирует доступное количество и создаёт задание на отбор. Товар пока остаётся в ячейках.");
  } else if (so && record.status==="shipped") {
    info.title = t("Expédié","Отгружено");
    info.detail = t("La marchandise a quitté le quai.","Товар покинул зону отгрузки.");
  } else if (so && record.status==="released" && !work) {
    info.title = t("Aucun prélèvement","Нет задания на отбор");
    info.detail = t("Vérifiez les disponibilités et les réservations.","Проверьте доступные остатки и резервы.");
  } else if (work?.status==="Closed") {
    const puts = linked.flatMap(w=>w.lines.filter(l=>l.workType==="Put" && l.status==="Closed"));
    from = puts.at(-1)?.to;
    info.title = t("Dépose terminée","Размещение завершено");
    info.detail = puts.map(l=>l.sku+" × "+l.qty+" → "+l.to).join(" · ");
    if (work.orderType==="SO") info.detail += t(". Consultez le statut de la commande avant expédition.",". Перед отгрузкой проверьте статус заказа.");
    info.done = true;
  } else {
    info.title = record.status || record.id;
    info.detail = t("Aucune opération en attente.","Нет ожидающих действий.");
  }
  view.selected = from || to;
  if (from && to) view.route = {from,to};
  if (from) view.markers.push({code:from,text:(info.done?"✓ ":t("Ici · ","Здесь · "))+from,tone:info.done?"done":"action"});
  if (to) view.markers.push({code:to,text:"→ "+to,tone:"target"});
  // A custom address suffix is not necessarily a shelf height. Pack the visible racks into the model.
  if (state.entity==="FR02") {
    const focus = [from,to].filter(Boolean);
    const racks = locations.filter(l=>!l.isDock);
    if (racks.length>12) racks.sort((a,b)=>Number(focus.includes(b.code))-Number(focus.includes(a.code)));
    view.locations = locations.filter(l=>l.isDock).concat(racks.slice(0,12).map((l,i)=>({...l,modelIndex:i})));
    info.partial = racks.length>12;
  }
  return info;
}

function renderERPGuide(state,ui) {
  const model = erpProcess(state,ui);
  if (!model) return "";
  const {view,work,record,next} = model;
  const t = labText, h = warehouseHTML;
  const route = view.route ? view.route.from+" → "+view.route.to : view.selected || "";
  const open = !!ui.erpMap;
  const camera = (direction,label)=>`<button data-action="warehouse-3d-camera" data-direction="${direction}">${label}</button>`;
  return `<section class="erp-guide">
    <div role="status"><strong>${h(model.title)}</strong> <b id="erp-route">${h(route)}</b>
    <p>${h(model.detail)}</p>${model.warning?`<p class="lab-fail">${h(model.warning)}</p>`:""}</div>
    <div class="guide-buttons">
      ${next && record!==work?`<button data-action="erp-module" data-module="works" data-record="${h(work.id)}">${t("Ouvrir","Открыть")} ${h(work.id)} →</button>`:""}
      <button class="guide-icon" data-action="erp-map" aria-controls="erp-map-panel" aria-expanded="${open}"
        aria-label="${t("Plan 3D","Схема 3D")}" title="${t("Plan 3D","Схема 3D")}">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2 22 7.5v9L12 22 2 16.5v-9L12 2ZM2 7.5 12 13l10-5.5M12 13v9"/></svg>
      </button>
      <button class="guide-icon" data-action="erp-dialog" data-id="erp-help" aria-haspopup="dialog"
        aria-label="${t("Comment ça marche ?","Как это работает")}" title="${t("Comment ça marche ?","Как это работает")}">
        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.6 2.54C12.4 12.3 12 12.8 12 14m0 3h.01"/></svg>
      </button>
    </div>
    <dialog id="erp-help" aria-labelledby="erp-help-label"><form method="dialog"><button aria-label="${t("Fermer","Закрыть")}">✕</button></form>
      <h3 id="erp-help-label">${h(model.title)}</h3>
      <p>${h(model.detail)}</p>
      ${next?`<p>LP · ${h(next.licensePlate || "—")}<br>Work · ${h(work.id)}<br>${h(next.directive || "")}</p>`:""}
      <p>${t("LP identifie une unité logistique. Work regroupe les instructions du magasinier. Pick enlève le stock de son adresse, Put confirme sa dépose.",
      "LP — номер грузовой единицы, например палеты. Work объединяет действия кладовщика. Pick снимает товар с исходного адреса, Put подтверждает размещение.")}</p>
      <p>${t("La flèche indique le prochain mouvement. Seule la confirmation modifie le stock.",
      "Стрелка показывает предстоящее перемещение. Просмотр схемы не меняет остатки.")}</p>
    </dialog>
    <div id="erp-map-panel" ${open?"":"hidden"}>
      <div id="warehouse-3d-scene" class="erp-scene" data-erp-scene></div>
      <div class="guide-buttons">${camera("-1","↶")}${camera("1","↷")}${camera("top",t("Dessus","Сверху"))}${camera("zoom-out","−")}${camera("zoom-in","+")}${camera("reset",t("Réinitialiser","Сбросить"))}</div>
      <small id="erp-slot" aria-live="polite">${t("Sélectionnez un emplacement pour voir son stock.","Выберите ячейку на схеме, чтобы увидеть остатки.")}</small>
      ${model.partial?`<small>${t("Vue limitée à 12 emplacements, trajet prioritaire.","Показано до 12 ячеек, включая маршрут.")}</small>`:""}
    </div>
  </section>`;
}

function syncERPMap(state,ui) {
  const panel = document.getElementById("erp-map-panel");
  if (!panel || panel.hidden) return;
  const data = () => {
    const chosen = document.querySelector('.erp-tools select[id^="work-dest-"]')?.value;
    return erpProcess(state,ui,chosen).view;
  };
  const route = data().route;
  if (route) document.getElementById("erp-route").textContent = route.from+" → "+route.to;
  syncWarehouse3DScene(state,ui,code=>{
    const rows = state.stock.filter(r=>r.warehouse===ui.activeWarehouse && r.location===code);
    document.getElementById("erp-slot").textContent = code+" · "+(rows.map(r=>r.sku+" × "+r.qty).join(", ") || labText("Vide","Пусто"));
  }, data);
}
