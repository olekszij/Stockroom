"use strict";

function labText(fr,ru) { return stockroomLanguage === "ru" ? ru : fr; }

function renderDecision(d) {
  const t = labText, h = warehouseHTML;
  const reasons = {
    dock:t("Quai de transit","Транзитная зона"),
    prior:t("Déjà retenu par une règle précédente","Уже учтена предыдущей директивой"),
    zone:t("Hors zone cible","Вне целевой зоны"),
    full:t("Plein","Заполнена"),
    planned:t("Places affectées à des tâches ouvertes","Место занято открытыми заданиями"),
    mixed:t("Autre article présent ou attendu, mélange interdit","Есть или ожидается другой SKU, смешивание запрещено"),
    incoming:t("Même article déjà prévu dans cet emplacement","Открыто задание на размещение того же SKU"),
    same:t("Même article, consolidation prioritaire","Тот же SKU, приоритет консолидации"),
    eligible:t("Admissible","Подходит")
  };
  return `<div class="decision"><strong>${h(d.sku)} × ${d.qty} · ${h(d.warehouse)}</strong>
    <p>${d.allocations.map(a=>h(a.code)+" × "+a.qty).join(" → ")}
    ${d.remaining ? `<b class="lab-fail">${t("Sans destination","Без назначения")} · ${d.remaining}</b>` : ""}</p>
    <p>${t("Par ordre de priorité, puis même article présent ou attendu, puis espace libre décroissant. À égalité, ordre de création. Le calcul inclut les tâches ouvertes.",
      "Сначала учитывается приоритет директивы, затем наличие того же SKU, затем ожидаемое размещение этого SKU, затем свободное место по убыванию. При равенстве действует порядок создания. Открытые задания уже учтены.")}</p>
    ${d.trace.map(rule=>`<details open><summary>${h(rule.sequence)} · ${h(rule.id || "Default")} → ${h(rule.zone)}</summary>
      <div class="table-container"><table class="data-table"><thead><tr>
      ${[t("Emplacement","Ячейка"),t("Zone / profil","Зона / профиль"),t("Libre","Свободно"),t("Planifié","Запланировано"),t("Décision","Решение")].map(x=>`<th>${x}</th>`).join("")}</tr></thead>
      <tbody>${rule.checks.map(c=>{
        const available = ["same","incoming","eligible"].includes(c.reason);
        const index = available ? d.allocations.findIndex(a=>a.code===c.code) : -1;
        const result = index >= 0 ? "#" + (index+1) + " · " + d.allocations[index].qty + " — " :
          available ? t("Besoin déjà couvert · ","Объём уже распределён · ") : "";
        return `<tr><td>${h(c.code)}</td><td>${h(c.zone)} / ${h(c.profile)}</td><td>${c.free ?? "—"}</td><td>${c.pending ?? "—"}</td>
          <td class="${index>=0?"lab-pass":""}">${result}${reasons[c.reason]}</td></tr>`;
      }).join("")}</tbody></table></div></details>`).join("")}</div>`;
}

function runAcceptance(state, test) {
  const d = evaluatePutaway(state,test.sku,test.qty,test.warehouse);
  if (!d) return {pass:false,decision:null};
  const pass = test.expected === "@full" ? d.remaining === 0 :
    test.expected === "@none" ? !d.allocations.length :
    test.expected === "@partial" ? d.remaining > 0 && d.remaining < d.qty :
    test.expected === "@split" ? !d.remaining && d.allocations.length > 1 :
    !d.remaining && d.allocations[0]?.code === test.expected;
  return {pass,decision:d};
}

function labExpectations(state,warehouse,t=labText) {
  return new Map([
    ["@full",t("Tout placer","Разместить всё")],
    ["@none",t("Aucune destination","Нет подходящих ячеек")],
    ["@partial",t("Placement partiel","Частичное размещение")],
    ["@split",t("Tout placer sur plusieurs emplacements","Разместить всё в нескольких ячейках")],
    ...state.locations.filter(l=>!l.isDock && l.warehouse===warehouse).map(l=>[l.code,t("Tout placer, commencer par ","Разместить всё, начать с ")+l.code])
  ]);
}

function renderAcceptance(state,ui) {
  const pro = ui.activeTab==="erp" && ui.professional;
  const t = pro ? professionalLabel : labText, h = warehouseHTML, warehouse = ui.activeWarehouse;
  const tests = (state.acceptanceTests || []).map((test,i)=>({test,i})).filter(x=>x.test.warehouse===warehouse);
  const selected = ui.labInput?.warehouse === warehouse ? ui.labInput : {};
  const labels = labExpectations(state,warehouse,t);
  const option = (value,label,current)=>`<option value="${h(value)}" ${value===current?"selected":""}>${h(label)}</option>`;
  function result(test) {
    const {pass,decision} = runAcceptance(state,test);
    if (pro) return `<strong>${pass?"PASS":"FAIL"}</strong> · ${decision ? decision.allocations.map(a=>h(a.code)+" × "+a.qty).join(", ")+" · Unallocated: "+decision.remaining : "Invalid setup"}`;
    return `<strong class="${pass?"lab-pass":"lab-fail"}">${pass?"✓ PASS":"✕ FAIL"}</strong>
      ${decision ? renderDecision(decision) : t("Vérifiez le quai et l’article.","Проверьте зону приёмки и товар.")}`;
  }
  return `<section class="layout-lab">
    <h3>Acceptance Tests · PO / Put · ${h(warehouse)}</h3>
    ${pro?"":`<p>${t("Vérifiez les directives sur le stock actuel sans créer de réception ni de travail. Les tests enregistrés sont recalculés à chaque ouverture.",
      "Проверьте директивы на текущих остатках без создания приёмки и заданий. Сохранённые тесты пересчитываются при каждом открытии.")}</p>`}
    <div class="layout-forms"><form id="acceptance">
      <label>SKU<select name="sku">${state.items.map(i=>option(i.sku,i.sku,selected.sku)).join("")}</select></label>
      <label>${t("Quantité","Количество")}<input type="number" name="qty" value="${selected.qty ?? 10}" min="1" max="1000000" required></label>
      <label>${t("Résultat attendu","Ожидаемый результат")}<select name="expected">${[...labels].map(([k,v])=>option(k,v,selected.expected)).join("")}</select></label>
      <div><button class="btn btn-primary">${t("Tester","Проверить")}</button>
      <button class="btn btn-secondary" value="save">${t("Tester et enregistrer","Проверить и сохранить")}</button></div>
    </form></div>
    ${selected.sku ? `<div role="status">${result(selected)}</div>` : ""}
    <h3>${t("Tests enregistrés","Сохранённые тесты")} · ${tests.length}</h3>
    ${tests.map(({test,i})=>`<details><summary>${runAcceptance(state,test).pass?"✓ PASS":"✕ FAIL"} · ${h(test.sku)} × ${test.qty} · ${h(labels.get(test.expected))}</summary>
      ${result(test)}<button class="btn btn-secondary" data-action="remove-acceptance" data-index="${i}">${t("Supprimer ce test","Удалить тест")}</button></details>`).join("")}
    ${pro?"":renderIncident(state,ui)}
  </section>`;
}

// WMS-0042 runs on a private fixture so a repair never modifies the learner's own rules.
function incidentDecision(zone) {
  const fixture = setupCompany({site:"LYON",warehouse:"WH-LYON",location:"L-01-01",sku:"BOX-01",capacity:20});
  const rule = fixture.locationDirectives.find(d=>d.orderType==="PO");
  rule.targetZone = zone;
  return evaluatePutaway(fixture,"BOX-01",10,"WH-LYON");
}

function renderIncident(state,ui) {
  const t = labText;
  const zone = ui.incidentZone || "ZONE-PICK";
  const d = incidentDecision(zone);
  return `<details class="incident" ${ui.incidentZone?"open":""}>
    <summary>Consultant Lab · WMS-0042 · ${t("Aucune destination","Нет места назначения")}</summary>
    <p>« Depuis ce matin, aucune destination n’est proposée à la réception de BOX-01. »</p>
    <p>${t("Cas isolé. Inspectez la trace, corrigez la zone cible de DIR-PUT-01 et vérifiez que les 10 unités arrivent en L-01-01.",
      "Изолированный сценарий. Изучите расчёт, исправьте целевую зону DIR-PUT-01 и добейтесь размещения 10 единиц в L-01-01.")}</p>
    ${renderDecision(d)}
    <div class="layout-forms"><form id="incident-zone"><label>DIR-PUT-01 · Target zone
      <select name="zone">${["ZONE-PICK","ZONE-RECEP","ZONE-BULK"].map(z=>`<option ${z===zone?"selected":""}>${z}</option>`).join("")}</select></label>
      <button class="btn btn-primary">${t("Corriger et tester","Исправить и проверить")}</button>
    </form></div>
    ${ui.incidentZone ? (d.remaining ? `<p class="lab-fail">${t("Comparez la zone cible à celle de L-01-01.","Сравните целевую зону с зоной ячейки L-01-01.")}</p>` :
      `<p class="lab-pass">✓ ${t("Incident résolu. La directive ciblait une zone sans emplacement de stockage.","Инцидент устранён. Директива направляла товар в зону без ячеек хранения.")}</p>`) : ""}
  </details>`;
}
