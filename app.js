"use strict";

    /* ==========================================================================
       SECTION 1: DATA SEED (Dynamics 365 Supply Chain Management Data Model)
       ========================================================================== */
    const STATE_VERSION = 2;

    const D365_SETUP = {
      legalEntities: [
        { id: "FR01", name: "Maison Lumière France SAS", currency: "EUR" },
        { id: "FR02", name: "Lyon Distribution SAS", currency: "EUR" }
      ],
      sites: [
        { id: "SITE-01", name: "Ivry-sur-Seine", legalEntityId: "FR01" }
      ],
      warehouses: [
        { id: "WH-MAIN", name: "Entrepôt Principal (Distribution)", siteId: "SITE-01", isWmsEnabled: true },
        { id: "WH-RETAIL", name: "Entrepôt Magasin / Détail", siteId: "SITE-01", isWmsEnabled: true }
      ],
      locationTypes: [
        { id: "RECEP", name: "Quai de Réception", isDock: true },
        { id: "BULK",  name: "Stockage Masse (Palettes)", isDock: false },
        { id: "PICK",  name: "Prélèvement (Picking détail)", isDock: false },
        { id: "EXPED", name: "Quai d'Expédition", isDock: true }
      ],
      locationProfiles: [
        { id: "PROF-RECEP", name: "Quai Réception Docks", allowMixedItems: true, requireLP: true, capacityType: "unlimited" },
        { id: "PROF-BULK",  name: "Rack Masse Palette", allowMixedItems: false, requireLP: true, capacityType: "quantity", maxCapacity: 200 },
        { id: "PROF-PICK",  name: "Alvéole Picking Dynamique", allowMixedItems: true, requireLP: false, capacityType: "quantity", maxCapacity: 600 },
        { id: "PROF-EXPED", name: "Quai Expédition Docks", allowMixedItems: true, requireLP: true, capacityType: "unlimited" }
      ],
      zoneGroups: [
        { id: "ZG-INBOUND", name: "Flux Entrant" },
        { id: "ZG-STORAGE", name: "Stockage Réserve & Picking" },
        { id: "ZG-OUTBOUND", name: "Flux Sortant" }
      ],
      zones: [
        { id: "ZONE-RECEP", name: "Zone Réception Quai", group: "ZG-INBOUND" },
        { id: "ZONE-BULK",  name: "Zone Réserve Palettes A", group: "ZG-STORAGE" },
        { id: "ZONE-PICK",  name: "Zone Picking Dynamique B", group: "ZG-STORAGE" },
        { id: "ZONE-EXPED", name: "Zone Expédition Quai", group: "ZG-OUTBOUND" }
      ]
    };

    const SEED_DATA = {
      version: STATE_VERSION,
      items: [
        { sku: "CAF-1KG", name: "Café en grains 1 kg", zone: "ZONE-BULK", tracking: "batch", unit: "KG", unitWeight: 1.0, unitVol: 0.002 },
        { sku: "CHO-500", name: "Chocolat en poudre 500 g", zone: "ZONE-BULK", tracking: "batch", unit: "BOITE", unitWeight: 0.5, unitVol: 0.001 },
        { sku: "SIR-VAN", name: "Sirop de vanille 1 L", zone: "ZONE-BULK", tracking: "batch", unit: "BOUT", unitWeight: 1.2, unitVol: 0.0015 },
        { sku: "AVO-1L",  name: "Lait d'avoine 1 L", zone: "ZONE-BULK", tracking: "batch", unit: "BRIQUE", unitWeight: 1.0, unitVol: 0.0012 },
        { sku: "GOB-12",  name: "Gobelets carton 12 oz", zone: "ZONE-PICK", tracking: "none", unit: "CARTON", unitWeight: 0.2, unitVol: 0.005 },
        { sku: "COUV-12", name: "Couvercles gobelets 12 oz", zone: "ZONE-PICK", tracking: "none", unit: "CARTON", unitWeight: 0.1, unitVol: 0.003 }
      ],
      locations: [
        // WH-MAIN Locations (Aisle-Rack-Level format)
        { code: "RECEPTION",  warehouse: "WH-MAIN", zone: "ZONE-RECEP", type: "RECEP", profile: "PROF-RECEP", capacity: Infinity, isDock: true },
        { code: "EXPEDITION", warehouse: "WH-MAIN", zone: "ZONE-EXPED", type: "EXPED", profile: "PROF-EXPED", capacity: Infinity, isDock: true },
        { code: "A-01-01",    warehouse: "WH-MAIN", zone: "ZONE-BULK",  type: "BULK",  profile: "PROF-BULK",  capacity: 200, isDock: false },
        { code: "A-01-02",    warehouse: "WH-MAIN", zone: "ZONE-BULK",  type: "BULK",  profile: "PROF-BULK",  capacity: 200, isDock: false },
        { code: "A-02-01",    warehouse: "WH-MAIN", zone: "ZONE-BULK",  type: "BULK",  profile: "PROF-BULK",  capacity: 200, isDock: false },
        { code: "A-02-02",    warehouse: "WH-MAIN", zone: "ZONE-BULK",  type: "BULK",  profile: "PROF-BULK",  capacity: 200, isDock: false },
        { code: "B-01-01",    warehouse: "WH-MAIN", zone: "ZONE-PICK",  type: "PICK",  profile: "PROF-PICK",  capacity: 600, isDock: false },
        { code: "B-01-02",    warehouse: "WH-MAIN", zone: "ZONE-PICK",  type: "PICK",  profile: "PROF-PICK",  capacity: 600, isDock: false },
        // WH-RETAIL Locations
        { code: "RECEP-RET",  warehouse: "WH-RETAIL", zone: "ZONE-RECEP", type: "RECEP", profile: "PROF-RECEP", capacity: Infinity, isDock: true },
        { code: "EXPED-RET",  warehouse: "WH-RETAIL", zone: "ZONE-EXPED", type: "EXPED", profile: "PROF-EXPED", capacity: Infinity, isDock: true },
        { code: "R-01-01",    warehouse: "WH-RETAIL", zone: "ZONE-PICK",  type: "PICK",  profile: "PROF-PICK",  capacity: 150, isDock: false },
        { code: "R-01-02",    warehouse: "WH-RETAIL", zone: "ZONE-PICK",  type: "PICK",  profile: "PROF-PICK",  capacity: 150, isDock: false }
      ],
      stock: [
        { id: "STK-1", sku: "CAF-1KG", site: "SITE-01", warehouse: "WH-MAIN", location: "A-01-01", licensePlate: "LP-1001", batch: "LOT-CAF-01", expDate: "2026-12-31", status: "Disponible", qty: 120, reservedQty: 0 },
        { id: "STK-2", sku: "CAF-1KG", site: "SITE-01", warehouse: "WH-MAIN", location: "A-01-02", licensePlate: "LP-1002", batch: "LOT-CAF-02", expDate: "2026-09-30", status: "Disponible", qty: 60, reservedQty: 0 },
        { id: "STK-3", sku: "CHO-500", site: "SITE-01", warehouse: "WH-MAIN", location: "A-02-01", licensePlate: "LP-1003", batch: "LOT-CHO-01", expDate: "2026-11-15", status: "Disponible", qty: 80, reservedQty: 0 },
        { id: "STK-4", sku: "AVO-1L",  site: "SITE-01", warehouse: "WH-MAIN", location: "A-02-02", licensePlate: "LP-1004", batch: "LOT-AVO-01", expDate: "2026-10-31", status: "Disponible", qty: 90, reservedQty: 0 },
        { id: "STK-5", sku: "SIR-VAN", site: "SITE-01", warehouse: "WH-MAIN", location: "A-02-02", licensePlate: "LP-1005", batch: "LOT-SIR-01", expDate: "2027-01-15", status: "Disponible", qty: 40, reservedQty: 0 },
        { id: "STK-6", sku: "GOB-12",  site: "SITE-01", warehouse: "WH-MAIN", location: "B-01-01", licensePlate: "LP-1006", batch: null, expDate: null, status: "Disponible", qty: 300, reservedQty: 0 },
        { id: "STK-7", sku: "COUV-12", site: "SITE-01", warehouse: "WH-MAIN", location: "B-01-02", licensePlate: "LP-1007", batch: null, expDate: null, status: "Disponible", qty: 250, reservedQty: 0 }
      ],
      purchaseOrders: [
        {
          id: "PO-1001",
          warehouse: "WH-MAIN",
          supplier: "Torréfaction Artisanale des Alpes",
          lines: [
            { sku: "CAF-1KG", ordered: 150, received: 0 },
            { sku: "CHO-500", ordered: 60, received: 0 }
          ]
        },
        {
          id: "PO-1002",
          warehouse: "WH-MAIN",
          supplier: "EcoEmballages Direct",
          lines: [
            { sku: "GOB-12", ordered: 500, received: 0 },
            { sku: "COUV-12", ordered: 200, received: 0 }
          ]
        }
      ],
      salesOrders: [
        {
          id: "SO-2001",
          warehouse: "WH-MAIN",
          customer: "Café Central de Paris",
          status: "open", // open | released | picked | shipped
          lines: [
            { sku: "CAF-1KG", qty: 40 },
            { sku: "GOB-12", qty: 100 }
          ],
          shortages: {}
        },
        {
          id: "SO-2002",
          warehouse: "WH-MAIN",
          customer: "Bistrot du Port Maritime",
          status: "open",
          lines: [
            { sku: "AVO-1L", qty: 30 },
            { sku: "SIR-VAN", qty: 10 },
            { sku: "CAF-1KG", qty: 25 }
          ],
          shortages: {}
        },
        {
          id: "SO-2003",
          warehouse: "WH-MAIN",
          customer: "Grand Hôtel de la Plage",
          status: "open",
          lines: [
            { sku: "CHO-500", qty: 100 } // only 80 in stock -> shortage of 20
          ],
          shortages: {}
        }
      ],
      workTemplates: [
        { id: "WT-PO-PUT", name: "Rangement Réception Achat", orderType: "PO", steps: ["Pick", "Put"] },
        { id: "WT-SO-PICK", name: "Prélèvement Expédition Vente", orderType: "SO", steps: ["Pick", "Put"] },
        { id: "WT-REPLEN", name: "Réapprovisionnement Picking", orderType: "REPLEN", steps: ["Pick", "Put"] }
      ],
      locationDirectives: [
        {
          id: "DIR-PUT-01",
          sequence: 10,
          name: "Rangement Palettes Masse (BULK)",
          workType: "Put",
          orderType: "PO",
          warehouse: "WH-MAIN",
          targetZone: "ZONE-BULK",
          strategy: "ConsolidateEmpty",
          description: "Directive 10, ligne 1 : Rangement en zone BULK (Consolidation SKU + Espace libre)"
        },
        {
          id: "DIR-PUT-02",
          sequence: 20,
          name: "Rangement Picking Dynamique (PICK)",
          workType: "Put",
          orderType: "PO",
          warehouse: "WH-MAIN",
          targetZone: "ZONE-PICK",
          strategy: "ConsolidateEmpty",
          description: "Directive 20, ligne 1 : Rangement en zone PICK (Alvéoles)"
        },
        {
          id: "DIR-PICK-01",
          sequence: 10,
          name: "Prélèvement Vente Zone Stockage (FEFO)",
          workType: "Pick",
          orderType: "SO",
          warehouse: "WH-MAIN",
          targetZone: "ZONE-STORAGE",
          strategy: "FEFO",
          description: "Directive 10, ligne 1 : Prélèvement zone STORAGE selon règle FEFO"
        }
      ],
      waveTemplates: [
        {
          id: "WVT-STANDARD",
          name: "Expédition Standard Vente (Shipping Wave)",
          warehouse: "WH-MAIN",
          steps: ["ReleaseToWarehouse", "CreateWork"],
          autoProcess: true
        }
      ],
      loads: [
        { id: "LOAD-001", warehouse: "WH-MAIN", carrier: "Transport Express France", status: "Open", shipmentIds: ["SHP-001"] },
        { id: "LOAD-002", warehouse: "WH-MAIN", carrier: "Logistique Paris Sud", status: "Open", shipmentIds: ["SHP-002"] },
        { id: "LOAD-003", warehouse: "WH-MAIN", carrier: "Transport Express France", status: "Open", shipmentIds: ["SHP-003"] }
      ],
      shipments: [
        { id: "SHP-001", orderId: "SO-2001", customer: "Café Central de Paris", warehouse: "WH-MAIN", loadId: "LOAD-001", waveId: "WAV-001", status: "Open" },
        { id: "SHP-002", orderId: "SO-2002", customer: "Bistrot du Port Maritime", warehouse: "WH-MAIN", loadId: "LOAD-002", waveId: null, status: "Open" },
        { id: "SHP-003", orderId: "SO-2003", customer: "Grand Hôtel de la Plage", warehouse: "WH-MAIN", loadId: "LOAD-003", waveId: null, status: "Open" }
      ],
      waves: [
        {
          id: "WAV-001",
          templateId: "WVT-STANDARD",
          warehouse: "WH-MAIN",
          status: "Created",
          shipmentIds: ["SHP-001"],
          workIds: [],
          createdAt: "08:15:00"
        }
      ],
      works: [],
      tasks: [], // WorkTask legacy bridge
      movementLogs: [
        { time: "08:00:00", text: "Initialisation du stock de démonstration D365 WMS (WH-MAIN)." }
      ]
    };

    function createFreshWarehouseState() {
      return JSON.parse(JSON.stringify(SEED_DATA));
    }

    function migrateWarehouseState(saved) {
      if (!saved || typeof saved !== "object" || saved.version !== STATE_VERSION || !Array.isArray(saved.stock)) {
        return createFreshWarehouseState();
      }
      return saved;
    }


    /* ==========================================================================
       SECTION 2: DOMAIN LOGIC (Pure functions, no DOM access)
       ========================================================================== */
    let _taskCounter = 100;
    function generateTaskId() {
      _taskCounter++;
      return "TSK-" + _taskCounter;
    }

    let _workCounter = 1000;
    function generateWorkId() {
      _workCounter++;
      return "WRK-" + _workCounter;
    }

    let _lpCounter = 1007;
    function generateLicensePlate() {
      _lpCounter++;
      return "LP-" + _lpCounter;
    }

    let _waveCounter = 1;
    function generateWaveId() {
      _waveCounter++;
      return "WAV-" + String(_waveCounter).padStart(3, '0');
    }

    function getNowTimeStr() {
      const d = new Date();
      return [d.getHours(), d.getMinutes(), d.getSeconds()]
        .map(n => String(n).padStart(2, '0'))
        .join(':');
    }

    function addLog(state, text) {
      state.movementLogs.unshift({
        time: getNowTimeStr(),
        text: text
      });
      if (state.movementLogs.length > 30) {
        state.movementLogs = state.movementLogs.slice(0, 30);
      }
    }

    // Create D365 Work Order with paired Pick/Put lines
    function createWorkOrder(state, orderType, refId, templateId, linesData, warehouse = "WH-MAIN") {
      if (!state.works) state.works = [];
      const workId = generateWorkId();
      const lines = [];

      linesData.forEach((item, idx) => {
        const pickLineNum = (idx * 2) + 1;
        const putLineNum = (idx * 2) + 2;
        // Line 1: Pick
        lines.push({
          lineNum: pickLineNum,
          workType: "Pick",
          sku: item.sku,
          qty: item.qty,
          from: item.from,
          to: item.transit || "STAGE",
          licensePlate: item.licensePlate,
          taskId: item.taskId,
          batch: item.batch || null,
          serial: item.serial || null,
          directive: item.directive || null,
          status: "Open" // Open | Closed
        });
        // Line 2: Put
        lines.push({
          lineNum: putLineNum,
          workType: "Put",
          sku: item.sku,
          qty: item.qty,
          from: item.transit || "STAGE",
          to: item.to || "",
          licensePlate: item.licensePlate,
          taskId: item.taskId,
          batch: item.batch || null,
          serial: item.serial || null,
          directive: item.directive || null,
          status: "Open" // Open | Closed
        });
      });

      const work = {
        id: workId,
        orderType: orderType, // "PO" | "SO" | "REPLEN"
        templateId: templateId,
        workTemplate: templateId,
        warehouse: warehouse,
        ref: refId,
        status: "Open", // Open | In progress | Closed | Cancelled
        user: null,
        createdAt: getNowTimeStr(),
        lines: lines
      };

      state.works.unshift(work);
      return work;
    }

    function findLinkedWork(state, task) {
      const type = task.type === "putaway" ? "PO" : "SO";
      for (const work of state.works || []) {
        if (work.orderType !== type || work.ref !== task.ref || work.status === "Cancelled") continue;
        const pick = work.lines.find(line => line.workType === "Pick" && (line.taskId ? line.taskId === task.id :
          line.sku === task.sku && line.licensePlate === task.licensePlate && line.qty === task.qty && line.from === task.from &&
          work.lines.some(put => put.lineNum === line.lineNum + 1 && put.to === task.to && put.status !== "Closed")));
        if (pick) return { work, pick };
      }
      return null;
    }

    function findWorkStock(state, work, pick) {
      return state.stock.find(row => row.warehouse === work.warehouse && row.location === pick.from &&
        row.sku === pick.sku && row.licensePlate === pick.licensePlate && row.qty >= pick.qty &&
        (work.orderType === "PO" || (row.status === "Disponible" && row.reservedQty >= pick.qty)));
    }

    function validateWorkDestination(state, work, dest, qty, pick) {
      const location = state.locations.find(entry => entry.code === dest && entry.warehouse === work.warehouse);
      if (!location || (work.orderType === "SO" ? location.type !== "EXPED" : location.isDock)) {
        return `Emplacement de destination ${dest || "non renseigné"} invalide.`;
      }
      if (work.orderType === "REPLEN" && location.type !== "PICK") return "Choisissez un emplacement de picking.";
      if (state.entity === "FR02" && work.orderType === "PO") {
        const pending = state.tasks.filter(t => t.type === "putaway" && !t.done && t.to === dest && t.id !== pick.taskId);
        const reserved = pending.reduce((total,t) => total + t.qty, 0);
        if (qty + reserved > getLocationPhysicalFreeSpace(state,dest)) return "Capacité déjà affectée ou insuffisante : " + dest;
        const profile = companyProfiles(state).find(p => p.id === location.profile);
        if (!profile?.allowMixedItems && (pending.some(t => t.sku !== pick.sku) ||
            state.stock.some(row => row.location === dest && row.qty > 0 && row.sku !== pick.sku)))
          return "Profil incompatible avec le mélange de références : " + dest;
      }
      if (qty > getLocationPhysicalFreeSpace(state, dest)) return `Capacité insuffisante pour ${dest} (${qty} unités requises).`;
      return null;
    }

    // Work and legacy tasks both use the same physical move. Each open Pick owns its transit stock.
    function executeWorkLine(state, workId, lineNum, chosenDest = null) {
      const work = (state.works || []).find(entry => entry.id === workId);
      if (!work || work.status === "Closed" || work.status === "Cancelled") return { error: `Travail ${workId} indisponible.` };
      const line = work.lines.find(entry => entry.lineNum === lineNum);
      if (!line || line.status === "Closed") return { error: `Ligne de travail #${lineNum} indisponible.` };

      const isPick = line.workType === "Pick";
      const pick = isPick ? line : work.lines.find(entry => entry.lineNum === lineNum - 1 && entry.workType === "Pick");
      if (!pick || (!isPick && pick.status !== "Closed")) {
        return { error: "Validez d’abord le prélèvement (Pick) correspondant." };
      }
      const put = isPick ? work.lines.find(entry => entry.lineNum === lineNum + 1 && entry.workType === "Put") : line;
      if (!put) return { error: "Ligne de dépose introuvable." };
      const destination = chosenDest || put.to;
      if (!isPick || chosenDest) {
        const error = validateWorkDestination(state, work, destination, line.qty, pick);
        if (error) return { error };
      }

      const transitId = `TRANSIT-${work.id}-${pick.lineNum}`;
      const transit = !isPick && state.stock.find(row => row.id === transitId);
      // Older saves can have a validated Pick whose stock still sits at the source.
      const source = transit || findWorkStock(state, work, pick);
      if (!source || source.qty < line.qty) return { error: `Stock physique insuffisant pour ${line.licensePlate} en ${pick.from}.` };

      const target = isPick ? pick.to : destination;
      const reservedQty = isPick || work.orderType === "SO" ? line.qty : 0;
      const outboundOrder = !isPick && work.orderType === "SO" ? work.ref : undefined;
      const existing = !isPick && state.stock.find(row => row.warehouse === work.warehouse && row.location === target &&
        row.sku === source.sku && row.licensePlate === source.licensePlate && row.status === source.status &&
        row.batch === source.batch && row.expDate === source.expDate && row.outboundOrder === outboundOrder);
      if (existing) {
        existing.qty += line.qty;
        existing.reservedQty = (existing.reservedQty || 0) + reservedQty;
      } else {
        state.stock.push({ ...source, id: isPick ? transitId : `MOVE-${work.id}-${lineNum}`,
          location: target, qty: line.qty, reservedQty, outboundOrder });
      }
      source.qty -= line.qty;
      source.reservedQty = Math.max(0, (source.reservedQty || 0) - line.qty);
      if (source.qty === 0) state.stock = state.stock.filter(row => row !== source);

      line.status = "Closed";
      work.status = isPick ? "In progress" : work.lines.every(entry => entry.status === "Closed") ? "Closed" : "In progress";
      if (!isPick) {
        const taskType = work.orderType === "PO" ? "putaway" : "pick";
        const task = state.tasks.find(entry => !entry.done && (line.taskId ? entry.id === line.taskId :
          entry.type === taskType && entry.ref === work.ref && entry.from === pick.from && entry.to === line.to &&
          entry.sku === line.sku && entry.qty === line.qty && entry.licensePlate === line.licensePlate));
        if (task && work.orderType !== "REPLEN") {
          task.to = destination;
          task.done = true;
        }
        line.to = destination;
      }
      addLog(state, `${isPick ? "Prélèvement (Pick)" : "Dépose (Put)"} validé : ${line.qty}x ${line.sku} (${line.licensePlate}) de ${line.from} vers ${target} (${work.id}).`);
      if (work.status === "Closed") {
        addLog(state, `Travail ${work.id} entièrement clôturé (Closed).`);
        const so = work.orderType === "SO" && state.salesOrders.find(entry => entry.id === work.ref);
        if (so && state.works.filter(entry => entry.ref === work.ref && entry.orderType === "SO").every(entry => entry.status === "Closed")) {
          so.status = "picked";
          addLog(state, `Commande client ${so.id} prête pour expédition (statut: picked).`);
        }
      }
      return { success: true, work };
    }

    function completeLinkedTask(state, task, linked, destination) {
      const { work, pick } = linked;
      const error = validateWorkDestination(state, work, destination, pick.qty, pick);
      if (error) return { error };
      if (pick.status !== "Closed") {
        const result = executeWorkLine(state, work.id, pick.lineNum);
        if (result.error) return result;
      }
      return executeWorkLine(state, work.id, pick.lineNum + 1, destination);
    }

    const replenishmentRule = { warehouse: "WH-MAIN", sku: "CAF-1KG", to: "B-01-02", min: 20, max: 80 };

    function getReplenishmentPlan(state, rule = replenishmentRule) {
      const targetStock = state.stock.filter(row => row.warehouse === rule.warehouse && row.location === rule.to && row.sku === rule.sku);
      const available = targetStock.reduce((sum, row) => sum + (row.status === "Disponible" ? row.qty - (row.reservedQty || 0) : 0), 0);
      const pending = state.works.find(work => work.orderType === "REPLEN" && work.warehouse === rule.warehouse &&
        work.status !== "Closed" && work.status !== "Cancelled" &&
        work.lines.some(line => line.workType === "Put" && line.sku === rule.sku && line.to === rule.to && line.status !== "Closed"));
      const sourceLocations = new Set(state.locations.filter(location => location.warehouse === rule.warehouse && location.type === "BULK").map(location => location.code));
      const candidates = state.stock.filter(row => row.warehouse === rule.warehouse && sourceLocations.has(row.location) &&
        row.sku === rule.sku && row.status === "Disponible" && row.qty > (row.reservedQty || 0)).sort((a, b) =>
        (a.expDate || "9999").localeCompare(b.expDate || "9999"));
      let remaining = Math.min(rule.max - available, getLocationFreeSpace(state, rule.to));
      const lines = [];
      if (available < rule.min && !pending) {
        for (const row of candidates) {
          if (remaining <= 0) break;
          const qty = Math.min(remaining, row.qty - (row.reservedQty || 0));
          lines.push({ row, qty });
          remaining -= qty;
        }
      }
      return { available, pending, lines };
    }

    function generateReplenishment(state, warehouse) {
      const rule = replenishmentRule;
      if (warehouse !== rule.warehouse) return { error: "Aucun seuil Min/Max pour cet entrepôt." };
      const plan = getReplenishmentPlan(state, rule);
      if (plan.pending) return { error: `Le travail ${plan.pending.id} est déjà en cours.` };
      if (plan.available >= rule.min) return { error: "Le stock disponible est au-dessus du seuil de déclenchement." };
      if (!plan.lines.length) return { error: "Pas de réserve disponible ou de capacité pour ce réapprovisionnement." };
      const lines = plan.lines.map(({ row, qty }) => {
        row.reservedQty = (row.reservedQty || 0) + qty;
        return { sku: rule.sku, qty, from: row.location, to: rule.to, licensePlate: row.licensePlate,
          batch: row.batch, directive: `Min ${rule.min} / Max ${rule.max}` };
      });
      const work = createWorkOrder(state, "REPLEN", rule.to, "WT-REPLEN", lines, warehouse);
      addLog(state, `Travail ${work.id} créé pour réapprovisionner ${rule.to} (${rule.sku}).`);
      return { work };
    }

    function executeScannedWork(state, workId, lineNum, locationCode, licensePlate, destination) {
      const work = state.works.find(entry => entry.id === workId);
      const line = work?.lines.find(entry => entry.lineNum === lineNum);
      if (!line) return { error: "Ligne de travail introuvable." };
      const expectedLocation = line.workType === "Pick" ? line.from : (destination || line.to);
      if (!expectedLocation || locationCode.trim().toUpperCase() !== expectedLocation.toUpperCase()) {
        return { error: "Le code d’emplacement scanné ne correspond pas à la ligne." };
      }
      if (!line.licensePlate || licensePlate.trim().toUpperCase() !== line.licensePlate.toUpperCase()) {
        return { error: "La plaque LP scannée ne correspond pas à la ligne." };
      }
      const result = executeWorkLine(state, workId, lineNum, destination);
      if (!result.error) line.scanned = true;
      return result;
    }

    function restoreWarehouseCounters(state) {
      const highest = (values, prefix, minimum) => values.reduce((max, value) =>
        value?.startsWith(prefix) ? Math.max(max, Number(value.slice(prefix.length)) || 0) : max, minimum);
      _taskCounter = highest(state.tasks.map(task => task.id), "TSK-", _taskCounter);
      _workCounter = highest(state.works.map(work => work.id), "WRK-", _workCounter);
      _waveCounter = highest(state.waves.map(wave => wave.id), "WAV-", _waveCounter);
      _lpCounter = highest([
        ...state.stock.map(row => row.licensePlate),
        ...state.tasks.map(task => task.licensePlate),
        ...state.works.flatMap(work => work.lines.map(line => line.licensePlate))
      ], "LP-", _lpCounter);
    }

    // Helper: Add or subtract stock at a location with D365 dimensions
    function adjustStock(state, sku, locationCode, deltaQty, options = {}) {
      const loc = state.locations.find(l => l.code === locationCode);
      const wh = options.warehouse || (loc ? loc.warehouse : "WH-MAIN");
      const site = options.site || state.site || "SITE-01";
      const lp = options.licensePlate || (options.requireLP ? generateLicensePlate() : null);
      const status = options.status || "Disponible";
      const batch = options.batch !== undefined ? options.batch : null;
      const expDate = options.expDate !== undefined ? options.expDate : null;

      if (deltaQty > 0) {
        // Find matching row or create new
        let row = state.stock.find(s => 
          s.sku === sku && 
          s.location === locationCode && 
          (!lp || s.licensePlate === lp) &&
          s.status === status &&
          s.batch === batch && (s.serial||null)===(options.serial||null)
        );
        if (row) {
          row.qty += deltaQty;
        } else {
          state.stock.push({
            id: "STK-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
            sku: sku,
            site: site,
            warehouse: wh,
            location: locationCode,
            licensePlate: lp || generateLicensePlate(),
            serial: options.serial || null,
            batch: batch,
            expDate: expDate,
            status: status,
            qty: deltaQty,
            reservedQty: 0
          });
        }
      } else if (deltaQty < 0) {
        let toDeduct = Math.abs(deltaQty);
        // Find matching rows at location
        const matching = state.stock.filter(s => 
          s.sku === sku && 
          s.location === locationCode && 
          (!options.licensePlate || s.licensePlate === options.licensePlate)
        );
        for (const r of matching) {
          if (toDeduct <= 0) break;
          const take = Math.min(r.qty, toDeduct);
          r.qty -= take;
          toDeduct -= take;
        }
      }
      // Remove zero or negative rows
      state.stock = state.stock.filter(s => s.qty > 0);
    }

    // Change Inventory Status on a License Plate (Disponible / Bloqué / Quarantaine)
    function changeInventoryStatus(state, licensePlate, newStatus) {
      const rows = state.stock.filter(s => s.licensePlate === licensePlate);
      if (rows.length === 0) return { error: `Plaque ${licensePlate} introuvable.` };
      
      const hasReservation = rows.some(r => (r.reservedQty || 0) > 0);
      if (hasReservation && newStatus !== "Disponible") {
        return { error: `Impossible de bloquer ${licensePlate} : du stock est réservé pour une commande.` };
      }

      for (const r of rows) {
        r.status = newStatus;
      }
      addLog(state, `Statut d'inventaire mis à jour pour ${licensePlate} : "${newStatus}".`);
      return { success: true };
    }

    // Free space in a non-dock location = capacity - used - planned in open putaways
    function getLocationFreeSpace(state, locCode) {
      const loc = state.locations.find(l => l.code === locCode);
      if (!loc) return 0;
      if (loc.isDock) return Infinity;
      const currentUsed = state.stock
        .filter(s => s.location === locCode)
        .reduce((sum, s) => sum + s.qty, 0);
      const plannedInTasks = state.tasks
        .filter(t => t.type === 'putaway' && !t.done && t.to === locCode)
        .reduce((sum, t) => sum + t.qty, 0);
      return Math.max(0, loc.capacity - currentUsed - plannedInTasks);
    }

    // Current physical free space right now (ignoring open tasks)
    function getLocationPhysicalFreeSpace(state, locCode) {
      const loc = state.locations.find(l => l.code === locCode);
      if (!loc) return 0;
      if (loc.isDock) return Infinity;
      const currentUsed = state.stock
        .filter(s => s.location === locCode)
        .reduce((sum, s) => sum + s.qty, 0);
      return Math.max(0, loc.capacity - currentUsed);
    }

    function getLocationDirectives(state, orderType, workType, warehouse) {
      return (state.locationDirectives || [])
        .filter(directive => directive.orderType === orderType && directive.workType === workType &&
          (directive.warehouse === warehouse || directive.warehouse === "ALL"))
        .sort((a, b) => a.sequence - b.sequence);
    }

    function findLocationDirective(state, orderType, workType, warehouse = "WH-MAIN") {
      return getLocationDirectives(state, orderType, workType, warehouse)[0] || null;
    }

    function changeDirectivePriority(state, id, direction) {
      const directive = state.locationDirectives.find(entry => entry.id === id);
      if (!directive) return { error: "Directive introuvable." };
      const directives = getLocationDirectives(state, directive.orderType, directive.workType, directive.warehouse);
      const peer = directives[directives.indexOf(directive) + direction];
      if (!peer) return { error: "La directive est déjà en bout de liste." };
      [directive.sequence, peer.sequence] = [peer.sequence, directive.sequence];
      state.directivePriorityChanged = true;
      return { success: true };
    }

    function getPutawayChoices(state, sku, warehouse, trace) {
      const item = state.items.find(entry => entry.sku === sku);
      if (!item) return [];
      const directives = getLocationDirectives(state, "PO", "Put", warehouse);
      if (!directives.length) directives.push({ targetZone: item.zone, name: "Directive par défaut" });
      const seen = new Set();
      const choices = [];
      const profiles = companyProfiles(state);
      for (const directive of directives) {
        const candidates = [];
        const checks = [];
        for (const location of state.locations) {
          if (location.warehouse !== warehouse) continue;
          const {code,zone,profile} = location;
          const check = {code,zone,profile};
          if (trace) checks.push(check);
          if (location.isDock) check.reason = "dock";
          else if (seen.has(code)) check.reason = "prior";
          else if (!["ALL","ZONE-STORAGE",zone].includes(directive.targetZone)) check.reason = "zone";
          if (check.reason) continue;
          const freeSpace = getLocationFreeSpace(state, code);
          if (trace) {
            check.free = freeSpace;
            check.pending = getLocationPhysicalFreeSpace(state,code) - freeSpace;
          }
          if (!freeSpace) {
            check.reason = check.pending ? "planned" : "full";
            continue;
          }
          const stock = state.stock.filter(row => row.warehouse === warehouse && row.location === code && row.qty > 0);
          const pending = state.tasks.filter(task => task.type === "putaway" && !task.done && task.to === code);
          if (profiles.find(p => p.id === profile)?.allowMixedItems === false &&
              (stock.some(row => row.sku !== sku) || pending.some(task => task.sku !== sku))) {
            check.reason = "mixed";
            continue;
          }
          const hasSku = stock.some(row => row.sku === sku);
          const incoming = pending.some(task=>task.sku===sku);
          check.reason = hasSku ? "same" : incoming ? "incoming" : "eligible";
          candidates.push({code,hasSku,incoming,freeSpace,directive});
          seen.add(code);
        }
        candidates.sort((a,b) => Number(b.hasSku) - Number(a.hasSku) || Number(b.incoming) - Number(a.incoming) || b.freeSpace - a.freeSpace);
        choices.push(...candidates);
        if (trace) trace.push({id:directive.id,sequence:directive.sequence,zone:directive.targetZone,checks});
      }
      return choices;
    }

    // Read-only allocation shared by receipts and acceptance tests. No task or LP counters.
    function evaluatePutaway(state, sku, qty, warehouse) {
      const trace = [], allocations = [];
      let remaining = qty;
      const dock = state.locations.find(l => l.warehouse === warehouse && l.type === "RECEP");
      if (!dock || !state.items.some(i => i.sku === sku) || !Number.isFinite(qty) || qty <= 0) return null;
      for (const candidate of getPutawayChoices(state,sku,warehouse,trace)) {
        if (remaining <= 0) break;
        const quantity = Math.min(remaining,candidate.freeSpace);
        const {id,sequence,name} = candidate.directive;
        allocations.push({code:candidate.code,qty:quantity,directive:sequence ? `Directive ${sequence} · ${id} · ${name}` : name});
        remaining -= quantity;
      }
      return {sku,qty,warehouse,from:dock.code,trace,allocations,remaining};
    }

    function planPutaway(state, sku, qty, poId, options = {}) {
      const decision = options.decision || evaluatePutaway(state,sku,qty,options.warehouse || "WH-MAIN");
      if (!decision) return [];
      const licensePlate = options.licensePlate || generateLicensePlate();
      const lines = [...decision.allocations];
      if (decision.remaining) lines.push({code:"",qty:decision.remaining,directive:"Aucun emplacement proposé : capacité ou profil incompatible."});
      return lines.map(line => ({id:generateTaskId(),type:"putaway",sku,qty:line.qty,licensePlate,
        from:decision.from,to:line.code,ref:poId,directive:line.directive,done:false}));
    }

    // 1. receive(po, lineIndex, qty)
    // Clamps qty to what remains, creates LP on RECEPTION, creates putaway tasks, logs it.
    function receive(state, poId, lineIndex, requestedQty, fields = {}) {
      const po = state.purchaseOrders.find(p => p.id === poId);
      if (!po || !po.lines[lineIndex]) return { state, error: "Commande ou ligne introuvable." };

      const warehouse = po.warehouse || "WH-MAIN";
      const dock = state.locations.find(location => location.warehouse === warehouse && location.type === "RECEP");
      if (!dock) return { error: "Quai de réception introuvable." };
      const line = po.lines[lineIndex];
      const remains = Math.max(0, line.ordered - line.received);
      const item = state.items.find(i => i.sku === line.sku);
      if (!item) return {error:"Unknown item."};
      const tracked = state.entity==="FR02" ? validateTrackedReceipt(state,item,requestedQty,remains,fields) : null;
      if (tracked?.error) return tracked;
      const actualQty = tracked?.amount ?? Math.max(0, Math.min(Number(requestedQty) || 0, remains));

      if (actualQty <= 0) {
        return { state, error: "Quantité à réceptionner invalide ou commande déjà soldée." };
      }

      const lp = generateLicensePlate();
      const batch = tracked ? tracked.batch : item.tracking==="batch" ? "LOT-"+line.sku.split("-")[0]+"-REC" : null;
      const expDate = tracked ? tracked.expDate : batch ? "2027-06-30" : null;
      const serial = tracked?.serial || null;
      if (tracked) (state.receipts ||= []).push({poId,lineIndex,warehouse,sku:line.sku,qty:actualQty,unit:item.unit,
        serial,batch,expDate,licensePlate:lp});

      line.received += actualQty;
      adjustStock(state, line.sku, dock.code, actualQty, {
        warehouse,
        licensePlate: lp,
        serial,
        batch: batch,
        expDate: expDate,
        status: "Disponible"
      });

      const decision = evaluatePutaway(state,line.sku,actualQty,warehouse);
      const putawayTasks = planPutaway(state, line.sku, actualQty, po.id, {
        decision, warehouse,
        licensePlate: lp
      });
      state.tasks.push(...putawayTasks);

      // Create D365 Work for PO Putaway
      if (putawayTasks.length > 0) {
        const linesData = putawayTasks.map(t => ({
          sku: t.sku,
          qty: t.qty,
          from: dock.code,
          to: t.to,
          licensePlate: t.licensePlate,
          taskId: t.id,
          batch: batch,
          serial,
          directive: t.directive
        }));
        const work = createWorkOrder(state, "PO", po.id, "WT-PO-PUT", linesData, warehouse);
        work.putawayDecision = decision;
      }

      addLog(state, `Réception de ${actualQty}x ${line.sku} (Plaque LP: ${lp}) sur ${dock.code} (PO: ${po.id}).`);

      return { state, error: null };
    }

    // 3. confirmPutaway(task, chosenDest)
    // Refuses if destination is empty or lacks free space, otherwise moves LP RECEPTION -> dest.
    function confirmPutaway(state, taskId, chosenDest) {
      const task = state.tasks.find(t => t.id === taskId);
      if (!task || task.done) return { state, error: "Tâche introuvable ou déjà terminée." };

      const dest = chosenDest || task.to;
      if (!dest || dest.trim() === "") {
        return { state, error: "Veuillez choisir un emplacement de destination pour ranger cet article." };
      }

      const loc = state.locations.find(l => l.code === dest);
      if (!loc || loc.isDock) {
        return { state, error: `Emplacement de rangement "${dest}" invalide.` };
      }

      // Check current physical free space in destination
      const physFree = getLocationPhysicalFreeSpace(state, dest);
      if (task.qty > physFree) {
        return { state, error: `Capacité dépassée pour ${dest} : espace libre restant ${physFree}, requis ${task.qty}.` };
      }

      const linked = findLinkedWork(state, task);
      if (linked) return completeLinkedTask(state, task, linked, dest);

      // Support older tasks created without a Work record.
      const recStock = state.stock.find(s => s.location === "RECEPTION" && s.sku === task.sku && (!task.licensePlate || s.licensePlate === task.licensePlate));
      if (!recStock || recStock.qty < task.qty) {
        return { state, error: `Stock insuffisant sur le quai RECEPTION pour ${task.sku}.` };
      }

      // Move stock maintaining LP, batch, and status
      const savedLp = recStock.licensePlate;
      const savedBatch = recStock.batch;
      const savedExp = recStock.expDate;
      const savedStatus = recStock.status;

      adjustStock(state, task.sku, "RECEPTION", -task.qty, { licensePlate: savedLp });
      adjustStock(state, task.sku, dest, task.qty, {
        licensePlate: savedLp,
        batch: savedBatch,
        expDate: savedExp,
        status: savedStatus
      });

      task.to = dest;
      task.done = true;

      // Sync D365 work if exists
      if (state.works) {
        for (const w of state.works) {
          if (w.ref === task.ref && w.orderType === "PO") {
            const putLine = w.lines.find(l => l.workType === "Put" && l.sku === task.sku && l.status !== "Closed");
            if (putLine) {
              const pickLine = w.lines.find(l => l.lineNum === putLine.lineNum - 1);
              if (pickLine) pickLine.status = "Closed";
              putLine.status = "Closed";
              putLine.to = dest;
              if (w.lines.every(l => l.status === "Closed")) w.status = "Closed";
            }
          }
        }
      }

      addLog(state, `Rangement terminé : ${task.qty}x ${task.sku} (LP: ${savedLp}) rangés dans ${dest} (Tâche: ${task.id}).`);
      return { state, error: null };
    }

    // 4. releaseOrder(so)
    // For each line, allocate from available non-dock stock (status === 'Disponible').
    // Sort: FEFO (First Expired, First Out) then least available quantity first.
    // Create pick tasks to EXPEDITION with hard reservation. If shortage, record shortage per sku.
    function releaseOrder(state, soId, processingWave = false) {
      const so = state.salesOrders.find(s => s.id === soId);
      if (!so) return { state, error: "Commande client introuvable." };
      if (so.status !== "open") return { state, error: "Cette commande a déjà été lancée." };

      const wh = so.warehouse || "WH-MAIN";
      const dock = state.locations.find(location => location.warehouse === wh && location.type === "EXPED");
      if (!dock) return { error: "Quai d’expédition introuvable." };
      if (state.entity==="FR02" && !processingWave) {
        const shipment=state.shipments.find(s=>s.orderId===so.id);
        if (!shipment || shipment.status!=="Open") return {error:"Shipment unavailable."};
        if (shipment.waveId) return processWave(state,shipment.waveId);
        const error=outboundShortage(state,[so]);
        if (error) return {error};
        const template=state.waveTemplates.find(w=>w.warehouse===wh);
        if (!template) return {error:"Missing wave template."};
        const wave=createNewWave(state,template.id,wh);
        addShipmentToWave(state,shipment.id,wave.id);
        return processWave(state,wave.id);
      }
      so.shortages = {};
      const pickDirective = findLocationDirective(state, "SO", "Pick", wh) || {
        sequence: 10,
        description: "Directive 10, ligne 1 : zone STORAGE, FEFO"
      };

      for (const line of so.lines) {
        let needed = line.qty;

        // Find candidate stock rows with available stock (status === 'Disponible')
        const candidates = [];
        for (const loc of state.locations) {
          if (loc.isDock || loc.warehouse !== wh) continue;
          
          const availableRows = state.stock.filter(s => 
            s.warehouse === wh && s.location === loc.code &&
            s.sku === line.sku && 
            s.status === "Disponible" && 
            (s.qty - (s.reservedQty || 0)) > 0
          );

          for (const row of availableRows) {
            candidates.push({
              code: loc.code,
              row: row,
              expDate: row.expDate || "9999-12-31",
              available: row.qty - (row.reservedQty || 0)
            });
          }
        }

        // Sort: FEFO (First Expired, First Out) first, then least available quantity first
        candidates.sort((a, b) => {
          if (a.expDate !== b.expDate) {
            return a.expDate.localeCompare(b.expDate);
          }
          return a.available - b.available;
        });

        for (const cand of candidates) {
          if (needed <= 0) break;
          const take = Math.min(needed, cand.available);
          cand.row.reservedQty = (cand.row.reservedQty || 0) + take;

          state.tasks.push({
            id: generateTaskId(),
            type: "pick",
            sku: line.sku,
            qty: take,
            licensePlate: cand.row.licensePlate,
            batch: cand.row.batch,
            serial: cand.row.serial || null,
            expDate: cand.row.expDate || null,
            from: cand.code,
            to: dock.code,
            ref: so.id,
            directive: pickDirective.description || "Directive 10, ligne 1 : zone STORAGE, FEFO",
            done: false
          });
          needed -= take;
        }

        if (needed > 0) {
          so.shortages[line.sku] = needed;
        }
      }

      // Create D365 Work for SO Picking
      const soPicks = state.tasks.filter(t => t.ref === so.id && t.type === "pick" && !t.done);
      if (soPicks.length > 0) {
        const linesData = soPicks.map(t => ({
          sku: t.sku,
          qty: t.qty,
          from: t.from,
          to: dock.code,
          licensePlate: t.licensePlate,
          taskId: t.id,
          batch: t.batch,
          serial: t.serial,
          directive: t.directive
        }));
        createWorkOrder(state, "SO", so.id, "WT-SO-PICK", linesData, wh);
      }

      so.status = "released";
      const shortageCount = Object.keys(so.shortages).length;
      if (shortageCount > 0) {
        addLog(state, `Préparation lancée pour SO ${so.id} AVEC RUPTURE sur ${Object.keys(so.shortages).join(', ')}.`);
      } else {
        addLog(state, `Préparation lancée pour commande ${so.id} (Tâches de prélèvement créées).`);
      }
      return { state, error: null };
    }

    // D365 Outbound Engine: Process Wave (Created -> Released -> Processing -> Executed)
    function processWave(state, waveId) {
      const wave = (state.waves || []).find(w => w.id === waveId);
      if (!wave) return { error: `Vague ${waveId} introuvable.` };
      if (wave.status === "Executed") return { error: `La vague ${waveId} est déjà exécutée.` };

      if (state.entity==="FR02") {
        const orders=wave.shipmentIds.map(id=>{
          const shipment=state.shipments.find(s=>s.id===id && s.waveId===wave.id && s.status==="Open");
          return state.salesOrders.find(o=>o.id===shipment?.orderId && o.status==="open" && o.warehouse===wave.warehouse);
        });
        if (!orders.length || orders.some(o=>!o) || !state.locations.some(l=>l.type==="EXPED" && l.warehouse===wave.warehouse))
          return {error:"Check shipment, sales order and shipping dock."};
        const error=outboundShortage(state,orders);
        if (error) return {error};
      }
      wave.status = "Processing";
      addLog(state, `Traitement de la vague ${wave.id} en cours (Release to warehouse & Création des travaux)...`);

      const executedWorks = [];
      for (const shpId of wave.shipmentIds) {
        const shp = (state.shipments || []).find(s => s.id === shpId);
        if (shp) {
          const so = state.salesOrders.find(s => s.id === shp.orderId);
          if (so && so.status === "open") {
            const relRes = releaseOrder(state, so.id, true);
            if (!relRes.error) {
              shp.status = "Released";
              const worksForSo = (state.works || []).filter(w => w.ref === so.id && w.orderType === "SO");
              worksForSo.forEach(w => {
                if (!wave.workIds.includes(w.id)) wave.workIds.push(w.id);
                executedWorks.push(w);
              });
            }
          }
        }
      }

      wave.status = "Executed";
      addLog(state, `Vague ${wave.id} exécutée avec succès (${executedWorks.length} travaux de prélèvement créés).`);
      return { success: true, wave };
    }

    // Add shipment to wave
    function addShipmentToWave(state, shipmentId, waveId) {
      const shp = (state.shipments || []).find(s => s.id === shipmentId);
      if (!shp) return { error: "Expédition introuvable." };
      const wave = (state.waves || []).find(w => w.id === waveId);
      if (!wave) return { error: "Vague introuvable." };
      if (wave.status === "Executed") return { error: "Impossible d'ajouter à une vague déjà exécutée." };
      if (shp.status !== "Open" || shp.warehouse !== wave.warehouse || (shp.waveId && shp.waveId !== wave.id)) {
        return { error: "Cette expédition n’est pas disponible pour cette vague." };
      }

      if (!wave.shipmentIds.includes(shipmentId)) {
        wave.shipmentIds.push(shipmentId);
        shp.waveId = wave.id;
      }
      return { success: true };
    }

    // Create a new Wave
    function createNewWave(state, templateId = "WVT-STANDARD", warehouse = "WH-MAIN") {
      if (!state.waves) state.waves = [];
      const newWave = {
        id: generateWaveId(),
        templateId: templateId,
        warehouse: warehouse,
        status: "Created",
        shipmentIds: [],
        workIds: [],
        createdAt: getNowTimeStr()
      };
      state.waves.unshift(newWave);
      addLog(state, `Nouvelle vague créée : ${newWave.id} (Modèle: ${templateId}).`);
      return newWave;
    }

    // 5. confirmPick(task)
    // Move stock from location to EXPEDITION. When all tasks of order done, status -> picked.
    function confirmPick(state, taskId) {
      const task = state.tasks.find(t => t.id === taskId);
      if (!task || task.done) return { state, error: "Tâche de prélèvement introuvable ou déjà terminée." };

      const linked = findLinkedWork(state, task);
      if (linked) return completeLinkedTask(state, task, linked, task.to);

      const fromStock = state.stock.find(s => s.location === task.from && s.sku === task.sku && (!task.licensePlate || s.licensePlate === task.licensePlate));
      if (!fromStock || fromStock.qty < task.qty) {
        return { state, error: `Stock physique insuffisant en ${task.from} pour ${task.sku}.` };
      }

      fromStock.reservedQty = Math.max(0, (fromStock.reservedQty || 0) - task.qty);
      adjustStock(state, task.sku, task.from, -task.qty, { licensePlate: task.licensePlate });
      adjustStock(state, task.sku, "EXPEDITION", task.qty, { 
        licensePlate: task.licensePlate, 
        batch: task.batch, 
        status: "Disponible" 
      });

      task.done = true;

      // Sync D365 work if exists
      if (state.works) {
        for (const w of state.works) {
          if (w.ref === task.ref && w.orderType === "SO") {
            const putLine = w.lines.find(l => l.workType === "Put" && l.sku === task.sku && l.status !== "Closed");
            if (putLine) {
              const pickLine = w.lines.find(l => l.lineNum === putLine.lineNum - 1);
              if (pickLine) pickLine.status = "Closed";
              putLine.status = "Closed";
              if (w.lines.every(l => l.status === "Closed")) w.status = "Closed";
            }
          }
        }
      }

      // Check if all pick tasks for this SO are completed
      const remainingPicks = state.tasks.filter(t => t.ref === task.ref && t.type === "pick" && !t.done);
      const so = state.salesOrders.find(s => s.id === task.ref);

      if (so && remainingPicks.length === 0) {
        so.status = "picked";
        addLog(state, `Prélèvement terminé pour la commande ${so.id} (Prête pour expédition).`);
      } else {
        addLog(state, `Prélèvement confirmé : ${task.qty}x ${task.sku} (LP: ${task.licensePlate || 'N/A'}) depuis ${task.from} vers EXPEDITION.`);
      }

      return { state, error: null };
    }

    // 6. ship(so)
    // Remove picked quantities from EXPEDITION dock, status -> shipped.
    function ship(state, soId) {
      const so = state.salesOrders.find(s => s.id === soId);
      if (!so) return { state, error: "Commande client introuvable." };
      if (so.status !== "picked") return { state, error: "La commande doit être entièrement prélevée avant expédition." };

      const pickedTasks = state.tasks.filter(task => task.ref === so.id && task.type === "pick" && task.done);
      const deduction = new Map();
      for (const task of pickedTasks) {
        let remaining = task.qty;
        const matching = state.stock.filter(row => row.warehouse === (so.warehouse || "WH-MAIN") &&
          row.location === task.to && row.sku === task.sku && row.licensePlate === task.licensePlate &&
          (row.outboundOrder === so.id || !row.outboundOrder));
        matching.sort((a, b) => Number(b.outboundOrder === so.id) - Number(a.outboundOrder === so.id));
        for (const row of matching) {
          const take = Math.min(remaining, row.qty - (deduction.get(row) || 0));
          deduction.set(row, (deduction.get(row) || 0) + take);
          remaining -= take;
        }
        if (remaining > 0) return { error: `Stock manquant sur le quai pour ${task.licensePlate} (${task.sku}).` };
      }
      for (const [row, quantity] of deduction) {
        row.qty -= quantity;
        row.reservedQty = Math.max(0, (row.reservedQty || 0) - quantity);
      }
      state.stock = state.stock.filter(row => row.qty > 0);

      so.status = "shipped";

      // Update D365 Shipment & Load status
      const shp = (state.shipments || []).find(s => s.orderId === so.id);
      if (shp) {
        shp.status = "Shipped";
        if (shp.loadId) {
          const load = (state.loads || []).find(l => l.id === shp.loadId);
          if (load) {
            const allShipments = state.shipments.filter(s => s.loadId === load.id);
            if (allShipments.every(s => s.status === "Shipped")) {
              load.status = "Shipped";
            }
          }
        }
      }

      addLog(state, `Commande ${so.id} expédiée avec succès vers le client ${so.customer}.`);
      return { state, error: null };
    }

    // Bonus: Inventory Adjustment (Cycle Counting)
    function adjustInventory(state, locationCode, sku, physicalCount) {
      const count = Number(physicalCount);
      if (!Number.isFinite(count) || count < 0 || !state.items.some(item => item.sku === sku)) {
        return { state, error: "Veuillez saisir un comptage valide (supérieur ou égal à 0)." };
      }

      const loc = state.locations.find(l => l.code === locationCode);
      if (!loc) return { state, error: "Emplacement introuvable." };

      const rows = state.stock.filter(row => row.warehouse === loc.warehouse && row.location === locationCode && row.sku === sku);
      const current = rows.reduce((sum, row) => sum + row.qty, 0);
      const reserved = rows.reduce((sum, row) => sum + (row.reservedQty || 0), 0);

      const diff = count - current;
      if (diff && state.entity==="FR02" && state.items.some(i=>i.sku===sku && i.tracking!=="none"))
        return {error:"Tracked items require a batch or serial number. Aggregate adjustment unavailable."};
      if (diff === 0) {
        return { state, error: "Aucun écart constaté (le stock correspond exactement au comptage)." };
      }
      if (count < reserved) return { error: `Le comptage ne peut pas retirer les ${reserved} unités déjà réservées.` };

      // Check capacity if adding stock
      if (diff > 0 && !loc.isDock) {
        const free = getLocationPhysicalFreeSpace(state, locationCode);
        if (diff > free) {
          return { state, error: `Ajustement impossible : dépasse la capacité de ${locationCode} de ${diff - free} unités.` };
        }
      }

      if (diff > 0) {
        adjustStock(state, sku, locationCode, diff);
      } else {
        let remaining = -diff;
        for (const row of rows) {
          const deduction = Math.min(remaining, row.qty - (row.reservedQty || 0));
          row.qty -= deduction;
          remaining -= deduction;
        }
        state.stock = state.stock.filter(row => row.qty > 0);
      }
      state.inventoryAdjusted = true;
      const sign = diff > 0 ? `+${diff}` : `${diff}`;
      addLog(state, `Ajustement d'inventaire sur ${locationCode} : ${sku} corrigé de ${current} à ${count} (Écart: ${sign}).`);

      return { state, error: null, diff };
    }


    /* ==========================================================================
       SECTION 3: TRAINING CONTENT (Dynamics 365 Supply Chain Management Curriculum)
       ========================================================================== */
    const D365_FULL_GLOSSARY = [
  {
    "fr": "Entité juridique",
    "en": "Legal entity (DataAreaId)",
    "def": "Société légale (ex: FR01) détentrice des comptes généraux, du bilan et du patrimoine légal. Toutes les données WMS y sont rattachées."
  },
  {
    "fr": "Site",
    "en": "Site (InventSite)",
    "def": "Implantation géographique ou campus regroupant un ou plusieurs entrepôts physiques ou logiques partageant une politique de réapprovisionnement."
  },
  {
    "fr": "Entrepôt WMS",
    "en": "Warehouse (InventLocation)",
    "def": "Bâtiment logistique activé pour les processus avancés WMS (Warehouse Management System), avec gestion par plaques et directives."
  },
  {
    "fr": "Emplacement",
    "en": "Location (WMSLocation)",
    "def": "Adresse physique tridimensionnelle standardisée (Allée-Rack-Niveau-Position) caractérisée par un profil et une capacité volumétrique/poids."
  },
  {
    "fr": "Plaque d'immatriculation",
    "en": "License Plate (LP)",
    "def": "Identifiant unique (code SSCC/palette/carton) permettant de tracer, réserver et déplacer un contenant complet sans rescanner chaque article."
  },
  {
    "fr": "Statut d'inventaire",
    "en": "Inventory status (InventStatus)",
    "def": "Dimension qualité gouvernant la réservabilité : 'Disponible' (allouable aux commandes), 'Bloqué' (contrôle qualité/litige), ou 'Quarantaine'."
  },
  {
    "fr": "Numéro de lot & DLUO",
    "en": "Batch number (InventBatchId)",
    "def": "Dimension de suivi sanitaire indispensable pour les denrées et produits périssables, régie par l'algorithme FEFO (First Expired, First Out)."
  },
  {
    "fr": "Stock disponible",
    "en": "On-hand inventory",
    "def": "Quantité physique réelle présente en stock, ventilée sur les 7 dimensions clés (Article × Site × Entrepôt × Emplacement × LP × Lot × Statut)."
  },
  {
    "fr": "Hiérarchie de réservation",
    "en": "Reservation hierarchy",
    "def": "Ordre dans lequel D365 réserve les dimensions : au niveau commande (Site/Entrepôt/Statut), puis au niveau WMS lors de la vague (Emplacement/LP)."
  },
  {
    "fr": "En-tête de travail",
    "en": "Work Header (WHSWorkTable)",
    "def": "Ordre de mission logistique identifiant l'unité de travail, la classe de travail, le statut global (Open, In progress, Closed) et l'opérateur affecté."
  },
  {
    "fr": "Lignes de travail",
    "en": "Work Lines (WHSWorkLine)",
    "def": "Paires ordonnées d'actions physiques indissociables : Prélèvement (Pick) suivi obligatoirement d'une Dépose (Put). Put bloqué tant que Pick non clos."
  },
  {
    "fr": "Modèle de travail",
    "en": "Work Template (WHSWorkTemplateTable)",
    "def": "Schéma directeur définissant la typologie et le découpage des étapes de travail selon le flux (PO-PUT, SO-PICK, REPLEN, COUNT)."
  },
  {
    "fr": "Directive d'emplacement",
    "en": "Location Directive (WHSLocDirTable)",
    "def": "Moteur algorithmique ultra-puissant qui résout où ranger ou où prélever le stock selon une séquence de priorité, des requêtes SQL et des contraintes."
  },
  {
    "fr": "Groupe de travail",
    "en": "Work Pool",
    "def": "Regroupement de travaux par métier, zone d'équipement (ex: caristes grandes hauteurs vs préparateurs piétons) pour l'attribution mobile."
  },
  {
    "fr": "Vague de préparation",
    "en": "Wave (WHSWaveTable)",
    "def": "Regroupement par lots d'expéditions lancé simultanément pour mutualiser les parcours, allouer le stock et générer les travaux d'expédition."
  },
  {
    "fr": "Expédition",
    "en": "Shipment (WHSShipmentTable)",
    "def": "Regroupement logistique de toutes les lignes de commandes destinées à un même client et une même adresse de livraison pour une date donnée."
  },
  {
    "fr": "Chargement",
    "en": "Load (WHSLoadTable)",
    "def": "Unité physique d'emport correspondant à la capacité d'un camion, d'un conteneur ou d'un transporteur (Carrier)."
  },
  {
    "fr": "Réapprovisionnement Min/Max",
    "en": "Min/Max Replenishment",
    "def": "Mécanisme préventif générant un ordre de travail dès que le stock en case de picking descend sous le seuil minimum, évitant les ruptures lors des vagues."
  },
  {
    "fr": "Inventaire tournant",
    "en": "Cycle Counting",
    "def": "Méthode de comptage permanent d'échantillons d'emplacements sans fermer l'entrepôt, avec enregistrement des écarts dans un journal d'ajustement."
  },
  {
    "fr": "Journal d'ajustement",
    "en": "Inventory adjustment journal",
    "def": "Pièce comptable et logistique consignant les écarts de stock (variance positive ou négative), le motif financier et la mise à jour On-hand."
  },
  {
    "fr": "Confirmation d'expédition",
    "en": "Ship Confirm",
    "def": "Validation finale du départ camion clôturant le chargement, déstockant définitivement les unités et générant le bon de livraison (Packing Slip)."
  },
  {
    "fr": "Application mobile WMS",
    "en": "Warehouse Management Mobile App",
    "def": "Interface terminal code-barres / RF guidant les opérateurs sur le terrain par détrompage et scan obligatoire d'emplacement et de plaque LP."
  },
  {
    "fr": "Profil d'emplacement",
    "en": "Location Profile",
    "def": "Règle de gestion d'une alvéole : autorise ou interdit le mélange de produits/lots, impose ou non la plaque LP, et définit la volumétrie maximale."
  },
  {
    "fr": "Zone & Groupe de zones",
    "en": "Zone & Zone Group",
    "def": "Découpage géographique et thermique (ex: ZG-INBOUND, ZG-STORAGE, ZG-OUTBOUND, FROID, SEC) ciblé par les directives d'emplacement."
  },
  {
    "fr": "Cross-docking",
    "en": "Cross-docking",
    "def": "Flux tendu transférant immédiatement un lot reçu au quai de réception directement vers le quai d'expédition sans passer par le stockage en réserve."
  },
  {
    "fr": "Consolidation de stock",
    "en": "Consolidation strategy",
    "def": "Stratégie de rangement cherchant en priorité des alvéoles contenant déjà le même article pour densifier l'espace et limiter l'éparpillement."
  }
];

    const TRAINING_LESSONS = [
  {
    "id": 1,
    "title": "1. La hiérarchie organisationnelle D365",
    "subtitle": "De l'entité juridique à la plaque d'immatriculation (License Plate)",
    "concept": {
      "intro": "Dans Microsoft Dynamics 365 Supply Chain Management (D365 SCM), l'organisation logistique d'une multinationale ou d'un grand distributeur repose sur une architecture stricte et pyramidale à 5 niveaux. Comprendre cette arborescence est le prérequis fondamental de tout consultant, architecte de solution ou responsable d'entrepôt.",
      "sections": [
        {
          "title": "L'architecture pyramidale des 5 niveaux D365",
          "content": "1. <strong>Entité juridique (Legal Entity / DataAreaId)</strong> : Représente la société légale enregistrée au registre du commerce (ex: 'FR01 - Maison Lumière France SAS'). Elle possède son propre plan comptable, déclare sa TVA et publie son bilan financier.<br><br>2. <strong>Site (InventSite)</strong> : Implantation géographique ou campus industriel (ex: 'Site Ivry-sur-Seine'). Un site fédère des centres logistiques et usines partageant une même région économique.<br><br>3. <strong>Entrepôt WMS (InventLocation)</strong> : Bâtiment physique clos où s'appliquent les règles de gestion d'entrepôt avancées (Warehouse Management System). Dans D365, un entrepôt est soit 'Standard' (gestion de stock basique sans caristes guidés), soit 'Avancé WMS' (avec gestion par plaques, vagues et terminaux radiofréquence RF).<br><br>4. <strong>Emplacement (WMSLocation)</strong> : Adresse tridimensionnelle exacte dans le bâtiment (ex: 'A-01-01' pour Allée A, Rack 01, Niveau 01). Chaque emplacement possède un profil d'alvéole et une capacité stricte.<br><br>5. <strong>Plaque d'immatriculation (License Plate - LP)</strong> : Identifiant unique (numéro de palette, roll ou bac) affecté au contenant. Dans D365, tout article stocké dans un entrepôt WMS repose sur une LP."
        },
        {
          "title": "Pourquoi l'architecture License Plate change tout en entreprise ?",
          "content": "Dans les ERP traditionnels sans WMS, déplacer 50 cartons de café nécessite de saisir 50 mouvements informatiques ou de recalculer des soldes par ligne. Dans Dynamics 365 WMS, la plaque LP agit comme un conteneur virtuel : lorsque le cariste scanne l'étiquette 'LP-1001', le système sait instantanément qu'elle contient 50 kg de Café Arabica, lot BATCH-2026-01, avec statut 'Disponible'. Déplacer la palette d'une allée à une autre s'effectue en scannant une seule fois la LP, sans aucun risque d'erreur de saisie de quantité."
        },
        {
          "title": "Mise en situation dans le simulateur Stockroom",
          "content": "Observez le bandeau supérieur de l'application : l'entité active est <strong>FR01</strong>, rattachée au site d'<strong>Ivry</strong>. Le sélecteur d'entrepôt vous permet de basculer entre l'entrepôt de distribution principal (<strong>WH-MAIN</strong>) et l'entrepôt de vente retail (<strong>WH-RETAIL</strong>). Chaque écran (Stock, Réception, Travaux, Expédition) s'adapte dynamiquement au périmètre de l'entrepôt sélectionné."
        }
      ]
    },
    "glossary": [
      {
        "term": "Legal Entity (Entité juridique)",
        "def": "Société légale déclarant le bilan comptable (ex: FR01 Maison Lumière SAS)."
      },
      {
        "term": "Site",
        "def": "Implantation géographique ou campus regroupant un ou plusieurs entrepôts."
      },
      {
        "term": "Warehouse (Entrepôt WMS)",
        "def": "Bâtiment logistique géré avec les fonctionnalités avancées WMS."
      },
      {
        "term": "Location (Emplacement)",
        "def": "Coordonnée tridimensionnelle standardisée (Allée-Rack-Niveau-Position)."
      },
      {
        "term": "License Plate (Plaque LP)",
        "def": "Identifiant unique de palette/carton permettant de tracer et déplacer des unités en bloc."
      }
    ],
    "missionText": "Consultez l'en-tête de l'application : observez l'entité FR01, le site Ivry, et basculez l'entrepôt actif vers WH-MAIN ou WH-RETAIL.",
    "targetTab": "stock",
    "checkCompleted": (state, training, ui) => ui.activeTab === "stock" || !!training.visitedStockTab || !!training.switchedWarehouse,
    "question": "Dans D365, quelle est la hiérarchie correcte du plus global au plus précis ?",
    "options": [
      "Emplacement → Entrepôt → Plaque LP → Site → Entité juridique",
      "Entité juridique → Site → Entrepôt → Emplacement → Plaque LP",
      "Site → Entité juridique → Emplacement → Plaque LP → Entrepôt"
    ],
    "correctIndex": 1,
    "explanation": "Dans D365 SCM, le flux organisationnel descend de l'Entité juridique vers le Site, puis l'Entrepôt, l'Emplacement et enfin la Plaque d'immatriculation (License Plate)."
  },
  {
    "id": 2,
    "title": "2. Paramétrage entrepôt & Statuts d'inventaire",
    "subtitle": "Les 7 dimensions de stock et le verrouillage qualité instantané",
    "concept": {
      "intro": "La précision chirurgicale de Dynamics 365 repose sur son moteur de stock disponible (On-hand Inventory). Contrairement aux logiciels de gestion commerciale simplifiés qui ne connaissent qu'un chiffre global de stock, D365 identifie chaque unité physique à travers une matrice stricte de dimensions et d'états qualité.",
      "sections": [
        {
          "title": "La matrice des 7 dimensions d'inventaire D365",
          "content": "Dans la table centrale des stocks (InventDim / On-hand), chaque ligne de stock physique est obligatoirement qualifiée par 7 coordonnées indissociables :<br><br>• <strong>Dimensions produit</strong> : Référence article (SKU) + Variantes (Couleur, Taille, Style).<br>• <strong>Dimensions de stockage</strong> : Site × Entrepôt × Emplacement × Plaque LP.<br>• <strong>Dimensions de suivi</strong> : Numéro de Lot (Batch) et/ou Numéro de Série individuel.<br>• <strong>Dimension de contrôle</strong> : Statut d'inventaire (Inventory Status : Disponible, Bloqué, Quarantaine)."
        },
        {
          "title": "Le rôle vital du Statut d'inventaire (Inventory Status)",
          "content": "Le statut d'inventaire est la clé de voûte de l'assurance qualité en entrepôt. Lorsqu'une palette subit une avarie, une suspicion de contamination ou un contrôle douanier, le gestionnaire fait passer son statut de 'Disponible' à <strong>'Bloqué'</strong> ou <strong>'Quarantaine'</strong>.<br><br><strong>Conséquence immédiate dans le moteur ERP</strong> : Le stock reste physiquement comptabilisé dans les actifs de l'entreprise (valeur financière préservée au bilan), mais le moteur de réservation de D365 lui applique un veto mathématique absolu. Aucune commande client, aucune vague d'expédition et aucun préparateur ne pourra jamais allouer ou prélever cette palette tant que le contrôle qualité n'aura pas levé le blocage."
        },
        {
          "title": "Typologie et profils d'emplacements (Location Profiles)",
          "content": "Tous les emplacements ne se valent pas dans un entrepôt. Un quai de déchargement (<strong>PROF-RECEP</strong>) est une zone de transit rapide interdisant le stockage longue durée. Une alvéole en rack de réserve (<strong>PROF-BULK</strong>) autorise les palettes lourdes et impose le suivi par plaque LP. Une case de préparation (<strong>PROF-PICK</strong>) permet la prise unitaire au carton. Dans la vue 'Configuration WMS', ces règles régissent le comportement de tout le système."
        }
      ]
    },
    "glossary": [
      {
        "term": "Location Profile",
        "def": "Définit les règles d'alvéole : mélange de produits, obligation de LP, méthode de capacité."
      },
      {
        "term": "Zone & Zone Group",
        "def": "Regroupement d'emplacements utilisé par les algorithmes de directives (ex: ZG-STORAGE)."
      },
      {
        "term": "Inventory Status",
        "def": "Statut qualité : Disponible, Bloqué, Quarantaine. Le stock bloqué est exclu des allocations."
      },
      {
        "term": "Stock disponible (On-hand)",
        "def": "Quantité physique réelle diminuée des réservations fermes sur les commandes."
      }
    ],
    "missionText": "Dans l'onglet « Stock », trouvez une palette au statut Disponible et cliquez sur « Bloquer » pour observer le recalcul immédiat du stock réservable.",
    "targetTab": "stock",
    "checkCompleted": (state) => {
      return state.stock.some(s => s.status === "Bloqué" || s.status === "Quarantaine");
    },
    "question": "Que se passe-t-il lorsqu'un lot passe au statut d'inventaire 'Bloqué' dans D365 ?",
    "options": [
      "Il est immédiatement détruit physiquement",
      "Il reste physiquement en stock mais est exclu de toute réservation et picking",
      "Il est expédié automatiquement au fournisseur"
    ],
    "correctIndex": 1,
    "explanation": "Le statut Bloqué préserve la quantité physique mais interdit au moteur de réservation et d'allocation WMS de proposer ces unités aux préparateurs."
  },
  {
    "id": 3,
    "title": "3. Réception fournisseur & Plaques LP",
    "subtitle": "Enregistrement quai, génération de plaque et traçabilité FEFO",
    "concept": {
      "intro": "Le flux entrant (Inbound) initie le cycle de vie des marchandises dans l'entrepôt. Dans D365, une réception ne consiste pas simplement à incrémenter un compteur de stock : elle matérialise l'arrivée d'une commande d'achat (Purchase Order - PO) par la création de contenants traçables et sécurisés dès le déchargement du camion.",
      "sections": [
        {
          "title": "Le processus de réception physique et logique",
          "content": "Lorsqu'un transporteur livre une commande fournisseur (ex: PO-1001), les colis sont déchargés sur l'emplacement de quai d'entrée (<strong>RECEPTION</strong>, zone ZG-INBOUND). L'opérateur utilise le terminal mobile pour pointer les quantités livrées par rapport au bon de commande fournisseur.<br><br>Dès la validation de chaque ligne :<br>1. <strong>Immatriculation automatique</strong> : D365 génère un numéro de plaque d'immatriculation unique (License Plate, ex: 'LP-1004'). Cette plaque est imprimée sous forme de code-barres GS1-128 ou 2D et collée sur la palette.<br>2. <strong>Capture du Lot (Batch) et de la DLUO</strong> : Pour les produits alimentaires ou cosmétiques (ex: Café Arabica), le numéro de lot fournisseur et la date de péremption sont obligatoirement saisis pour alimenter le moteur FEFO (First Expired, First Out).<br>3. <strong>Statut initial</strong> : Le stock est créé au quai RECEPTION avec un statut 'Disponible' (ou 'Quarantaine' si un contrôle d'échantillonnage est imposé)."
        },
        {
          "title": "Création instantanée des travaux de rangement (Putaway Work)",
          "content": "La marchandise ne doit jamais encombrer le quai de réception. Dès que la ligne de PO est réceptionnée, le moteur WMS déclenche automatiquement le Modèle de travail <strong>WT-PO-PUT</strong>. Ce modèle crée un travail composé d'une paire indissociable :<br>• <strong>Pick</strong> : Prendre la palette LP-1004 au quai RECEPTION.<br>• <strong>Put</strong> : Déposer la palette dans une alvéole définitive de réserve (ex: A-01-01), déterminée par le moteur des directives d'emplacement."
        }
      ]
    },
    "glossary": [
      {
        "term": "Purchase Order (PO)",
        "def": "Commande d'achat fournisseur à réceptionner au quai RECEPTION."
      },
      {
        "term": "Génération de LP",
        "def": "Création automatique d'un numéro d'immatriculation palette dès le déchargement."
      },
      {
        "term": "Lot & FEFO",
        "def": "Traçabilité des denrées périssables garantissant la sortie des lots les plus anciens d'abord."
      }
    ],
    "missionText": "Allez dans l'onglet « Réception » et réceptionnez la livraison de café sur la commande PO-1001.",
    "targetTab": "reception",
    "checkCompleted": (state) => {
      const po = state.purchaseOrders.find(p => p.id === "PO-1001");
      const line = po && po.lines.find(l => l.sku === "CAF-1KG");
      return line && line.received > 0;
    },
    "question": "Quel est le rôle fondamental d'une License Plate (LP) générée en réception ?",
    "options": [
      "Calculer les frais de douane",
      "Identifier de manière unique le contenant/palette et déplacer tout son contenu en une seule opération",
      "Fixer le prix de vente unitaire du produit"
    ],
    "correctIndex": 1,
    "explanation": "La plaque LP identifie le contenant et relie sa référence aux articles et lots enregistrés. Le scan identifie la plaque. La validation du travail enregistre le déplacement des quantités concernées."
  },
  {
    "id": 4,
    "title": "4. Le concept central de Travail (Work)",
    "subtitle": "En-têtes de mission, paires Pick/Put et intégrité séquentielle",
    "concept": {
      "intro": "Dans l'écosystème Dynamics 365 Supply Chain Management, aucun cariste, aucun préparateur et aucun robot de manutention n'est autorisé à déplacer un article sans un ordre informatique officiel appelé <strong>Travail (Work)</strong>. Le concept de Work est le cœur battant de toute l'exécution en entrepôt.",
      "sections": [
        {
          "title": "Anatomie d'un ordre de travail D365",
          "content": "Un travail est matérialisé par deux niveaux de données :<br><br>• <strong>En-tête de travail (Work Header - table WHSWorkTable)</strong> : Identifie le travail par un numéro unique (ex: WRK-1001), sa typologie (Rangement achat, Prélèvement vente, Réapprovisionnement, Inventaire), son entrepôt, l'utilisateur assigné et son statut de cycle de vie (<strong>Open</strong> → <strong>In progress</strong> → <strong>Closed</strong> ou <strong>Cancelled</strong>).<br><br>• <strong>Lignes de travail (Work Lines - table WHSWorkLine)</strong> : Décomposent la mission en étapes élémentaires ordonnées par un numéro de ligne (LineNum)."
        },
        {
          "title": "La règle d'or D365 : L'appariement strict Pick / Put",
          "content": "Dans D365, les lignes de travail fonctionnent obligatoirement par paires ordonnées indissociables :<br><br>1. <strong>Ligne 1 : Prendre (Pick)</strong> → Se rendre à l'emplacement source, scanner la plaque LP et charger la marchandise sur l'engin de manutention (chariot, transpalette).<br>2. <strong>Ligne 2 : Déposer (Put)</strong> → Acheminer la marchandise à l'emplacement cible (alvéole de stockage, zone de tri ou quai de départ) et confirmer la dépose.<br><br><strong>Le verrou d'intégrité séquentielle</strong> : Il est physiquement et logiquement impossible de déposer une marchandise avant de l'avoir prélevée ! D365 verrouille rigoureusement l'exécution de la ligne Put : tant que la ligne Pick correspondante n'a pas été clôturée (Closed), le bouton ou le menu mobile de la dépose reste désactivé."
        },
        {
          "title": "Suivi en direct dans l'onglet 'Travaux (Work)'",
          "content": "Sur notre écran 'Travaux', vous pouvez inspecter l'ensemble des ordres actifs de l'entrepôt. Observez comment l'en-tête passe automatiquement à 'In progress' dès la validation du Pick, puis à 'Closed' dès la finalisation du Put, transférant définitivement le stock vers sa case de destination."
        }
      ]
    },
    "glossary": [
      {
        "term": "Work Header",
        "def": "En-tête de travail identifiant l'ordre, l'entrepôt, l'opérateur et le statut global."
      },
      {
        "term": "Work Line (Pick)",
        "def": "Première étape obligatoire : prélever l'article à l'emplacement d'origine."
      },
      {
        "term": "Work Line (Put)",
        "def": "Seconde étape : déposer la marchandise à l'emplacement de transit ou cible."
      },
      {
        "term": "Work Template",
        "def": "Modèle définissant les étapes requises selon le type de flux (ex: WT-PO-PUT)."
      }
    ],
    "missionText": "Ouvrez l'onglet « Travaux (Work) », observez les travaux ouverts et validez une étape Prendre (Pick) puis Déposer (Put).",
    "targetTab": "travaux",
    "checkCompleted": (state) => {
      return (state.works || []).some(w => w.lines.some(line => line.workType === "Put" && line.status === "Closed"));
    },
    "question": "Quelle règle fondamentale régit les paires de lignes de travail dans D365 WMS ?",
    "options": [
      "On peut déposer (Put) avant de prélever (Pick)",
      "La ligne Put ne peut être exécutée que lorsque la ligne Pick correspondante est clôturée (Closed)",
      "Les lignes Pick et Put s'exécutent obligatoirement le jour suivant"
    ],
    "correctIndex": 1,
    "explanation": "Un opérateur ne peut physiquement déposer un article qu'après l'avoir prélevé dans l'emplacement source : D365 verrouille la ligne Put tant que le Pick n'est pas Closed."
  },
  {
    "id": 5,
    "title": "5. Directives d'emplacement (Location Directives)",
    "subtitle": "Le cerveau algorithmique de guidage spatial et de consolidation",
    "concept": {
      "intro": "Comment le système choisit-il l'emplacement exact où un cariste doit ranger une palette fraîchement déchargée ou prélever 3 cartons pour un client ? Ce ne sont jamais des choix arbitraires ni codés en dur dans le logiciel. Ce choix est piloté par le moteur des <strong>Directives d'emplacement (Location Directives)</strong>, véritable intelligence décisionnelle de D365.",
      "sections": [
        {
          "title": "Fonctionnement du moteur d'évaluation séquentielle",
          "content": "Dans les tables de paramétrage WMS, les directives d'emplacement sont classées par <strong>Numéro de séquence croissant (10, 20, 30...)</strong> et par type d'opération (Put pour ranger, Pick pour prélever).<br><br>Lorsque le système doit trouver un emplacement pour une ligne de travail :<br>1. Il évalue la première directive (la séquence la plus petite, ex: Séquence 10).<br>2. Il applique la requête de filtre : le produit est-il éligible ? La zone cible a-t-elle de la place disponible ? Le profil d'alvéole correspond-il ?<br>3. Si un emplacement valide est trouvé, l'algorithme s'arrête immédiatement et affecte cet emplacement à la ligne de travail.<br>4. Si l'emplacement est plein ou incompatible, l'algorithme 'déborde' et évalue la directive suivante (ex: Séquence 20)."
        },
        {
          "title": "Stratégies avancées : Consolidation et déport en réserve",
          "content": "Dans un entrepôt moderne, éparpiller les palettes du même café dans 10 allées différentes est catastrophique pour la productivité. La stratégie de <strong>Consolidation</strong> demande à la directive 10 de rechercher d'abord une alvéole contenant déjà la même référence article. Ce n'est que si aucune alvéole existante ne peut accueillir la palette que la directive 20 oriente le cariste vers une alvéole vide de la zone de masse (<strong>ZONE-BULK</strong>)."
        },
        {
          "title": "Traçabilité et explications de directive",
          "content": "Dans Stockroom, chaque ligne de travail générée affiche le badge de la directive qui l'a guidée (ex: '🎯 Directive 10, ligne 1 : Rangement Réserve BULK'). Dans l'écran 'Configuration WMS', vous pouvez intervertir les priorités (Monter/Descendre) et constater immédiatement l'impact sur l'affectation spatiale !"
        }
      ]
    },
    "glossary": [
      {
        "term": "Location Directive",
        "def": "Règle de sélection d'emplacement paramétrable selon des critères d'ordre et de priorité."
      },
      {
        "term": "Séquence",
        "def": "Ordre de priorité d'évaluation des directives (10 est évalué avant 20)."
      },
      {
        "term": "Consolidation SKU",
        "def": "Stratégie cherchant en priorité une case contenant déjà le même produit."
      },
      {
        "term": "Explication de directive",
        "def": "Traçabilité affichant explicitement quelle règle a guidé l'algorithme."
      }
    ],
    "missionText": "Rendez-vous dans « Configuration WMS », examinez les Directives d'emplacement et modifiez la priorité avec les boutons Haut/Bas.",
    "targetTab": "config",
    "checkCompleted": (state) => {
      return !!state.directivePriorityChanged;
    },
    "question": "Si les deux directives sont applicables et qu’une cellule BULK est compatible et disponible, quelle zone est évaluée en premier entre BULK (10) et PICK (20) ?",
    "options": [
      "La zone PICK car 20 est supérieur à 10",
      "La zone BULK car la directive de plus petite séquence (10) est évaluée en priorité",
      "Il choisit au hasard entre les deux"
    ],
    "correctIndex": 1,
    "explanation": "Dans D365, les directives sont scannées par ordre croissant de séquence : la directive 10 est testée avant la directive 20."
  },
  {
    "id": 6,
    "title": "6. Vagues et flux de sortie (Waves & Outbound)",
    "subtitle": "Commandes clients, chargements, expéditions et traitement de vague",
    "concept": {
      "intro": "Le flux de sortie (Outbound) est le processus le plus critique en termes de productivité horaire et de respect des délais transporteurs. Dynamics 365 structure les sorties selon une chaîne logistique intégrée en 4 maillons : Commande client (Sales Order) → Expédition (Shipment) → Chargement (Load) → Vague (Wave).",
      "sections": [
        {
          "title": "Les 4 maillons de la chaîne d'expédition D365",
          "content": "1. <strong>Commande de vente (Sales Order - SO)</strong> : Document commercial initié par l'administration des ventes (ex: SO-2001 commandé par Monoprix Opéra).<br><br>2. <strong>Expédition (Shipment)</strong> : Regroupement opérationnel de toutes les lignes de commandes destinées au même client et livrables à la même date.<br><br>3. <strong>Chargement (Load)</strong> : Contenu physique alloué à un moyen de transport spécifique ou camion d'un transporteur (Carrier).<br><br>4. <strong>Vague de préparation (Wave)</strong> : Regroupement par lots de plusieurs expéditions. Préparer les commandes client par client obligerait les préparateurs à parcourir 15 kilomètres par jour. La vague mutualise les prélèvements pour optimiser le chemin de tournée."
        },
        {
          "title": "Le déclencheur d'exécution : Le traitement de vague (Wave Processing)",
          "content": "Le <strong>traitement de la vague</strong> exécute les actions prévues par son modèle. Dans Stockroom, il alloue le stock disponible, signale les quantités manquantes et crée les travaux <strong>WT-SO-PICK</strong> pour les quantités allouées. Pour le café suivi par lot, le tri FEFO donne la priorité aux dates d’expiration les plus proches parmi les quantités éligibles."
        },
        {
          "title": "Le dénouement : Confirmation d'expédition (Ship Confirm)",
          "content": "Une fois les travaux terminés et les articles déposés au quai <strong>EXPEDITION</strong>, la commande est prête au départ. La <strong>confirmation d’expédition (Ship Confirm)</strong> enregistre le départ. Dans D365, la validation du bon de livraison peut être lancée dans un traitement distinct en arrière-plan."
        }
      ]
    },
    "glossary": [
      {
        "term": "Load (Chargement)",
        "def": "Contenu physique affecté à un transporteur et à son véhicule."
      },
      {
        "term": "Shipment (Expédition)",
        "def": "Ensemble des lignes d'une commande préparées pour un même destinataire."
      },
      {
        "term": "Wave (Vague)",
        "def": "Lot de commandes libérées ensemble pour exécuter un prélèvement groupé."
      },
      {
        "term": "Ship Confirm",
        "def": "Validation finale du départ camion déstockant définitivement la marchandise."
      }
    ],
    "missionText": "Allez sur « Expédition », ouvrez le sous-onglet « Vagues d'expédition » et cliquez sur « Lancer la vague » pour générer les travaux.",
    "targetTab": "expedition",
    "checkCompleted": (state) => {
      return (state.waves || []).some(w => w.status === "Executed");
    },
    "question": "Quel événement déclenche la création des travaux de prélèvement (Pick Work) dans le flux de sortie D365 ?",
    "options": [
      "La saisie du devis client",
      "Le traitement et l'exécution de la vague (Wave processing)",
      "Le retour du camion à vide"
    ],
    "correctIndex": 1,
    "explanation": "C'est l'exécution de la vague (Wave Release / Process) qui exécute l'allocation et crée concrètement les ordres de travail de prélèvement."
  },
  {
    "id": 7,
    "title": "7. Réapprovisionnement Min/Max (Replenishment)",
    "subtitle": "Seuils d'alerte, boucle d'alimentation et prévention des ruptures de picking",
    "concept": {
      "intro": "Dans un grand entrepôt de distribution, les allées de prélèvement au sol ou à hauteur d'homme (<strong>Zone PICK</strong>) permettent aux préparateurs d'attraper des cartons rapidement sans nacelle ni chariot élévateur. Mais ces cases de picking ont un volume restreint et se vident à toute vitesse lors des fortes cadences de commandes.",
      "sections": [
        {
          "title": "Une rupture au picking pendant la préparation",
          "content": "Si un préparateur arrive devant une alvéole de picking vide pour préparer une commande prioritaire, toute la chaîne logistique s'arrête. Pour éviter ce goulot d'étranglement, Dynamics 365 intègre un moteur autonome de <strong>Réapprovisionnement (Replenishment)</strong> qui surveille en temps réel le niveau de chaque case de picking."
        },
        {
          "title": "La mécanique des seuils Min / Max",
          "content": "Pour chaque couple Article / Emplacement de picking, le logisticien configure deux seuils :<br><br>• <strong>Seuil Minimum (Min)</strong> : Niveau de sécurité déclencheur (ex: 20 unités). Dès que le stock disponible dans la case tombe à ou sous ce chiffre, une alerte est levée.<br>• <strong>Seuil Maximum (Max)</strong> : Capacité nominale de l'alvéole (ex: 100 unités). La quantité à réapprovisionner correspond exactement à : Quantité requise = Seuil Max - Stock actuel.<br><br><strong>Création du travail de réappro (WT-REPLEN)</strong> : Le système génère automatiquement un travail de type Replenishment :<br>1. <strong>Pick</strong> : Le cariste grande hauteur va chercher une palette complète en zone de réserve (<strong>Zone BULK</strong>).<br>2. <strong>Put</strong> : Il descend la marchandise et la dépose dans la case de prélèvement (<strong>Zone PICK</strong>) avant même que la vague de commande suivante ne soit lancée !"
        },
        {
          "title": "Replenishment à la vague vs Replenishment Min/Max",
          "content": "D365 supporte deux modes : le réapprovisionnement <strong>Min/Max</strong> (préventif, tournant en continu) et le réapprovisionnement <strong>à la vague (Wave Replenishment)</strong> qui calcule les besoins stricts dictés par les commandes d'une vague avant de lancer le prélèvement."
        }
      ]
    },
    "glossary": [
      {
        "term": "Replenishment (Réappro)",
        "def": "Mouvement interne de stock de la réserve vers l'emplacement de prélèvement."
      },
      {
        "term": "Seuil Min/Max",
        "def": "Paramètre déclenchant un réapprovisionnement dès que le stock atteint le seuil bas."
      },
      {
        "term": "Zone BULK vs PICK",
        "def": "La réserve accueille les palettes complètes ; le picking permet la prise unitaire."
      }
    ],
    "missionText": "Dans l’entrepôt 3D, générez un réapprovisionnement sous le seuil Min et exécutez le Pick puis le Put vers la zone de picking.",
    "targetTab": "warehouse-3d",
    "checkCompleted": (state) => {
      return (state.works || []).some(work => work.orderType === "REPLEN" && work.status === "Closed");
    },
    "question": "Quel est l'objectif du réapprovisionnement d'emplacement (Replenishment) dans D365 ?",
    "options": [
      "Vider complètement l'entrepôt pour le nettoyage",
      "Garantir que les zones de prélèvement (PICK) ne tombent jamais à court d'articles pendant la préparation",
      "Augmenter artificiellement le nombre de palettes"
    ],
    "correctIndex": 1,
    "explanation": "Le réapprovisionnement transfère à temps le stock de réserve vers les cases de picking afin que les préparateurs ne soient jamais bloqués."
  },
  {
    "id": 8,
    "title": "8. Inventaire tournant & Journal des écarts",
    "subtitle": "Cycle counting, détection des variances et régularisation comptable",
    "concept": {
      "intro": "Historiquement, les entrepôts devaient fermer leurs portes plusieurs jours par an pour compter manuellement l'intégralité des stocks lors d'un inventaire général fastidieux. Dynamics 365 remplace cette méthode obsolète par le principe moderne de l'<strong>Inventaire tournant (Cycle Counting)</strong>.",
      "sections": [
        {
          "title": "Le principe du comptage tournant permanent",
          "content": "Au lieu d'un inventaire annuel bloquant, le système génère en continu des travaux de comptage (<strong>Count Work</strong>) sur un échantillon ciblé d'emplacements (selon la classification ABC, la fréquence de rotation ou un seuil d'anomalie détecté par les préparateurs).<br><br>L'opérateur reçoit sur son terminal mobile l'ordre de compter physiquement les unités présentes sur l'emplacement sans connaître à l'avance le stock théorique (comptage à l'aveugle pour éviter les biais de confirmation)."
        },
        {
          "title": "La variance et le Journal d'ajustement d'inventaire",
          "content": "Lorsque l'opérateur saisit la quantité réelle constatée sur le terrain :<br><br>• <strong>Si Quantité réelle == Quantité système</strong> : L'emplacement est certifié et validé sans impact comptable.<br>• <strong>Si un écart apparaît (Variance +/-)</strong> : Le système ne modifie pas le stock à la légère ! Il génère une proposition dans un <strong>Journal d'ajustement d'inventaire (Inventory Adjustment Journal)</strong>.<br><br>Ce journal consigne précisément :<br>1. L'écart arithmétique (ex: -5 unités manquantes ou +2 unités découvertes).<br>2. Le code motif financier (ex: casse, vol suspecté, erreur de réception antécédente).<br>3. L'impact financier débit/crédit sur le compte d'écart d'inventaire de l'entité juridique."
        },
        {
          "title": "Pratique dans Stockroom",
          "content": "Sur l'écran 'Inventaire tournant', sélectionnez un emplacement, saisissez une quantité physique différente de la quantité système et validez. Observez la journalisation de l'écart et la mise à jour immédiate du stock On-hand !"
        }
      ]
    },
    "glossary": [
      {
        "term": "Cycle Counting",
        "def": "Comptage régulier d'un échantillon d'emplacements sans fermer l'entrepôt."
      },
      {
        "term": "Inventory Adjustment Journal",
        "def": "Journal traçant les pertes ou découvertes avec explication financière."
      },
      {
        "term": "Variance (Écart)",
        "def": "Différence arithmétique entre quantité théorique système et quantité comptée."
      }
    ],
    "missionText": "Allez dans « Inventaire », sélectionnez un emplacement et validez un ajustement avec écart pour mettre à jour le stock.",
    "targetTab": "inventaire",
    "checkCompleted": (state) => {
      return !!state.inventoryAdjusted || state.movementLogs.some(l => l.text.includes("Ajustement d'inventaire"));
    },
    "question": "Que consigne le journal d'ajustement lors de la validation d'un inventaire tournant avec écart ?",
    "options": [
      "Le mot de passe de l'administrateur",
      "L'écart (variance positive ou négative), l'horodatage et la mise à jour du stock physique",
      "Une facture envoyée au client final"
    ],
    "correctIndex": 1,
    "explanation": "Le journal d'ajustement assure une traçabilité comptable et logistique stricte des pertes ou gains constatés sur le terrain."
  },
  {
    "id": 9,
    "title": "9. Exécution mobile & Clôture de l'expédition",
    "subtitle": "L'application mobile RF, le détrompage par scan et le packing slip final",
    "concept": {
      "intro": "Dans un entrepôt géré sous Microsoft Dynamics 365, les caristes et opérateurs de quai ne s'assoient jamais devant un ordinateur de bureau. Toutes les opérations physiques sont pilotées via l'<strong>Application mobile Warehouse Management</strong> sur des terminaux durcis (scanners RF Android/Zebra).",
      "sections": [
        {
          "title": "Le contrôle de l’emplacement et de la plaque LP",
          "content": "Les confirmations demandées par le terminal mobile D365 dépendent du flux configuré. Stockroom simule deux contrôles à chaque étape : le code d’emplacement doit correspondre à la source du Pick ou à la destination du Put, et la plaque LP doit correspondre à celle du travail. Une valeur incorrecte laisse la ligne ouverte pour permettre une nouvelle saisie."
        },
        {
          "title": "La clôture de l'expédition (Ship Confirm) et le Bon de livraison",
          "content": "Dans Stockroom, après le dernier Put sur le quai <strong>EXPEDITION</strong>, la commande est prête à être confirmée. <strong>Confirmer expédition (Ship Confirm)</strong> fait passer la commande au statut expédié et retire ses quantités du quai. Dans D365, le chargement passe à l’état <strong>Shipped</strong>. La validation du <strong>bon de livraison (Packing Slip)</strong> s’effectue dans un traitement séparé qui peut être automatisé."
        }
      ]
    },
    "glossary": [
      {
        "term": "Warehouse Mobile App",
        "def": "Interface terminal code-barres / RF guidant l'opérateur pas à pas."
      },
      {
        "term": "Scan-style validation",
        "def": "Contrôle détrompeur par scan de l'emplacement et de la plaque LP."
      },
      {
        "term": "Packing Slip (Bon de livraison)",
        "def": "Document final confirmant la sortie légale et physique du stock."
      }
    ],
    "missionText": "Dans l’entrepôt 3D, scannez les codes de l’emplacement et de la plaque LP pour un Pick et son Put, puis confirmez l’expédition de la commande.",
    "targetTab": "warehouse-3d",
    "checkCompleted": (state) => {
      return state.salesOrders.some(order => order.status === "shipped" && state.works.some(work =>
        work.orderType === "SO" && work.ref === order.id && work.lines.some(put => put.workType === "Put" && put.scanned &&
          work.lines.some(pick => pick.lineNum === put.lineNum - 1 && pick.scanned))));
    },
    "question": "Après la préparation, quelle action enregistre le départ du chargement et le fait passer au statut Shipped ?",
    "options": [
      "La création de la commande client",
      "La confirmation d'expédition (Ship Confirm)",
      "Le rangement de la marchandise en réserve"
    ],
    "correctIndex": 1,
    "explanation": "La confirmation d’expédition enregistre le départ. Stockroom retire les quantités du quai. Dans D365, le bon de livraison se valide séparément, éventuellement en arrière-plan."
  }
];

    function createFreshTrainingState() {
      return {
        activeLessonId: 1,
        completedMissions: {},
        answeredQuestions: {}, // lessonId -> { answered: true, selectedIndex: number, isCorrect: boolean }
        teacherPages: {},
        visitedStockTab: false
      };
    }


    /* ==========================================================================
       SECTION 4: RENDERING (Template strings, focus/scroll preservation)
       ========================================================================== */
        /* Vector Icons Definition */
    const SVG_ICONS = {
      'refresh': '<svg class="ui-icon" viewBox="0 0 24 24"><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>',
      'award': '<svg class="ui-icon" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
      'target': '<svg class="ui-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
      'check': '<svg class="ui-icon" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>',
      'check-circle': '<svg class="ui-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
      'clock': '<svg class="ui-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
      'help': '<svg class="ui-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      'map': '<svg class="ui-icon" viewBox="0 0 24 24"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
      'history': '<svg class="ui-icon" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><polyline points="12 7 12 12 15 15"/></svg>',
      'reception': '<svg class="ui-icon" viewBox="0 0 24 24"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>',
      'expedition': '<svg class="ui-icon" viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
      'box': '<svg class="ui-icon" viewBox="0 0 24 24"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
      'clipboard': '<svg class="ui-icon" viewBox="0 0 24 24"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M15 2H9a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1z"/><path d="m9 14 2 2 4-4"/></svg>',
      'alert': '<svg class="ui-icon" viewBox="0 0 24 24"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      'alert-circle': '<svg class="ui-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
      'text-size': '<svg class="ui-icon" viewBox="0 0 24 24"><path d="m3 16 4-10 4 10"/><path d="M5 12h4"/><path d="m15 16 3-7 3 7"/><path d="M16.5 13.5h3"/></svg>'
    };

    function getIcon(name) {
      return SVG_ICONS[name] || '';
    }

    // Helper badge formatter
    function getStatusBadge(status) {
      switch (status) {
        case "open": return '<span class="badge badge-neutral">Ouvert</span>';
        case "released": return '<span class="badge badge-warning">Lancé (En prép.)</span>';
        case "picked": return '<span class="badge badge-primary">Prélevé</span>';
        case "shipped": return '<span class="badge badge-success">Expédié</span>';
        default: return `<span class="badge badge-neutral">${status}</span>`;
      }
    }

    function renderAlertBanner(uiState) {
      if (!uiState.banner) return "";
      const b = uiState.banner;
      return `
        <div class="alert-banner ${b.type || 'info'}" role="alert">
          <div>${b.message}</div>
          <button class="alert-close-btn" data-action="dismiss-banner" aria-label="Fermer le message">&times;</button>
        </div>
      `;
    }

// 1. Formation View
    function renderTrainingView(state, trainingState, uiState) {
      const activeTheoryTab = uiState.trainingTheoryTab || "lessons"; // 'lessons', 'architecture', 'flows', 'glossary'
      const totalLessons = TRAINING_LESSONS.length;
      let completedCount = 0;
      TRAINING_LESSONS.forEach(l => {
        const missionDone = !!trainingState.completedMissions[l.id];
        const quizDone = trainingState.answeredQuestions[l.id] && trainingState.answeredQuestions[l.id].isCorrect;
        if (missionDone && quizDone) completedCount++;
      });

      const percent = Math.round((completedCount / totalLessons) * 100);
      const isAllFinished = completedCount === totalLessons;

      return `
        <div class="course-header">
          <div class="course-headline" style="align-items: center; justify-content: space-between; gap: 12px;">
            <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 8px;">
              <h1 style="font-size: 16px; font-weight: 800; margin: 0; letter-spacing: -0.2px;">Formation Dynamics 365 WMS</h1>
              <span class="badge badge-primary" style="font-size: 11px; font-weight: 800;">${completedCount} / ${totalLessons} validées (${percent}%)</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <div class="progress-bar-bg" style="width: 140px; height: 8px; border-radius: 4px; margin: 0;">
                <div class="progress-bar-fill" style="width: ${percent}%; border-radius: 4px;"></div>
              </div>
              <button class="btn btn-secondary btn-sm" style="padding: 4px 8px; font-size: 11.5px;" data-action="reset-training" title="Recommencer la formation">
                ${getIcon("refresh")} <span class="hide-mobile">Réinitialiser</span>
              </button>
            </div>
          </div>

          ${isAllFinished ? `
            <div class="alert-banner success" style="margin: 4px 0 0; padding: 8px 12px; font-size: 13px;">
              <div>
                <strong>${getIcon("award")} Félicitations ! Toutes les leçons sont validées.</strong>
              </div>
            </div>
          ` : ''}

          <!-- Training Navigation Sub-Tabs (Clean pill bar) -->
          <div class="training-subnav" style="display: flex; flex-wrap: wrap; gap: 6px; border-top: 1.5px solid var(--border-color); padding-top: 8px;">
            <button class="btn ${activeTheoryTab === 'lessons' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="training-subtab" data-subtab="lessons" style="font-weight: 700; font-size: 12px; padding: 5px 10px;">
              ${getIcon("award")} Leçons & Pratique (${totalLessons})
            </button>
            <button class="btn ${activeTheoryTab === 'architecture' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="training-subtab" data-subtab="architecture" style="font-weight: 700; font-size: 12px; padding: 5px 10px;">
              ${getIcon("map")} Architecture D365
            </button>
            <button class="btn ${activeTheoryTab === 'flows' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="training-subtab" data-subtab="flows" style="font-weight: 700; font-size: 12px; padding: 5px 10px;">
              ${getIcon("target")} Flux d'Entrepôt
            </button>
            <button class="btn ${activeTheoryTab === 'glossary' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="training-subtab" data-subtab="glossary" style="font-weight: 700; font-size: 12px; padding: 5px 10px;">
              ${getIcon("clipboard")} Dictionnaire (26)
            </button>
            <a class="warehouse-course-link" href="${warehouseLessonHref(0)}" data-action="warehouse-3d-lesson" data-lesson-id="0">Ouvrir l’entrepôt 3D →</a>
          </div>
        </div>

        <!-- SUB-TAB 2: ARCHITECTURE & DATA MODEL -->
        ${activeTheoryTab === 'architecture' ? (stockroomLanguage === "ru" ? renderStockroomRussianArchitecture() : `
          <div style="display: flex; flex-direction: column; gap: 20px; margin-bottom: 24px;">
            <div class="card" style="background-color: var(--pastel-blue-subtle);">
              <div class="card-header">
                <span class="card-title">${getIcon("map")} Architecture Pyramidale & Objets Métier Dynamics 365</span>
              </div>
              <div class="card-body" style="font-size: 15px; line-height: 1.65;">
                <p>
                  Dans Microsoft Dynamics 365 Supply Chain Management, la gestion d'entrepôt n'est pas un système isolé : elle est <strong>entièrement unifiée avec les modules de comptabilité générale, de vente, d'approvisionnement et de planification</strong>. Voici comment s'organise l'arborescence des objets :
                </p>

                <div style="background-color: var(--bg-surface); border: 2px solid var(--border-color); border-radius: var(--radius-md); padding: 18px; margin: 16px 0; box-shadow: var(--shadow-sm);">
                  <div style="display: flex; flex-direction: column; gap: 12px; font-family: monospace; font-size: 14.5px;">
                    <div style="padding: 10px 14px; background-color: #f1f5f9; border-left: 5px solid #0284c7; border-radius: 4px;">
                      <strong style="color: #0369a1;">NIVEAU 1 : Entité juridique (Legal Entity / DataAreaId = 'FR01')</strong><br>
                      <span style="color: var(--text-muted); font-size: 13px;">Société mère détentrice des comptes comptables, déclarations fiscales et référentiel clients/fournisseurs.</span>
                    </div>
                    <div style="padding: 10px 14px; background-color: #f8fafc; border-left: 5px solid #0ea5e9; border-radius: 4px; margin-left: 20px;">
                      <strong style="color: #0284c7;">└── NIVEAU 2 : Site logistique (InventSite = 'SITE-01' Ivry-sur-Seine)</strong><br>
                      <span style="color: var(--text-muted); font-size: 13px;">Campus régional fédérant un ensemble d'installations physiques.</span>
                    </div>
                    <div style="padding: 10px 14px; background-color: #f1f5f9; border-left: 5px solid #38bdf8; border-radius: 4px; margin-left: 40px;">
                      <strong style="color: #0369a1;">    └── NIVEAU 3 : Entrepôt WMS (InventLocation = 'WH-MAIN')</strong><br>
                      <span style="color: var(--text-muted); font-size: 13px;">Bâtiment couvert activé pour les processus avancés WMS (directives, vagues, terminaux RF).</span>
                    </div>
                    <div style="padding: 10px 14px; background-color: #f8fafc; border-left: 5px solid #10b981; border-radius: 4px; margin-left: 60px;">
                      <strong style="color: #059669;">        └── NIVEAU 4 : Emplacement (WMSLocation = 'A-01-01', Profil: PROF-BULK)</strong><br>
                      <span style="color: var(--text-muted); font-size: 13px;">Alvéole tridimensionnelle physique (Allée A, Rack 01, Hauteur 01). Contrôlé par volume et poids.</span>
                    </div>
                    <div style="padding: 10px 14px; background-color: #f1f5f9; border-left: 5px solid #f59e0b; border-radius: 4px; margin-left: 80px;">
                      <strong style="color: #d97706;">            └── NIVEAU 5 : Plaque d'immatriculation (License Plate = 'LP-1001')</strong><br>
                      <span style="color: var(--text-muted); font-size: 13px;">Identifiant unitaire de contenant (palette/bac) hébergeant les articles, lots et quantités.</span>
                    </div>
                  </div>
                </div>

                <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0 10px;">Les 7 Dimensions Clés du Stock On-hand</h3>
                <p>
                  Dans la base SQL sous-jacente de D365 (tables <code>InventSum</code> et <code>InventDim</code>), il est rigoureusement impossible d'avoir une quantité orpheline. Chaque unité stockée est l'intersection exacte de 7 dimensions obligatoires :
                </p>
                <div class="table-container" style="margin-top: 10px;">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Catégorie de dimension</th>
                        <th>Nom de la dimension</th>
                        <th>Code D365</th>
                        <th>Rôle logistique & Impact</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Identification Produit</strong></td>
                        <td>Numéro d'article (SKU)</td>
                        <td><code>ItemId</code></td>
                        <td>Désigne le produit standardisé (ex: CAF-1KG, THE-VERT, CHO-500).</td>
                      </tr>
                      <tr>
                        <td rowspan="4"><strong>Dimensions de Stockage</strong></td>
                        <td>Site</td>
                        <td><code>InventSiteId</code></td>
                        <td>Centre géographique où se trouve le stock.</td>
                      </tr>
                      <tr>
                        <td>Entrepôt</td>
                        <td><code>InventLocationId</code></td>
                        <td>Bâtiment logistique abritant le stock.</td>
                      </tr>
                      <tr>
                        <td>Emplacement</td>
                        <td><code>wmsLocationId</code></td>
                        <td>Alvéole de stockage physique.</td>
                      </tr>
                      <tr>
                        <td>Plaque (License Plate)</td>
                        <td><code>LicensePlateId</code></td>
                        <td>Numéro unitaire de palette ou contenant pour les déplacements par lot.</td>
                      </tr>
                      <tr>
                        <td><strong>Dimension de Suivi</strong></td>
                        <td>Numéro de lot & DLUO</td>
                        <td><code>InventBatchId</code></td>
                        <td>Traçabilité sanitaire garantissant la sortie chronologique par péremption (FEFO).</td>
                      </tr>
                      <tr>
                        <td><strong>Dimension Qualité</strong></td>
                        <td>Statut d'inventaire</td>
                        <td><code>InventStatusId</code></td>
                        <td>Gouverne l'allouabilité : Disponible (réservable), Bloqué ou Quarantaine.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        `) : ''}

        <!-- SUB-TAB 3: WMS FLOWS SCHEMAS -->
        ${activeTheoryTab === 'flows' ? (stockroomLanguage === "ru" ? renderStockroomRussianFlows() : `
          <div style="display: flex; flex-direction: column; gap: 24px; margin-bottom: 24px;">
            <!-- Flux Inbound -->
            <div class="card">
              <div class="card-header">
                <span class="card-title">${getIcon("reception")} Flux Entrant D365 (Inbound Flow : Commande Fournisseur → Rangement)</span>
              </div>
              <div class="card-body" style="font-size: 15px; line-height: 1.65;">
                <div style="background-color: var(--bg-surface-subtle); border: 2px solid var(--border-color); border-radius: var(--radius-md); padding: 18px; margin-bottom: 16px;">
                  <div style="display: flex; flex-wrap: wrap; gap: 14px; align-items: center; justify-content: space-between;">
                    <div style="flex: 1; min-width: 180px; background-color: var(--bg-surface); border: 2px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px; text-align: center;">
                      <strong style="color: #0369a1; display: block; font-size: 14px;">1. PO Fournisseur</strong>
                      <span style="font-size: 12px; color: var(--text-muted);">Purchase Order émis</span>
                    </div>
                    <span style="font-weight: 800; font-size: 18px;">→</span>
                    <div style="flex: 1; min-width: 180px; background-color: var(--bg-surface); border: 2px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px; text-align: center;">
                      <strong style="color: #059669; display: block; font-size: 14px;">2. Enregistrement Quai</strong>
                      <span style="font-size: 12px; color: var(--text-muted);">Quai RECEPTION + Génération LP</span>
                    </div>
                    <span style="font-weight: 800; font-size: 18px;">→</span>
                    <div style="flex: 1; min-width: 180px; background-color: var(--bg-surface); border: 2px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px; text-align: center;">
                      <strong style="color: #d97706; display: block; font-size: 14px;">3. Directives d'emplacement</strong>
                      <span style="font-size: 12px; color: var(--text-muted);">Résolution séquentielle (10, 20)</span>
                    </div>
                    <span style="font-weight: 800; font-size: 18px;">→</span>
                    <div style="flex: 1; min-width: 180px; background-color: var(--bg-surface); border: 2px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px; text-align: center;">
                      <strong style="color: #7c3aed; display: block; font-size: 14px;">4. Travail WT-PO-PUT</strong>
                      <span style="font-size: 12px; color: var(--text-muted);">Pick quai → Put en réserve</span>
                    </div>
                  </div>
                </div>
                <p>
                  <strong>Détail des transactions internes</strong> : Lorsqu'un cariste valide la décharge, le stock passe d'abord au statut physique 'Arrivé' sur l'emplacement quai. Le modèle de travail <code>WT-PO-PUT</code> bloque la palette jusqu'à ce que la ligne <strong>Pick</strong> (prise au quai) et la ligne <strong>Put</strong> (dépose en alvéole finale de réserve <code>A-01-01</code>) soient intégralement clôturées.
                </p>
              </div>
            </div>

            <!-- Flux Outbound -->
            <div class="card">
              <div class="card-header">
                <span class="card-title">${getIcon("expedition")} Flux Sortant D365 (Outbound Flow : Commande Client → Ship Confirm)</span>
              </div>
              <div class="card-body" style="font-size: 15px; line-height: 1.65;">
                <div style="background-color: var(--bg-surface-subtle); border: 2px solid var(--border-color); border-radius: var(--radius-md); padding: 18px; margin-bottom: 16px;">
                  <div style="display: flex; flex-wrap: wrap; gap: 14px; align-items: center; justify-content: space-between;">
                    <div style="flex: 1; min-width: 160px; background-color: var(--bg-surface); border: 2px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px; text-align: center;">
                      <strong style="color: #0369a1; display: block; font-size: 14px;">1. Sales Order</strong>
                      <span style="font-size: 12px; color: var(--text-muted);">Commande client</span>
                    </div>
                    <span style="font-weight: 800; font-size: 18px;">→</span>
                    <div style="flex: 1; min-width: 160px; background-color: var(--bg-surface); border: 2px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px; text-align: center;">
                      <strong style="color: #059669; display: block; font-size: 14px;">2. Vague (Wave)</strong>
                      <span style="font-size: 12px; color: var(--text-muted);">Regroupement d'expéditions</span>
                    </div>
                    <span style="font-weight: 800; font-size: 18px;">→</span>
                    <div style="flex: 1; min-width: 160px; background-color: var(--bg-surface); border: 2px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px; text-align: center;">
                      <strong style="color: #d97706; display: block; font-size: 14px;">3. Wave Execution</strong>
                      <span style="font-size: 12px; color: var(--text-muted);">Allocation FEFO & Travaux</span>
                    </div>
                    <span style="font-weight: 800; font-size: 18px;">→</span>
                    <div style="flex: 1; min-width: 160px; background-color: var(--bg-surface); border: 2px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px; text-align: center;">
                      <strong style="color: #7c3aed; display: block; font-size: 14px;">4. Ship Confirm</strong>
                      <span style="font-size: 12px; color: var(--text-muted);">Sortie On-hand & Packing Slip</span>
                    </div>
                  </div>
                </div>
                <p>
                  <strong>Traitement par lots et optimisation des tournées</strong> : L'intérêt d'une vague est d'agréger les besoins de dizaines de commandes clients. Plutôt que de visiter 5 fois l'allée A pour 5 clients différents, le WMS alloue les stocks au plus tôt (FEFO), consolide les prélèvements et guide le préparateur sur le chemin le plus court vers le quai d'expédition <code>EXPEDITION</code>.
                </p>
              </div>
            </div>
          </div>
        `) : ''}

        <!-- SUB-TAB 4: FULL GLOSSARY (COLLAPSIBLE / ACCORDION) -->
        ${activeTheoryTab === 'glossary' ? `
          <div class="card" style="margin-bottom: 24px; background-color: var(--pastel-blue-subtle);">
            <div class="card-header" style="background-color: transparent; border-bottom: 2px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; cursor: pointer;" data-action="toggle-full-glossary">
              <span class="card-title" style="display: flex; align-items: center; gap: 8px;">
                ${getIcon("clipboard")} Référentiel Bilingue Officiel Dynamics 365 Supply Chain Management
              </span>
              <div style="display: flex; align-items: center; gap: 10px;">
                <span class="badge badge-neutral" style="font-size: 12px; font-weight: 800;">${D365_FULL_GLOSSARY.length} termes</span>
                <button class="btn btn-secondary btn-sm" style="font-size: 11px; padding: 2px 8px;" data-action="toggle-full-glossary">
                  ${uiState.fullGlossaryExpanded ? '▲ Réduire' : '▼ Déplier le dictionnaire'}
                </button>
              </div>
            </div>
            ${uiState.fullGlossaryExpanded ? `
              <div class="card-body">
                <p style="font-size: 14.5px; color: var(--text-main); margin-bottom: 16px; line-height: 1.6;">
                  Voici le lexique technique exhaustif utilisé par les architectes de solutions, consultants et chefs d'exploitation Dynamics 365. Chaque concept est présenté avec sa terminologie officielle en français et son équivalent technique Microsoft en anglais :
                </p>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 14px;">
                  ${D365_FULL_GLOSSARY.map(localizeStockroomGlossary).map(g => `
                    <div style="background-color: var(--bg-surface); border: 2px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px 16px; box-shadow: var(--shadow-sm);">
                      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px; gap: 8px;">
                        <strong style="color: #0c4a6e; font-size: 15px;">${g.fr}</strong>
                        <span class="badge badge-neutral" style="font-size: 11px; font-family: monospace; white-space: nowrap;">${g.en}</span>
                      </div>
                      <div style="color: var(--text-main); font-size: 13.5px; line-height: 1.5;">${g.def}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : `
              <div class="card-body" style="padding: 12px 16px; font-size: 13.5px; color: var(--text-muted); display: flex; justify-content: space-between; align-items: center;">
                <span>Le lexique bilingue de <strong>${D365_FULL_GLOSSARY.length} termes officiels</strong> est replié pour alléger l'écran.</span>
                <button class="btn btn-secondary btn-sm" data-action="toggle-full-glossary">Afficher le lexique complet (26 termes) →</button>
              </div>
            `}
          </div>
        ` : ''}

        <!-- SUB-TAB 1: LESSONS & PRACTICE -->
        ${activeTheoryTab === 'lessons' ? `
          <div class="lessons-list">
            ${TRAINING_LESSONS.map(localizeStockroomLesson).map((lesson, idx) => {
              const isMissionDone = !!trainingState.completedMissions[lesson.id];
              const qState = trainingState.answeredQuestions[lesson.id];
              const isQuizDone = qState && qState.isCorrect;
              const isLessonDone = isMissionDone && isQuizDone;
              const isExpanded = trainingState.activeLessonId === lesson.id;

              return `
                <div class="lesson-card ${isLessonDone ? 'completed' : ''} ${isExpanded ? 'active' : ''}">
                  <div class="lesson-card-heading">
                  <button class="lesson-toggle-btn" data-action="toggle-lesson" data-lesson-id="${lesson.id}" aria-expanded="${isExpanded}">
                    <div class="lesson-title-wrap">
                      <div class="lesson-num">${isLessonDone ? getIcon('check') : (idx + 1)}</div>
                      <div>
                        <div class="lesson-title-text">${lesson.title}</div>
                        ${lesson.subtitle ? `<div style="font-size: 13px; color: var(--text-muted); font-weight: 500; margin-top: 2px;">${lesson.subtitle}</div>` : ''}
                        <div style="font-size: 12.5px; color: var(--text-muted); margin-top: 3px;">
                          Mission pratique : ${isMissionDone ? '<strong style="color: var(--success-text);">Terminée</strong>' : 'À réaliser'} • Quiz : ${isQuizDone ? '<strong style="color: var(--success-text);">Réussi</strong>' : 'En attente'}
                        </div>
                      </div>
                    </div>
                    <div>
                      ${isLessonDone ? '<span class="badge badge-success">Validée</span>' : (isExpanded ? '<span class="badge badge-primary">En cours</span>' : '<span class="badge badge-neutral">Explorer</span>')}
                    </div>
                  </button>
                    <a class="warehouse-course-link" href="${warehouseLessonHref(lesson.id)}" data-action="warehouse-3d-lesson" data-lesson-id="${lesson.id}" aria-label="Pratiquer en 3D · Leçon ${lesson.id}">Pratiquer en 3D →</a>
                  </div>

                  ${isExpanded ? (stockroomLanguage === "ru" ? renderStockroomTeacherLesson(lesson, trainingState) : `
                    <div class="lesson-content">
                      ${lesson.goals ? `<section class="lesson-ru-goals" aria-label="Что разберём на уроке">
                        <h3>Что разберём</h3>
                        <ul>${lesson.goals.map(goal => `<li>${warehouseHTML(goal)}</li>`).join("")}</ul>
                      </section>` : renderWarehouseTheory(lesson.id)}
                      <!-- Theoretical Foundations Section -->
                      <div class="concept-box">
                        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px; border-bottom: 1.5px solid var(--border-color); padding-bottom: 8px;">
                          <span class="badge badge-primary" style="font-size: 11px; font-weight: 800;">FONDEMENTS THÉORIQUES D365</span>
                          <span style="font-weight: 700; font-size: 14px; text-transform: uppercase; color: var(--primary-text);">${lesson.goals ? "1. Как это работает" : "1. Comprendre le concept en profondeur"}</span>
                        </div>
                        
                        <p style="font-size: 16px; line-height: 1.7; margin-bottom: 16px; font-weight: 500;">
                          ${typeof lesson.concept === 'object' ? lesson.concept.intro : lesson.concept}
                        </p>

                        ${typeof lesson.concept === 'object' && Array.isArray(lesson.concept.sections) ? lesson.concept.sections.map(sec => `
                          <div class="lesson-theory-section" style="background-color: var(--bg-surface-subtle); border-left: 4px solid var(--primary); padding: 14px 18px; margin-bottom: 14px; border-radius: 0 var(--radius-sm) var(--radius-sm) 0;">
                            <h4 style="font-size: 15px; font-weight: 800; color: #0c4a6e; margin-bottom: 8px;">${sec.title}</h4>
                            <div style="font-size: 15px; line-height: 1.7; color: var(--text-main);">
                              ${sec.content}
                            </div>
                          </div>
                        `).join('') : ''}
                        ${lesson.references ? renderRussianLessonSources(lesson.references) : ""}
                      </div>
                      ${lesson.goals ? renderWarehouseTheory(lesson.id) : ""}

                      <!-- Essential Glossary (Collapsible details) -->
                      <details class="lesson-glossary-details" style="background-color: var(--bg-surface-subtle); border: 1.5px solid var(--border-color); border-radius: var(--radius-sm); padding: 10px 14px;">
                        <summary style="font-weight: 700; font-size: 13.5px; text-transform: uppercase; color: #0c4a6e; cursor: pointer; display: flex; align-items: center; justify-content: space-between;">
                          <span style="display: flex; align-items: center; gap: 6px;">
                            ${getIcon("award")} Lexique des termes clés (${lesson.glossary.length})
                          </span>
                          <span class="badge badge-neutral" style="font-size: 11px;">Cliquer pour dérouler</span>
                        </summary>
                        <div class="glossary-grid" style="margin-top: 12px;">
                          ${lesson.glossary.map(g => `
                            <div class="glossary-term">
                              <strong>${g.term}</strong>
                              <span>${g.def}</span>
                            </div>
                          `).join('')}
                        </div>
                      </details>

                      <!-- Practical Mission Box -->
                      <div class="mission-box">
                        <div class="mission-status-head">
                          <strong style="font-size: 14px; display: flex; align-items: center; gap: 8px;">
                            ${getIcon("target")} 2. Mission pratique sur le système
                          </strong>
                          ${isMissionDone 
                            ? `<span class="badge badge-success">${getIcon('check')} Mission accomplie</span>` 
                            : `<span class="badge badge-warning">${getIcon('clock')} En attente d'action</span>`}
                        </div>
                        <p style="font-size: 15px; line-height: 1.6; margin: 10px 0 14px;">${lesson.missionText}</p>
                        ${lesson.practiceSteps ? `<ol class="lesson-ru-steps">${lesson.practiceSteps.map(step => `<li>${warehouseHTML(step)}</li>`).join("")}</ol>
                          <p class="lesson-ru-result"><strong>Что должно получиться</strong> ${warehouseHTML(lesson.practiceResult)}</p>` : ""}
                        <div class="warehouse-inline">
                          ${lesson.targetTab !== "warehouse-3d" ? `<button class="btn btn-primary btn-sm" data-action="nav-tab" data-tab="${lesson.targetTab}">
                            Aller sur l'écran « ${getTabLabel(lesson.targetTab)} » →
                          </button>` : ""}
                          <a class="warehouse-course-link" href="${warehouseLessonHref(lesson.id)}" data-action="warehouse-3d-lesson" data-lesson-id="${lesson.id}">
                            Pratiquer en 3D →
                          </a>
                        </div>
                      </div>

                      <!-- Quiz Validation Box -->
                      <div class="quiz-box">
                        <div style="font-weight: 700; font-size: 14px; margin-bottom: 8px; display: flex; align-items: center; gap: 8px;">
                          ${getIcon("help")} 3. Question de validation théorique
                        </div>
                        <p style="font-size: 15px; color: var(--text-main); font-weight: 600; margin-bottom: 12px;">${lesson.question}</p>
                        
                        <div class="quiz-options">
                          ${lesson.options.map((opt, oIdx) => {
                            const isSelected = qState && qState.selectedIndex === oIdx;
                            return `
                              <label class="quiz-option-label" style="${isSelected ? (qState.isCorrect ? 'border-color: var(--success); background-color: var(--success-subtle);' : 'border-color: var(--danger); background-color: var(--danger-subtle);') : ''}">
                                <input type="radio" name="quiz-${lesson.id}" value="${oIdx}" data-action="select-quiz-option" data-lesson-id="${lesson.id}" ${isSelected ? 'checked' : ''}>
                                <span style="font-size: 14.5px;">${opt}</span>
                              </label>
                            `;
                          }).join('')}
                        </div>

                        ${qState ? `
                          <div class="quiz-feedback" style="background-color: ${qState.isCorrect ? 'var(--success-subtle)' : 'var(--danger-subtle)'}; color: ${qState.isCorrect ? 'var(--success-text)' : 'var(--danger-text)'}; padding: 14px 18px; margin-top: 14px;">
                            <strong style="font-size: 15px;">${qState.isCorrect ? 'Excellente réponse !' : 'Réponse incorrecte.'}</strong>
                            <div style="margin-top: 6px; font-size: 14px; line-height: 1.6;">${lesson.feedback?.[qState.selectedIndex] || lesson.explanation}</div>
                            ${!qState.isCorrect ? `
                              <div style="margin-top: 10px;">
                                <button class="btn btn-secondary btn-sm" data-action="retry-quiz" data-lesson-id="${lesson.id}">Réessayer la question</button>
                              </div>
                            ` : ''}
                          </div>
                        ` : ''}
                      </div>
                    </div>
                  `) : ''}
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      `;
    }

        function getTabLabel(tabKey) {
      switch (tabKey) {
        case "formation": return "Formation";
        case "warehouse-3d": return "Entrepôt 3D";
        case "dashboard": return "Tableau de bord";
        case "reception": return "Réception";
        case "expedition": return "Expédition";
        case "stock": return "Stock";
        case "inventaire": return "Inventaire";
        default: return tabKey;
      }
    }

    // 2. Dashboard View
    function renderDashboardView(state) {
      // KPIs
      const totalUnits = state.stock.reduce((sum, s) => sum + s.qty, 0);

      const nonDockLocations = state.locations.filter(l => !l.isDock);
      const totalCapacity = nonDockLocations.reduce((sum, l) => sum + l.capacity, 0);
      const usedCapacity = state.stock
        .filter(s => {
          const loc = state.locations.find(l => l.code === s.location);
          return loc && !loc.isDock;
        })
        .reduce((sum, s) => sum + s.qty, 0);
      const occupancyRate = totalCapacity > 0 ? Math.round((usedCapacity / totalCapacity) * 100) : 0;

      const pendingPutaways = state.tasks.filter(t => t.type === "putaway" && !t.done).length;
      const pendingPicks = state.tasks.filter(t => t.type === "pick" && !t.done).length;
      const ordersReadyToShip = state.salesOrders.filter(s => s.status === "picked").length;

      return `
        <!-- KPI Cards -->
        <div class="kpi-grid">
          <div class="kpi-card">
            <span class="kpi-label">Unités en stock</span>
            <span class="kpi-value num">${totalUnits}</span>
            <span class="kpi-desc">Total physique dans l'entrepôt</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Taux d'occupation</span>
            <span class="kpi-value num">${occupancyRate}%</span>
            <span class="kpi-desc">${usedCapacity} / ${totalCapacity} unités en rayon</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Rangements en attente</span>
            <span class="kpi-value num">${pendingPutaways}</span>
            <span class="kpi-desc">Mises en stock à confirmer</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Prélèvements en cours</span>
            <span class="kpi-value num">${pendingPicks}</span>
            <span class="kpi-desc">Tâches de picking ouvertes</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Prêtes à expédier</span>
            <span class="kpi-value num">${ordersReadyToShip}</span>
            <span class="kpi-desc">Commandes au statut Prélevé</span>
          </div>
        </div>

        <!-- Warehouse Map -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">${getIcon("map")} Plan de l'entrepôt & Taux de remplissage</span>
            <span style="font-size: 12px; color: var(--text-muted);">Alerte visuelle dès 85% d'occupation</span>
          </div>
          <div class="card-body">
            <div class="map-grid">
              ${state.locations.map(loc => {
                const itemsInLoc = state.stock.filter(s => s.location === loc.code);
                const currentUsed = itemsInLoc.reduce((sum, s) => sum + s.qty, 0);
                const isDock = loc.isDock;
                const percent = isDock ? 0 : Math.min(100, Math.round((currentUsed / loc.capacity) * 100));
                
                let fillClass = "";
                if (percent >= 100) fillClass = "full";
                else if (percent >= 85) fillClass = "warn";

                return `
                  <div class="location-cell">
                    <div class="location-cell-head">
                      <div>
                        <span class="location-code">${loc.code}</span>
                        <span style="font-size: 11px; color: var(--text-muted); margin-left: 6px;">
                          ${isDock ? 'Quai' : `Zone ${loc.zone}`}
                        </span>
                      </div>
                      <div>
                        ${isDock ? '<span class="badge badge-neutral">Illimité</span>' : `<span class="badge ${percent >= 85 ? 'badge-warning' : 'badge-neutral'} num">${percent}%</span>`}
                      </div>
                    </div>

                    ${!isDock ? `
                      <div class="progress-bar-bg">
                        <div class="progress-bar-fill ${fillClass}" style="width: ${percent}%;"></div>
                      </div>
                      <div style="font-size: 11px; color: var(--text-muted); display: flex; justify-content: space-between;">
                        <span>Occ.: <b class="num">${currentUsed}</b> / ${loc.capacity}</span>
                        <span>Libre: <b class="num">${Math.max(0, loc.capacity - currentUsed)}</b></span>
                      </div>
                    ` : `
                      <div style="font-size: 11px; color: var(--text-muted);">
                        Stock actuel sur le quai : <b class="num">${currentUsed}</b> unités
                      </div>
                    `}

                    <div style="border-top: 1px solid var(--border-subtle); padding-top: 6px; margin-top: 2px;">
                      ${itemsInLoc.length === 0 ? `
                        <span style="font-size: 12px; color: var(--text-subtle); font-style: italic;">Emplacement vide</span>
                      ` : `
                        <div style="display: flex; flex-direction: column; gap: 3px;">
                          ${itemsInLoc.map(s => `
                            <div style="display: flex; justify-content: space-between; font-size: 12px;">
                              <span>${s.sku}</span>
                              <strong class="num">${s.qty}</strong>
                            </div>
                          `).join('')}
                        </div>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- Recent Movements (last 8) -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">${getIcon("history")} Derniers mouvements de stock</span>
            <span style="font-size: 12px; color: var(--text-muted);">Historique en temps réel (8 derniers)</span>
          </div>
          <div class="card-body" style="padding: 0;">
            <div class="table-container" style="border: none;">
              <table class="data-table">
                <thead>
                  <tr>
                    <th style="width: 100px;">Heure</th>
                    <th>Événement</th>
                  </tr>
                </thead>
                <tbody>
                  ${state.movementLogs.slice(0, 8).map(log => `
                    <tr>
                      <td class="num" style="color: var(--text-muted); font-size: 12px;">${log.time}</td>
                      <td>${log.text}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    // 3. Réception View
    function renderReceptionView(state) {
      const openPutawayTasks = state.tasks.filter(t => t.type === "putaway" && !t.done);

      return `
        <div class="card">
          <div class="card-header">
            <span class="card-title">${getIcon("reception")} Commandes d'achat fournisseurs (Purchase Orders)</span>
          </div>
          <div class="card-body">
            <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 14px;">
              Réceptionnez les livraisons des fournisseurs. La marchandise est d'abord déposée sur le quai de RÉCEPTION, puis le WMS génère automatiquement des tâches de rangement (putaway).
            </p>
            
            <div style="display: flex; flex-direction: column; gap: 18px;">
              ${state.purchaseOrders.map(po => `
                <div style="border: 2px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden; box-shadow: var(--shadow-sm);">
                  <div style="background-color: var(--pastel-yellow-subtle); border-bottom: 2px solid var(--border-color); padding: 10px 14px; font-weight: 700; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                      <span>${po.id}</span>
                      <span style="font-weight: 400; color: var(--text-muted); font-size: 13px; margin-left: 8px;">Fournisseur : ${po.supplier}</span>
                    </div>
                  </div>
                  <div class="table-container" style="border: none; border-radius: 0;">
                    <table class="data-table">
                      <thead>
                        <tr>
                          <th>SKU</th>
                          <th>Article</th>
                          <th style="text-align: right;">Commandé</th>
                          <th style="text-align: right;">Reçu</th>
                          <th style="text-align: right;">Restant</th>
                          <th style="text-align: right; width: 220px;">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${po.lines.map((line, lIdx) => {
                          const item = state.items.find(i => i.sku === line.sku);
                          const remaining = Math.max(0, line.ordered - line.received);
                          const isClosed = remaining === 0;

                          return `
                            <tr>
                              <td><strong>${line.sku}</strong></td>
                              <td>${item ? item.name : ''}</td>
                              <td class="num" style="text-align: right;">${line.ordered}</td>
                              <td class="num" style="text-align: right;">${line.received}</td>
                              <td class="num" style="text-align: right; font-weight: 600; color: ${isClosed ? 'var(--text-muted)' : 'var(--primary)'};">
                                ${remaining}
                              </td>
                              <td style="text-align: right;">
                                ${!isClosed && state.entity==="FR02" && item.tracking!=="none" ? `<button class="btn btn-secondary btn-sm" data-action="tracked-order" data-id="${po.id}">ERP · ${item.tracking}</button>` : isClosed ? `
                                  <span class="badge badge-success">Soldé</span>
                                ` : `
                                  <div style="display: inline-flex; align-items: center; gap: 6px;">
                                    <input type="number" 
                                           id="input-rcv-${po.id}-${lIdx}"
                                           class="input-text input-number num" 
                                           min="1" 
                                           max="${remaining}" 
                                           value="${remaining}" 
                                           aria-label="Quantité à réceptionner pour ${line.sku}">
                                    <button class="btn btn-primary btn-sm" 
                                            data-action="receive-po-line" 
                                            data-po-id="${po.id}" 
                                            data-line-idx="${lIdx}">
                                      Réceptionner
                                    </button>
                                  </div>
                                `}
                              </td>
                            </tr>
                          `;
                        }).join('')}
                      </tbody>
                    </table>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Putaway Tasks Table -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">${getIcon("box")} Tâches de rangement à exécuter (Putaway Tasks)</span>
            <span class="badge badge-primary num">${openPutawayTasks.length} en attente</span>
          </div>
          <div class="card-body">
            <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 14px;">
              Déplacez les marchandises depuis le quai de RÉCEPTION vers leur emplacement de stockage cible.
            </p>

            ${openPutawayTasks.length === 0 ? `
              <div style="padding: 24px; text-align: center; color: var(--text-muted); font-style: italic; background-color: var(--bg-surface-subtle); border-radius: var(--radius-sm);">
                Aucune tâche de rangement en attente. Réceptionnez une commande d'achat ci-dessus pour générer des tâches.
              </div>
            ` : `
              <div class="table-container">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>ID Tâche</th>
                      <th>Réf. PO</th>
                      <th>SKU & Désignation</th>
                      <th style="text-align: right;">Quantité</th>
                      <th>Origine</th>
                      <th>Emplacement Destination Cible</th>
                      <th style="text-align: right;">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${openPutawayTasks.map(task => {
                      const item = state.items.find(i => i.sku === task.sku);
                      const zone = item ? item.zone : "A";
                      const candidateLocs = state.locations.filter(l => !l.isDock && l.zone === zone);

                      return `
                        <tr>
                          <td><strong>${task.id}</strong></td>
                          <td>${task.ref}</td>
                          <td>
                            <strong>${task.sku}</strong>
                            <div style="font-size: 11px; color: var(--text-muted);">${item ? item.name : ''}</div>
                          </td>
                          <td class="num" style="text-align: right; font-weight: 700;">${task.qty}</td>
                          <td><span class="badge badge-neutral">${task.from}</span></td>
                          <td>
                            <select class="input-select" id="select-dest-${task.id}" aria-label="Destination pour la tâche ${task.id}">
                              ${task.to === "" ? '<option value="">-- Choisir un emplacement --</option>' : ''}
                              ${candidateLocs.map(loc => {
                                const free = getLocationPhysicalFreeSpace(state, loc.code);
                                const isSelected = loc.code === task.to;
                                return `
                                  <option value="${loc.code}" ${isSelected ? 'selected' : ''}>
                                    ${loc.code} (Espace libre : ${free} / ${loc.capacity})
                                  </option>
                                `;
                              }).join('')}
                            </select>
                          </td>
                          <td style="text-align: right;">
                            <button class="btn btn-primary btn-sm" data-action="confirm-putaway" data-task-id="${task.id}">
                              Ranger →
                            </button>
                          </td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>
      `;
    }

    // 4. Expédition View (D365 Outbound Flow: Sales Order -> Load -> Shipment -> Wave -> Work -> Pick -> Ship)
    function renderExpeditionView(state, uiState) {
      const activeSubTab = (uiState && uiState.expedSubTab) || "waves";
      const openPickTasks = state.tasks.filter(t => t.type === "pick" && !t.done);

      const totalSos = state.salesOrders.length;
      const totalWaves = (state.waves || []).length;
      const totalShipments = (state.shipments || []).length;
      const totalLoads = (state.loads || []).length;

      return `
        <!-- KPI Outbound Overview Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 20px;">
          <div class="card" style="padding: 12px 16px; margin: 0; background-color: var(--pastel-yellow);">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #713f12;">${getIcon("expedition")} Vagues (Waves)</div>
            <div class="num" style="font-size: 24px; font-weight: 900; color: #713f12;">${totalWaves} <span style="font-size: 13px; font-weight: 700;">créées</span></div>
          </div>
          <div class="card" style="padding: 12px 16px; margin: 0; background-color: var(--pastel-blue);">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #0c4a6e;">${getIcon("box")} Expéditions (Shipments)</div>
            <div class="num" style="font-size: 24px; font-weight: 900; color: #0c4a6e;">${totalShipments} <span style="font-size: 13px; font-weight: 700;">enregistrées</span></div>
          </div>
          <div class="card" style="padding: 12px 16px; margin: 0; background-color: var(--pastel-lavender);">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #4c1d95;">${getIcon("package")} Chargements (Loads)</div>
            <div class="num" style="font-size: 24px; font-weight: 900; color: #4c1d95;">${totalLoads} <span style="font-size: 13px; font-weight: 700;">transporteurs</span></div>
          </div>
          <div class="card" style="padding: 12px 16px; margin: 0; background-color: var(--pastel-mint);">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #14532d;">${getIcon("clipboard")} Prélèvements ouverts</div>
            <div class="num" style="font-size: 24px; font-weight: 900; color: #14532d;">${openPickTasks.length} <span style="font-size: 13px; font-weight: 700;">en attente</span></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <span class="card-title">${getIcon("expedition")} Gestion des flux de sortie (D365 Outbound Management)</span>
            <div>
              <button class="btn btn-primary btn-sm" data-action="create-new-wave">
                + Créer une nouvelle Vague (Wave)
              </button>
            </div>
          </div>
          <div class="card-body">
            <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 14px;">
              Dans Dynamics 365, le flux sortant suit un ordonnancement précis : <strong>Commande client → Chargement (Load) → Expédition (Shipment) → Vague (Wave) → Travail de prélèvement (Pick Work) → Expédition (Ship Confirm)</strong>.
            </p>

            <!-- Sub Tabs -->
            <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; border-bottom: 2px solid var(--border-color); padding-bottom: 8px;">
              <button class="btn ${activeSubTab === 'waves' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="exped-subtab" data-subtab="waves">
                Vagues d'expédition (${totalWaves})
              </button>
              <button class="btn ${activeSubTab === 'salesOrders' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="exped-subtab" data-subtab="salesOrders">
                Commandes clients (${totalSos})
              </button>
              <button class="btn ${activeSubTab === 'shipments' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="exped-subtab" data-subtab="shipments">
                Expéditions (${totalShipments})
              </button>
              <button class="btn ${activeSubTab === 'loads' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="exped-subtab" data-subtab="loads">
                Chargements / Transport (${totalLoads})
              </button>
            </div>

            <!-- Tab 1: Waves -->
            ${activeSubTab === 'waves' ? `
              <div>
                <h3 style="font-size: 14px; font-weight: 800; text-transform: uppercase; margin-bottom: 12px;">Vagues de préparation (Waves)</h3>
                ${(state.waves || []).length === 0 ? `
                  <div style="padding: 24px; text-align: center; color: var(--text-muted); font-style: italic; background-color: var(--bg-surface-subtle); border-radius: var(--radius-sm);">
                    Aucune vague créée. Cliquez sur « Créer une nouvelle Vague » ci-dessus.
                  </div>
                ` : `
                  <div style="display: flex; flex-direction: column; gap: 14px;">
                    ${(state.waves || []).map(w => {
                      const canExecute = w.status !== "Executed";
                      let waveBadge = "badge-neutral";
                      if (w.status === "Processing") waveBadge = "badge-primary";
                      else if (w.status === "Executed") waveBadge = "badge-success";

                      return `
                        <div style="border: 2px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden; box-shadow: var(--shadow-sm);">
                          <div style="background-color: var(--pastel-yellow-subtle); border-bottom: 2px solid var(--border-color); padding: 10px 14px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;">
                            <div style="display: flex; align-items: center; gap: 10px;">
                              <strong style="font-size: 15px;">${w.id}</strong>
                              <span class="badge ${waveBadge}">${w.status}</span>
                              <span style="font-size: 12px; color: var(--text-muted);">Modèle : <strong>${w.templateId}</strong></span>
                              <span style="font-size: 12px; color: var(--text-muted);">Entrepôt : <strong>${w.warehouse}</strong></span>
                            </div>
                            <div>
                              ${canExecute ? `
                                <button class="btn btn-primary btn-sm" data-action="process-wave" data-wave-id="${w.id}">
                                  ${getIcon("play")} Lancer la vague (Release & Create Work)
                                </button>
                              ` : `
                                <span class="badge badge-success">${getIcon("check")} Vague exécutée</span>
                              `}
                            </div>
                          </div>

                          <div style="padding: 12px 14px; background-color: var(--bg-surface);">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                              <span style="font-weight: 700; font-size: 12px; text-transform: uppercase;">Expéditions incluses dans la vague :</span>
                              ${canExecute ? `
                                <div style="display: inline-flex; align-items: center; gap: 6px;">
                                  <select class="input-select" id="select-shp-${w.id}" style="font-size: 11px; padding: 3px 6px;">
                                    ${(state.shipments || []).filter(s => !w.shipmentIds.includes(s.id)).map(s => `
                                      <option value="${s.id}">${s.id} — ${s.orderId} (${s.customer})</option>
                                    `).join('')}
                                  </select>
                                  <button class="btn btn-secondary btn-sm" style="font-size: 11px; padding: 3px 8px;" data-action="add-shipment-wave" data-wave-id="${w.id}">
                                    + Ajouter expédition
                                  </button>
                                </div>
                              ` : ''}
                            </div>

                            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                              ${w.shipmentIds.map(sid => {
                                const shp = (state.shipments || []).find(s => s.id === sid);
                                return `
                                  <div style="background-color: var(--bg-surface-subtle); border: 1.5px solid var(--border-color); border-radius: var(--radius-sm); padding: 6px 10px; font-size: 12px; display: flex; align-items: center; gap: 6px;">
                                    <strong>${sid}</strong>
                                    <span style="color: var(--text-muted);">${shp ? shp.orderId + ' (' + shp.customer + ')' : ''}</span>
                                    <span class="badge badge-neutral" style="font-size: 10px;">${shp ? shp.status : ''}</span>
                                  </div>
                                `;
                              }).join('')}
                            </div>
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                `}
              </div>
            ` : ''}

            <!-- Tab 2: Sales Orders -->
            ${activeSubTab === 'salesOrders' ? `
              <div style="display: flex; flex-direction: column; gap: 18px;">
                ${state.salesOrders.map(so => {
                  const canRelease = so.status === "open";
                  const canShip = so.status === "picked";
                  const hasShortage = so.shortages && Object.keys(so.shortages).length > 0;
                  const shp = (state.shipments || []).find(s => s.orderId === so.id);

                  return `
                    <div style="border: 2px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden; box-shadow: var(--shadow-sm);">
                      <div style="background-color: var(--pastel-blue-subtle); border-bottom: 2px solid var(--border-color); padding: 10px 14px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;">
                        <div>
                          <strong>${so.id}</strong>
                          <span style="color: var(--text-muted); font-size: 13px; margin-left: 8px;">Client : ${so.customer}</span>
                          ${shp ? `<span class="badge badge-neutral" style="margin-left: 8px;">Expédition : ${shp.id}</span>` : ''}
                        </div>
                        <div style="display: flex; align-items: center; gap: 10px;">
                          ${getStatusBadge(so.status)}
                          ${canRelease ? `
                            <button class="btn btn-primary btn-sm" data-action="release-so" data-so-id="${so.id}">
                              Lancer la commande (Release)
                            </button>
                          ` : ''}
                          ${canShip ? `
                            <button class="btn btn-success btn-sm" data-action="ship-so" data-so-id="${so.id}">
                              ${getIcon("check")} Confirmer expédition (Ship Confirm)
                            </button>
                          ` : ''}
                        </div>
                      </div>

                      ${hasShortage ? `
                        <div style="padding: 10px 14px; background-color: var(--danger-subtle); color: var(--danger-text); font-size: 12.5px; font-weight: 700; border-bottom: 2px solid var(--border-color);">
                          ${getIcon("alert")} Rupture détectée lors du lancement : ${Object.entries(so.shortages).map(([sku, q]) => `<b>${sku}</b> (${q} manquants)`).join(', ')}.
                        </div>
                      ` : ''}

                      <div class="table-container" style="border: none; border-radius: 0;">
                        <table class="data-table">
                          <thead>
                            <tr>
                              <th>SKU</th>
                              <th>Article</th>
                              <th style="text-align: right;">Quantité demandée</th>
                              <th style="text-align: right;">Disponibilité totale en rayon</th>
                              <th>État de la ligne</th>
                            </tr>
                          </thead>
                          <tbody>
                            ${so.lines.map(line => {
                              const item = state.items.find(i => i.sku === line.sku);
                              const totalAvail = state.stock
                                .filter(s => {
                                  const loc = state.locations.find(l => l.code === s.location);
                                  return loc && !loc.isDock && s.sku === line.sku && s.status === "Disponible";
                                })
                                .reduce((sum, s) => sum + Math.max(0, s.qty - (s.reservedQty || 0)), 0);

                              const shortage = so.shortages ? (so.shortages[line.sku] || 0) : 0;

                              return `
                                <tr>
                                  <td><strong>${line.sku}</strong></td>
                                  <td>${item ? item.name : ''}</td>
                                  <td class="num" style="text-align: right; font-weight: 600;">${line.qty}</td>
                                  <td class="num" style="text-align: right; color: ${totalAvail >= line.qty ? 'var(--success-text)' : 'var(--danger-text)'};">
                                    ${totalAvail}
                                  </td>
                                  <td>
                                    ${shortage > 0 ? `
                                      <span class="badge badge-danger">Rupture partielle (${shortage} manquant${shortage > 1 ? 's' : ''})</span>
                                    ` : (so.status === "open" ? `
                                      <span class="badge badge-neutral">En attente de lancement</span>
                                    ` : `
                                      <span class="badge badge-success">Alloué</span>
                                    `)}
                                  </td>
                                </tr>
                              `;
                            }).join('')}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : ''}

            <!-- Tab 3: Shipments -->
            ${activeSubTab === 'shipments' ? `
              <div class="table-container">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>ID Expédition</th>
                      <th>Commande Ref</th>
                      <th>Client Destinataire</th>
                      <th>Chargement (Load)</th>
                      <th>Vague (Wave)</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${(state.shipments || []).map(s => `
                      <tr>
                        <td><strong>${s.id}</strong></td>
                        <td>${s.orderId}</td>
                        <td>${s.customer}</td>
                        <td><span class="badge badge-neutral">${s.loadId || 'Non assigné'}</span></td>
                        <td><span class="badge badge-primary">${s.waveId || 'En attente'}</span></td>
                        <td><span class="badge badge-success">${s.status}</span></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : ''}

            <!-- Tab 4: Loads -->
            ${activeSubTab === 'loads' ? `
              <div class="table-container">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>ID Chargement</th>
                      <th>Entrepôt</th>
                      <th>Transporteur (Carrier)</th>
                      <th>Expéditions rattachées</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${(state.loads || []).map(l => `
                      <tr>
                        <td><strong>${l.id}</strong></td>
                        <td>${l.warehouse}</td>
                        <td><strong>${l.carrier}</strong></td>
                        <td>${l.shipmentIds.join(', ')}</td>
                        <td><span class="badge ${l.status === 'Shipped' ? 'badge-success' : 'badge-neutral'}">${l.status}</span></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : ''}

          </div>
        </div>

        <!-- Pick Tasks Table -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">${getIcon("clipboard")} Tâches de prélèvement (Picking Tasks)</span>
            <span class="badge badge-primary num">${openPickTasks.length} en attente</span>
          </div>
          <div class="card-body">
            <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 14px;">
              Prélevez les articles dans les emplacements recommandés par le WMS et acheminez-les sur le quai d'EXPÉDITION.
            </p>

            ${openPickTasks.length === 0 ? `
              <div style="padding: 24px; text-align: center; color: var(--text-muted); font-style: italic; background-color: var(--bg-surface-subtle); border-radius: var(--radius-sm);">
                Aucun prélèvement en attente. Lancez la préparation d'une commande client ou d'une vague ci-dessus pour générer des tâches.
              </div>
            ` : `
              <div class="table-container">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>ID Tâche</th>
                      <th>Commande (Ref)</th>
                      <th>SKU & Désignation</th>
                      <th style="text-align: right;">Quantité</th>
                      <th>Emplacement Source</th>
                      <th>Destination</th>
                      <th style="text-align: right;">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${openPickTasks.map(task => {
                      const item = state.items.find(i => i.sku === task.sku);
                      return `
                        <tr>
                          <td><strong>${task.id}</strong></td>
                          <td>${task.ref}</td>
                          <td>
                            <strong>${task.sku}</strong>
                            <div style="font-size: 11px; color: var(--text-muted);">${item ? item.name : ''}</div>
                          </td>
                          <td class="num" style="text-align: right; font-weight: 700;">${task.qty}</td>
                          <td><span class="badge badge-neutral">${task.from}</span></td>
                          <td><span class="badge badge-primary">${task.to}</span></td>
                          <td style="text-align: right;">
                            <button class="btn btn-primary btn-sm" data-action="confirm-pick" data-task-id="${task.id}">
                              Confirmer le prélèvement →
                            </button>
                          </td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>
      `;
    }

    // 4b. Travaux View (D365 Work Headers & Paired Pick/Put Lines)
    function renderTravauxView(state, uiState) {
      const activeType = (uiState && uiState.workFilterType) || "ALL";
      const activeStatus = (uiState && uiState.workFilterStatus) || "ALL";

      const works = state.works || [];
      const filteredWorks = works.filter(w => {
        if (activeType !== "ALL" && w.orderType !== activeType) return false;
        if (activeStatus !== "ALL" && w.status !== activeStatus) return false;
        return true;
      });

      const openCount = works.filter(w => w.status === "Open").length;
      const inProgressCount = works.filter(w => w.status === "In progress").length;
      const closedCount = works.filter(w => w.status === "Closed").length;

      return `
        <!-- KPI Summary Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 20px;">
          <div class="card" style="padding: 12px 16px; margin: 0; background-color: var(--pastel-yellow);">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #713f12;">${getIcon("clipboard")} Travaux Ouverts (Open)</div>
            <div class="num" style="font-size: 24px; font-weight: 900; color: #713f12;">${openCount} <span style="font-size: 13px; font-weight: 700;">en attente</span></div>
          </div>
          <div class="card" style="padding: 12px 16px; margin: 0; background-color: var(--pastel-blue);">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #0c4a6e;">${getIcon("clock")} En cours (In progress)</div>
            <div class="num" style="font-size: 24px; font-weight: 900; color: #0c4a6e;">${inProgressCount} <span style="font-size: 13px; font-weight: 700;">prélèvement fait</span></div>
          </div>
          <div class="card" style="padding: 12px 16px; margin: 0; background-color: var(--pastel-mint);">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #14532d;">${getIcon("check-circle")} Clôturés (Closed)</div>
            <div class="num" style="font-size: 24px; font-weight: 900; color: #14532d;">${closedCount} <span style="font-size: 13px; font-weight: 700;">terminés</span></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <span class="card-title">${getIcon("clipboard")} Gestion des Travaux WMS (D365 Work Management)</span>
            <span class="badge badge-primary num">${filteredWorks.length} affichés</span>
          </div>
          <div class="card-body">
            <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 14px;">
              Dans Dynamics 365, chaque mouvement physique est encadré par un <strong>En-tête de travail (Work Header)</strong> associé à un modèle (Work Template). Les lignes fonctionnent toujours par paires ordonnées : le <strong>Prélèvement (Pick)</strong> doit impérativement être validé avant d'autoriser la <strong>Dépose (Put)</strong>.
            </p>

            <!-- Filters -->
            <div style="background-color: var(--bg-surface-subtle); border: 2px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px 14px; margin-bottom: 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;">
              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <label for="filter-work-type" style="font-weight: 700; font-size: 12px;">Type de commande :</label>
                  <select id="filter-work-type" class="input-select" data-action="filter-work-type" style="font-size: 12px; padding: 4px 8px;">
                    <option value="ALL" ${activeType === 'ALL' ? 'selected' : ''}>Tous les types</option>
                    <option value="PO" ${activeType === 'PO' ? 'selected' : ''}>Rangement PO (Achat)</option>
                    <option value="SO" ${activeType === 'SO' ? 'selected' : ''}>Prélèvement SO (Vente)</option>
                    <option value="REPLEN" ${activeType === 'REPLEN' ? 'selected' : ''}>Réapprovisionnement</option>
                  </select>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <label for="filter-work-status" style="font-weight: 700; font-size: 12px;">Statut du travail :</label>
                  <select id="filter-work-status" class="input-select" data-action="filter-work-status" style="font-size: 12px; padding: 4px 8px;">
                    <option value="ALL" ${activeStatus === 'ALL' ? 'selected' : ''}>Tous les statuts</option>
                    <option value="Open" ${activeStatus === 'Open' ? 'selected' : ''}>Open (Ouvert)</option>
                    <option value="In progress" ${activeStatus === 'In progress' ? 'selected' : ''}>In progress (En cours)</option>
                    <option value="Closed" ${activeStatus === 'Closed' ? 'selected' : ''}>Closed (Clôturé)</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Work Headers List -->
            ${filteredWorks.length === 0 ? `
              <div style="padding: 24px; text-align: center; color: var(--text-muted); font-style: italic; background-color: var(--bg-surface-subtle); border-radius: var(--radius-sm);">
                Aucun travail ne correspond aux filtres. Réceptionnez une commande d'achat ou lancez une commande client pour générer des travaux.
              </div>
            ` : `
              <div style="display: flex; flex-direction: column; gap: 16px;">
                ${filteredWorks.map(w => {
                  let statusBadgeClass = "badge-work-open";
                  if (w.status === "In progress") statusBadgeClass = "badge-work-inprogress";
                  else if (w.status === "Closed") statusBadgeClass = "badge-work-closed";

                  const template = (state.workTemplates || []).find(t => t.id === w.templateId);

                  return `
                    <div class="work-header-card">
                      <div class="work-header-head">
                        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px;">
                          <span style="font-size: 15px; font-weight: 900; letter-spacing: -0.2px;">${w.id}</span>
                          <span class="badge badge-neutral">${w.orderType === 'PO' ? 'Achat (PO)' : (w.orderType === 'SO' ? 'Vente (SO)' : w.orderType)}</span>
                          <span style="font-size: 12px; color: var(--text-muted);">Réf : <strong>${w.ref}</strong></span>
                          <span style="font-size: 12px; color: var(--text-muted);">Modèle : <strong>${template ? template.name : w.templateId}</strong></span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                          <span style="font-size: 12px; color: var(--text-muted);">${w.warehouse}</span>
                          <span class="badge ${statusBadgeClass}">${w.status}</span>
                        </div>
                      </div>

                      <div class="table-container" style="border: none; border-radius: 0;">
                        <table class="data-table">
                          <thead>
                            <tr>
                              <th style="width: 50px;">Ligne</th>
                              <th style="width: 100px;">Action</th>
                              <th>Article (SKU)</th>
                              <th style="text-align: right; width: 70px;">Qté</th>
                              <th>Plaque (LP)</th>
                              <th>Emplacement</th>
                              <th style="width: 90px;">Statut</th>
                              <th style="text-align: right; width: 170px;">Action opérateur</th>
                            </tr>
                          </thead>
                          <tbody>
                            ${w.lines.map(line => {
                              const it = state.items.find(i => i.sku === line.sku);
                              const isPick = line.workType === "Pick";
                              const typeBadgeClass = isPick ? "badge-type-pick" : "badge-type-put";

                              // Check if line can be executed
                              let canExecute = false;
                              let disabledReason = "";
                              if (line.status === "Closed") {
                                canExecute = false;
                                disabledReason = "Terminé";
                              } else if (isPick) {
                                canExecute = true;
                              } else {
                                // Put line: check if paired pick is closed
                                const pairedPick = w.lines.find(l => l.lineNum === line.lineNum - 1 && l.workType === "Pick");
                                if (pairedPick && pairedPick.status === "Closed") {
                                  canExecute = true;
                                } else {
                                  canExecute = false;
                                  disabledReason = "En attente du Pick";
                                }
                              }

                              return `
                                <tr>
                                  <td class="num" style="font-weight: 700; color: var(--text-muted);">${line.lineNum}</td>
                                  <td><span class="badge ${typeBadgeClass}">${line.workType}</span></td>
                                  <td>
                                    <strong>${line.sku}</strong>
                                    <span style="font-size: 11px; color: var(--text-muted); margin-left: 4px;">${it ? it.name : ''}</span>
                                    ${line.directive ? `
                                      <div style="font-size: 10px; color: var(--text-muted); margin-top: 2px;">
                                        ${getIcon("target")} <span style="font-style: italic;">${line.directive}</span>
                                      </div>
                                    ` : ''}
                                  </td>
                                  <td class="num" style="text-align: right; font-weight: 800;">${line.qty}</td>
                                  <td><span class="badge badge-lp">${line.licensePlate || 'N/A'}</span></td>
                                  <td>
                                    ${isPick ? `
                                      <span class="badge badge-neutral">${line.from}</span>
                                    ` : `
                                      ${line.to ? `<span class="badge badge-primary">${line.to}</span>` : `
                                        <select class="input-select" id="work-dest-${w.id}-${line.lineNum}" style="font-size: 11px; padding: 3px 6px;">
                                          ${state.locations.filter(l => !l.isDock).map(loc => `
                                            <option value="${loc.code}">${loc.code} (Zone ${loc.zone})</option>
                                          `).join('')}
                                        </select>
                                      `}
                                    `}
                                  </td>
                                  <td>
                                    <span class="badge ${line.status === 'Closed' ? 'badge-work-closed' : 'badge-work-open'}">${line.status}</span>
                                  </td>
                                  <td style="text-align: right;">
                                    ${line.status === "Closed" ? `
                                      <span style="font-size: 11px; color: var(--text-muted); font-weight: 600;">Validé ${getIcon('check')}</span>
                                    ` : (canExecute ? `
                                      <button class="btn btn-primary btn-sm" 
                                              data-action="${isPick ? 'execute-work-pick' : 'execute-work-put'}" 
                                              data-work-id="${w.id}" 
                                              data-line-num="${line.lineNum}">
                                        ${isPick ? 'Prendre (Pick) →' : 'Déposer (Put) →'}
                                      </button>
                                    ` : `
                                      <span style="font-size: 11px; color: var(--text-subtle); font-style: italic;">${disabledReason}</span>
                                    `)}
                                  </td>
                                </tr>
                              `;
                            }).join('')}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `}
          </div>
        </div>
      `;
    }

    // 5. Stock View (D365 On-hand by Dimensions: Warehouse x Location x License Plate x Batch x Status)
    function renderStockView(state, uiState) {
      const embedded = uiState?.activeTab === "erp";
      const activeWh = embedded ? uiState.activeWarehouse : uiState?.stockFilterWarehouse || "ALL";
      const activeStatus = (uiState && uiState.stockFilterStatus) || "ALL";

      // Filter stock rows
      const filteredStock = state.stock.filter(s => {
        if (activeWh !== "ALL" && s.warehouse !== activeWh) return false;
        if (activeStatus !== "ALL" && s.status !== activeStatus) return false;
        return true;
      });

      // KPI metrics
      const totalPhysical = filteredStock.reduce((sum, s) => sum + s.qty, 0);
      const totalReserved = filteredStock.reduce((sum, s) => sum + (s.reservedQty || 0), 0);
      const totalAvailable = filteredStock.reduce((sum, s) => sum + (s.status === "Disponible" ? Math.max(0, s.qty - (s.reservedQty || 0)) : 0), 0);
      const totalBlocked = filteredStock.reduce((sum, s) => sum + (s.status !== "Disponible" ? s.qty : 0), 0);
      const distinctLPs = new Set(filteredStock.map(s => s.licensePlate)).size;

      return `
        <!-- KPI Summary Cards -->
        <div class="stock-kpis" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-bottom: 20px;">
          <div class="card" style="padding: 12px 16px; margin: 0; background-color: var(--pastel-yellow);">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--text-muted);">${getIcon("box")} Stock Physique Total</div>
            <div class="num" style="font-size: 24px; font-weight: 900; color: #713f12;">${totalPhysical} <span style="font-size: 13px; font-weight: 700;">unités</span></div>
          </div>
          <div class="card" style="padding: 12px 16px; margin: 0; background-color: var(--pastel-mint);">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #14532d;">${getIcon("check-circle")} Disponible à la vente</div>
            <div class="num" style="font-size: 24px; font-weight: 900; color: #14532d;">${totalAvailable} <span style="font-size: 13px; font-weight: 700;">unités</span></div>
          </div>
          <div class="card" style="padding: 12px 16px; margin: 0; background-color: var(--pastel-blue);">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #0c4a6e;">${getIcon("clipboard")} Réservé (Commandes)</div>
            <div class="num" style="font-size: 24px; font-weight: 900; color: #0c4a6e;">${totalReserved} <span style="font-size: 13px; font-weight: 700;">unités</span></div>
          </div>
          <div class="card" style="padding: 12px 16px; margin: 0; background-color: var(--pastel-coral);">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #881337;">${getIcon("alert")} Bloqué / Contrôle</div>
            <div class="num" style="font-size: 24px; font-weight: 900; color: #881337;">${totalBlocked} <span style="font-size: 13px; font-weight: 700;">unités</span></div>
          </div>
          <div class="card" style="padding: 12px 16px; margin: 0; background-color: var(--pastel-lavender);">
            <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #4c1d95;">${getIcon("package")} Plaques (LP) Actives</div>
            <div class="num" style="font-size: 24px; font-weight: 900; color: #4c1d95;">${distinctLPs} <span style="font-size: 13px; font-weight: 700;">palettes</span></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <span class="card-title">${getIcon("box")} Stock disponible par dimensions D365</span>
            <div>
              <button class="btn btn-danger btn-sm" data-action="reset-demo" title="Réinitialiser les données de l'entrepôt à l'état initial">
                ${getIcon("alert")} Réinitialiser les données de démo
              </button>
            </div>
          </div>
          <div class="card-body">
            <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 14px;">
              Dans Dynamics 365, le stock disponible (On-hand) est suivi selon 7 dimensions clés : <strong>Article × Site × Entrepôt × Emplacement × License Plate (LP) × Lot × Statut d'inventaire</strong>.
            </p>

            <!-- Filter Controls -->
            <div style="background-color: var(--bg-surface-subtle); border: 2px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px 14px; margin-bottom: 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;">
              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px;">
                ${embedded ? "" : `<div style="display: flex; align-items: center; gap: 8px;">
                  <label for="filter-stock-wh" style="font-weight: 700; font-size: 12px;">Entrepôt :</label>
                  <select id="filter-stock-wh" class="input-select" data-action="filter-stock-wh" style="font-size: 12px; padding: 4px 8px;">
                    <option value="ALL" ${activeWh === 'ALL' ? 'selected' : ''}>Tous les entrepôts</option>
                    ${(state.warehouse ? [state.warehouse] : ["WH-MAIN","WH-RETAIL"]).map(code =>
                      `<option value="${warehouseHTML(code)}" ${activeWh === code ? "selected" : ""}>${warehouseHTML(code)}</option>`).join("")}
                  </select>
                </div>`}
                <div style="display: flex; align-items: center; gap: 8px;">
                  <label for="filter-stock-status" style="font-weight: 700; font-size: 12px;">Statut d'inventaire :</label>
                  <select id="filter-stock-status" class="input-select" data-action="filter-stock-status" style="font-size: 12px; padding: 4px 8px;">
                    <option value="ALL" ${activeStatus === 'ALL' ? 'selected' : ''}>Tous les statuts</option>
                    <option value="Disponible" ${activeStatus === 'Disponible' ? 'selected' : ''}>Disponible (Réservable)</option>
                    <option value="Bloqué" ${activeStatus === 'Bloqué' ? 'selected' : ''}>Bloqué (Qualité)</option>
                    <option value="Quarantaine" ${activeStatus === 'Quarantaine' ? 'selected' : ''}>Quarantaine</option>
                  </select>
                </div>
              </div>
              <div style="font-size: 12px; color: var(--text-muted); font-weight: 700;">
                Lignes affichées : <strong>${filteredStock.length}</strong>
              </div>
            </div>

            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Entrepôt</th>
                    <th>Emplacement</th>
                    <th>Plaque (License Plate)</th>
                    <th>Article (SKU)</th>
                    <th>Lot & DLUO (FEFO)</th>
                    <th>Statut</th>
                    <th style="text-align: right;">Physique</th>
                    <th style="text-align: right;">Réservé</th>
                    <th style="text-align: right;">Disponible</th>
                    <th style="text-align: center;">Action Statut</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredStock.length === 0 ? `
                    <tr>
                      <td colspan="10" style="text-align: center; color: var(--text-muted); padding: 24px; font-style: italic;">
                        Aucun stock ne correspond aux filtres sélectionnés.
                      </td>
                    </tr>
                  ` : filteredStock.map(s => {
                    const it = state.items.find(i => i.sku === s.sku);
                    const loc = state.locations.find(l => l.code === s.location);
                    const avail = s.status === "Disponible" ? Math.max(0, s.qty - (s.reservedQty || 0)) : 0;
                    const statusClass = s.status === "Disponible" ? "badge-status-disponible" : (s.status === "Bloqué" ? "badge-status-bloque" : "badge-status-quarantaine");
                    return `
                      <tr>
                        <td><span class="badge badge-neutral">${s.warehouse || 'WH-MAIN'}</span></td>
                        <td>
                          <strong>${s.location}</strong>
                          <div style="font-size: 10.5px; color: var(--text-muted);">${loc ? loc.type + ' / ' + loc.zone : ''}</div>
                        </td>
                        <td><span class="badge badge-lp">${s.licensePlate || 'N/A'}</span></td>
                        <td>
                          <strong>${s.sku}</strong>
                          <div style="font-size: 11px; color: var(--text-muted);">${it ? it.name : ''}</div>
                        </td>
                        <td>
                          ${s.batch ? `
                            <span class="badge badge-batch">${s.batch}</span>
                            <div style="font-size: 10px; color: var(--text-muted);">DLUO: ${s.expDate || '-'}</div>
                          ` : `<span style="color: var(--text-muted); font-size: 11px;">Sans lot</span>`}
                        </td>
                        <td><span class="badge ${statusClass}">${s.status || 'Disponible'}</span></td>
                        <td class="num" style="text-align: right; font-weight: 700;">${s.qty}</td>
                        <td class="num" style="text-align: right; color: var(--text-muted);">${s.reservedQty || 0}</td>
                        <td class="num" style="text-align: right; font-weight: 900; color: ${avail > 0 ? '#14532d' : '#881337'};">${avail}</td>
                        <td style="text-align: center;">
                          <button class="btn btn-secondary btn-sm" 
                                  style="padding: 3px 8px; font-size: 11px;"
                                  data-action="toggle-lp-status" 
                                  data-lp="${s.licensePlate}" 
                                  data-current-status="${s.status || 'Disponible'}"
                                  title="Basculer le statut d'inventaire de cette plaque">
                            ${s.status === 'Disponible' ? 'Bloquer' : 'Débloquer'}
                          </button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    // 6. Inventaire View (Cycle Counting - Bonus Lesson 8)
    function renderInventaireView(state, uiState) {
      const selectedLocCode = uiState.selectedCountLoc || "A-01-01";
      const selectedLoc = state.locations.find(l => l.code === selectedLocCode) || state.locations[0];
      const itemsInLoc = state.stock.filter(s => s.location === selectedLoc.code);

      return `
        <div class="card">
          <div class="card-header">
            <span class="card-title">${getIcon("clipboard")} Inventaire tournant (Cycle Counting)</span>
          </div>
          <div class="card-body">
            <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">
              L'inventaire tournant consiste à compter un emplacement ciblé pour corriger les écarts éventuels sans interrompre l'activité de l'entrepôt.
            </p>

            <div style="background-color: var(--bg-surface-subtle); padding: 14px; border-radius: var(--radius-md); margin-bottom: 20px; display: flex; flex-wrap: wrap; align-items: center; gap: 16px;">
              <label for="select-count-loc" style="font-weight: 600; font-size: 13px;">Sélectionner un emplacement à compter :</label>
              <select id="select-count-loc" class="input-select" data-action="change-count-loc" aria-label="Sélectionner l'emplacement">
                ${state.locations.filter(l => !l.isDock).map(loc => `
                  <option value="${loc.code}" ${loc.code === selectedLoc.code ? 'selected' : ''}>
                    ${loc.code} (Zone ${loc.zone} - Capacité : ${loc.capacity})
                  </option>
                `).join('')}
              </select>
            </div>

            <div style="margin-bottom: 24px;">
              <h3 style="font-size: 14px; font-weight: 600; margin-bottom: 10px;">Articles présents dans ${selectedLoc.code} selon le système</h3>
              ${itemsInLoc.length === 0 ? `
                <div style="padding: 16px; background-color: var(--bg-surface-subtle); border-radius: var(--radius-sm); color: var(--text-muted); font-style: italic;">
                  Aucun article enregistré dans ${selectedLoc.code} selon le système. Vous pouvez déclarer une découverte de produit ci-dessous.
                </div>
              ` : `
                <div class="table-container">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>SKU</th>
                        <th>Désignation article</th>
                        <th style="text-align: right;">Stock système</th>
                        <th style="text-align: right; width: 140px;">Comptage physique réel</th>
                        <th style="text-align: right;">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${itemsInLoc.map(s => {
                        const it = state.items.find(i => i.sku === s.sku);
                        return `
                          <tr>
                            <td><strong>${s.sku}</strong></td>
                            <td>${it ? it.name : ''}</td>
                            <td class="num" style="text-align: right; font-weight: 600;">${s.qty}</td>
                            <td style="text-align: right;">
                              <input type="number" 
                                     id="count-input-${s.sku}" 
                                     class="input-text input-number num" 
                                     min="0" 
                                     value="${s.qty}"
                                     aria-label="Comptage pour ${s.sku}">
                            </td>
                            <td style="text-align: right;">
                              <button class="btn btn-primary btn-sm" 
                                      data-action="submit-count" 
                                      data-loc="${selectedLoc.code}" 
                                      data-sku="${s.sku}">
                                Valider l'ajustement
                              </button>
                            </td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                </div>
              `}
            </div>

            <!-- Add SKU not in system (discovery) -->
            <div style="border-top: 1px solid var(--border-color); padding-top: 16px;">
              <h4 style="font-size: 13px; font-weight: 600; margin-bottom: 8px;">Déclarer un autre article dans cet emplacement</h4>
              <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
                <select id="new-sku-select" class="input-select" aria-label="Choisir un SKU">
                  ${state.items.filter(i => !itemsInLoc.some(s => s.sku === i.sku)).map(i => `
                    <option value="${i.sku}">${i.sku} — ${i.name}</option>
                  `).join('')}
                </select>
                <input type="number" id="new-sku-qty" class="input-text input-number num" min="1" value="10" placeholder="Quantité" aria-label="Quantité comptée">
                <button class="btn btn-secondary btn-sm" data-action="submit-new-count" data-loc="${selectedLoc.code}">
                  Enregistrer découverte
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // 7. Configuration View (D365 Setup: Location Directives, Profiles, Zones, Work Templates)
    function renderConfigView(state, uiState) {
      const activeTab = (uiState && uiState.configSubTab) || "directives";
      const directives = (state.locationDirectives || []).filter(d => uiState?.activeTab !== "erp" ||
        d.warehouse === "ALL" || d.warehouse === uiState.activeWarehouse);

      return `
        <div class="card">
          <div class="card-header">
            <span class="card-title">${getIcon("settings")} Configuration Entrepôt WMS (D365 SCM Setup)</span>
          </div>
          <div class="card-body">
            <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 14px;">
              Configurez le paramétrage logistique de Dynamics 365 : les <strong>Directives d'emplacement (Location Directives)</strong> dictent où ranger ou prélever la marchandise, tandis que les <strong>Profils</strong> et <strong>Zones</strong> encadrent les capacités et contraintes physiques.
            </p>

            <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; border-bottom: 2px solid var(--border-color); padding-bottom: 8px;">
              <button class="btn ${activeTab === "acceptance" ? "btn-primary" : "btn-secondary"} btn-sm" data-action="config-subtab" data-subtab="acceptance">Acceptance Tests</button>
              ${state.entity === "FR02" ? `<button class="btn ${activeTab === "layout" ? "btn-primary" : "btn-secondary"} btn-sm" data-action="config-subtab" data-subtab="layout">${stockroomLanguage === "ru" ? "Схема хранения" : "Plan de stockage"}</button>` : ""}
              <button class="btn ${activeTab === 'directives' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="config-subtab" data-subtab="directives">
                Directives d'emplacement (${directives.length})
              </button>
              <button class="btn ${activeTab === 'templates' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="config-subtab" data-subtab="templates">
                Modèles de travail (${(state.workTemplates || []).length})
              </button>
              <button class="btn ${activeTab === 'profiles' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="config-subtab" data-subtab="profiles">
                Profils d'emplacement (${companyProfiles(state).length})
              </button>
              <button class="btn ${activeTab === 'zones' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="config-subtab" data-subtab="zones">
                Zones & Groupes (${companyZones(state).length})
              </button>
            </div>

            ${activeTab === "acceptance" ? renderAcceptance(state,uiState) : ""}
            ${activeTab === "layout" && state.entity === "FR02" ? renderLayout(state) : ""}
            ${activeTab === 'directives' ? `
              <div>
                <div style="margin-bottom: 12px;">
                  <h3 style="font-size: 14px; font-weight: 800; text-transform: uppercase;">Directives d'emplacement (Location Directives)</h3>
                  <div style="font-size: 12px; color: var(--text-muted);">
                    Règles exécutées par ordre de séquence croissante. Vous pouvez modifier la priorité (Monter/Descendre) pour changer où va le rangement !
                  </div>
                </div>

                <div class="table-container">
                  <table class="data-table directive-table">
                    <thead>
                      <tr>
                        <th style="width: 70px;">Séquence</th>
                        <th style="width: 100px;">ID</th>
                        <th>Nom de la directive</th>
                        <th style="width: 90px;">Type</th>
                        <th style="width: 90px;">Flux</th>
                        <th>Zone cible</th>
                        <th>Stratégie</th>
                        <th>Explication générée</th>
                        <th style="text-align: right; width: 140px;">Priorité</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${!directives.length ? `<tr><td colspan="9">${stockroomLanguage === "ru" ? "Для этого склада нет явных директив. При размещении используется зона товара." : "Aucune directive explicite pour cet entrepôt. Le rangement utilise la zone de l’article."}</td></tr>` : ""}
                      ${directives.sort((a, b) => a.sequence - b.sequence).map(d => {
                        const group = getLocationDirectives(state, d.orderType, d.workType, d.warehouse);
                        const index = group.indexOf(d);
                        return `
                        <tr>
                          <td class="num" style="font-weight: 900; font-size: 13px; color: var(--primary);">${d.sequence}</td>
                          <td><strong>${d.id}</strong></td>
                          <td>${d.name}</td>
                          <td><span class="badge ${d.workType === 'Put' ? 'badge-type-put' : 'badge-type-pick'}">${d.workType}</span></td>
                          <td><span class="badge badge-neutral">${d.orderType}</span></td>
                          <td><span class="badge badge-primary">${d.targetZone}</span></td>
                          <td style="font-size: 11px; font-weight: 600;">${d.strategy}</td>
                          <td style="font-size: 11px; color: var(--text-muted); font-style: italic;">${d.description}</td>
                          <td style="text-align: right;">
                            <div style="display: inline-flex; gap: 4px;">
                              <button class="btn btn-secondary btn-sm" 
                                      style="padding: 2px 6px; font-size: 10px;"
                                      data-action="move-directive-up" 
                                      data-directive-id="${d.id}"
                                      ${index <= 0 ? 'disabled' : ''}
                                      title="Augmenter la priorité">
                                ▲ Haut
                              </button>
                              <button class="btn btn-secondary btn-sm" 
                                      style="padding: 2px 6px; font-size: 10px;"
                                      data-action="move-directive-down" 
                                      data-directive-id="${d.id}"
                                      ${index >= group.length - 1 ? 'disabled' : ''}
                                      title="Diminuer la priorité">
                                ▼ Bas
                              </button>
                            </div>
                          </td>
                        </tr>
                      `;
                      }).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            ` : ''}

            ${activeTab === 'templates' ? `
              <div>
                <h3 style="font-size: 14px; font-weight: 800; text-transform: uppercase; margin-bottom: 12px;">Modèles de travail (Work Templates)</h3>
                <div class="table-container">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>ID Modèle</th>
                        <th>Nom du modèle</th>
                        <th>Type d'ordre</th>
                        <th>Étapes configurées</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${(state.workTemplates || []).map(wt => `
                        <tr>
                          <td><strong>${wt.id}</strong></td>
                          <td>${wt.name}</td>
                          <td><span class="badge badge-neutral">${wt.orderType}</span></td>
                          <td>
                            ${wt.steps.map(s => `<span class="badge ${s === 'Pick' ? 'badge-type-pick' : 'badge-type-put'}" style="margin-right: 4px;">${s}</span>`).join(' → ')}
                          </td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            ` : ''}

            ${activeTab === 'profiles' ? `
              <div>
                <h3 style="font-size: 14px; font-weight: 800; text-transform: uppercase; margin-bottom: 12px;">Profils d'emplacement (Location Profiles)</h3>
                <div class="table-container">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>ID Profil</th>
                        <th>Désignation</th>
                        <th>Articles mélangés</th>
                        <th>Plaque LP requise</th>
                        <th>Méthode de capacité</th>
                        <th style="text-align: right;">Capacité max</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${companyProfiles(state).map(lp => `
                        <tr>
                          <td><strong>${lp.id}</strong></td>
                          <td>${lp.name}</td>
                          <td>${lp.allowMixedItems ? '<span class="badge badge-success">Oui</span>' : '<span class="badge badge-warning">Non</span>'}</td>
                          <td>${lp.requireLP ? '<span class="badge badge-primary">Oui (LP)</span>' : '<span class="badge badge-neutral">Non</span>'}</td>
                          <td>${lp.capacityType}</td>
                          <td class="num" style="text-align: right; font-weight: 700;">${lp.maxCapacity || 'Illimité'}</td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            ` : ''}

            ${activeTab === 'zones' ? `
              <div>
                <h3 style="font-size: 14px; font-weight: 800; text-transform: uppercase; margin-bottom: 12px;">Zones et Groupes de zones</h3>
                <div class="table-container">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Code Zone</th>
                        <th>Nom de la zone</th>
                        <th>Groupe de zones</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${companyZones(state).map(z => `
                        <tr>
                          <td><strong>${z.id}</strong></td>
                          <td>${z.name}</td>
                          <td><span class="badge badge-neutral">${z.group}</span></td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }

    // Main App Renderer
    function renderApp() {
      // Preserve active input focus & cursor if possible
      const activeEl = document.activeElement;
      const activeId = activeEl ? activeEl.id : null;
      const selStart = (activeEl && ('selectionStart' in activeEl)) ? activeEl.selectionStart : null;
      const selEnd = (activeEl && ('selectionEnd' in activeEl)) ? activeEl.selectionEnd : null;
      const scrollY = window.scrollY;

      // Update Header Tab Badges
      const totalLessons = TRAINING_LESSONS.length;
      let completedLessons = 0;
      TRAINING_LESSONS.forEach(l => {
        const mDone = !!trainingState.completedMissions[l.id];
        const qDone = trainingState.answeredQuestions[l.id] && trainingState.answeredQuestions[l.id].isCorrect;
        if (mDone && qDone) completedLessons++;
      });
      const badgeTraining = document.getElementById("badge-training-progress");
      if (badgeTraining) badgeTraining.textContent = `${completedLessons}/${totalLessons}`;

      const openPutaways = warehouseState.tasks.filter(t => t.type === "putaway" && !t.done).length;
      const badgeRec = document.getElementById("badge-reception-count");
      if (badgeRec) badgeRec.textContent = openPutaways;

      const openPicks = warehouseState.tasks.filter(t => t.type === "pick" && !t.done).length;
      const badgeExp = document.getElementById("badge-expedition-count");
      if (badgeExp) badgeExp.textContent = openPicks;

      const openWorks = (warehouseState.works || []).filter(w => w.status !== "Closed").length;
      const badgeTravaux = document.getElementById("badge-travaux-count");
      if (badgeTravaux) badgeTravaux.textContent = openWorks;

      // Update Nav Tabs Active State
      document.querySelectorAll(".nav-tab-btn").forEach(btn => {
        const tab = btn.getAttribute("data-tab");
        if (tab === uiState.activeTab) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      });

      // Render Active View
      const appContainer = document.getElementById("app");
      let viewHtml = renderAlertBanner(uiState);
      const setupNeeded = entity === "FR02" && !warehouseState.warehouse;
      const courseOnly = entity === "FR02" && ["formation","warehouse-3d"].includes(uiState.activeTab);
      if (entity === "FR01") viewHtml += renderStockroomTeacherScreenHelp(uiState.activeTab);
      if (setupNeeded) viewHtml += renderCompanySetup();
      else if (courseOnly) {
        viewHtml += `<section class="company-setup"><h2>FR01 · Maison Lumière</h2>
          <p>${stockroomLanguage === "ru" ? "Уроки и 3D-упражнения используют демонстрационный склад FR01. Выберите FR01 в шапке для продолжения." : "Les leçons et exercices 3D utilisent le site de démonstration FR01. Sélectionnez FR01 dans l’en-tête pour continuer."}</p>
          <button class="btn btn-primary" data-action="nav-tab" data-tab="erp">ERP · FR02</button></section>`;
      } else

      switch (uiState.activeTab) {
        case "erp":
          viewHtml += renderERP(warehouseState, uiState);
          break;
        case "formation":
          viewHtml += renderTrainingView(warehouseState, trainingState, uiState);
          break;
        case "warehouse-3d":
          viewHtml += renderWarehouse3DView(warehouseState, uiState);
          break;
        case "dashboard":
          viewHtml += renderDashboardView(warehouseState);
          break;
        case "reception":
          viewHtml += renderReceptionView(warehouseState);
          break;
        case "expedition":
          viewHtml += renderExpeditionView(warehouseState, uiState);
          break;
        case "travaux":
          viewHtml += renderTravauxView(warehouseState, uiState);
          break;
        case "stock":
          viewHtml += `<div class="wms-panel">${renderStockView(warehouseState, uiState)}</div>`;
          break;
        case "config":
          viewHtml += `<div class="wms-panel">${renderConfigView(warehouseState, uiState)}</div>`;
          break;
        case "inventaire":
          viewHtml += renderInventaireView(warehouseState, uiState);
          break;
        default:
          viewHtml += renderTrainingView(warehouseState, trainingState, uiState);
      }

      if (appContainer) {
        const sceneContainer = document.getElementById("warehouse-3d-scene");
        appContainer.innerHTML = viewHtml;
        if (!(uiState.activeTab==="erp" && uiState.professional)) localizeStockroomView(appContainer);
        if (uiState.activeTab === "warehouse-3d" && entity === "FR01") {
          if (sceneContainer?.hasAttribute?.("data-erp-scene")) unmountWarehouse3DScene();
          else if (sceneContainer) document.getElementById("warehouse-3d-scene").replaceWith(sceneContainer);
          syncWarehouse3DScene(warehouseState, uiState, selectWarehouse3DLocation);
        } else if (uiState.activeTab === "erp" && uiState.erpMap && document.getElementById("erp-map-panel")) {
          const fresh = document.getElementById("warehouse-3d-scene");
          const key = JSON.stringify(erpProcess(warehouseState,uiState).view.locations.map(l=>l.code));
          if (sceneContainer?.dataset?.layoutKey === key) fresh.replaceWith(sceneContainer);
          else {
            unmountWarehouse3DScene();
            fresh.dataset.layoutKey = key;
          }
          syncERPMap(warehouseState,uiState);
        } else {
          unmountWarehouse3DScene();
        }
      }

      // Sync active warehouse select in header if present
      const whSelect = document.getElementById("select-active-warehouse");
      document.getElementById("entity-select").value = entity;
      if (entity === "FR02") {
        document.getElementById("company-site").textContent = warehouseState.site || "—";
        whSelect.replaceChildren(new Option(warehouseState.warehouse || "—",warehouseState.warehouse || ""));
        whSelect.disabled = true;
      }
      if (whSelect && whSelect.value !== uiState.activeWarehouse) {
        whSelect.value = uiState.activeWarehouse;
      }
      localizeStockroomHeader();

      // Restore Focus & Scroll
      if (activeId) {
        const el = document.getElementById(activeId);
        if (el) {
          el.focus();
          if (selStart !== null && 'setSelectionRange' in el) {
            try { el.setSelectionRange(selStart, selEnd); } catch(e) {}
          }
        }
      }
      window.scrollTo(0, scrollY);
    }


    /* ==========================================================================
       SECTION 5: EVENTS & STATE PERSISTENCE
       ========================================================================== */
    const entity = new URL(window.location.href).searchParams.get("entity") === "FR02" ? "FR02" : "FR01";
    const STORAGE_KEY_WAREHOUSE = companyKey("stockroom_warehouse_v1",entity);
    const STORAGE_KEY_TRAINING = companyKey("stockroom_training_v1",entity);
    const STORAGE_KEY_TEXT_SCALE = "stockroom_text_scale_v1";
    const WAREHOUSE_3D_HASH = "#entrepot-3d";

    let warehouseState = createFreshWarehouseState();
    let trainingState = createFreshTrainingState();
    let uiState = {
      entity,
      activeTab: "formation",
      professional: workspacePreference("professional",false)===true,
      activeWarehouse: "WH-MAIN",
      warehouse3DLocation: null,
      warehouseExercise: 0,
      warehouseWorkId: null,
      warehouseFeedback: null,
      workFilterType: "ALL",
      workFilterStatus: "ALL",
      stockFilterWarehouse: "ALL",
      stockFilterStatus: "ALL",
      banner: null, // { type: 'danger'|'success'|'info', message: '' }
      selectedCountLoc: "A-01-01",
      expedSubTab: "waves",
      configSubTab: entity === "FR02" ? "layout" : "directives",
      mobileMenuOpen: false
    };

    function toggleMobileMenu() {
      uiState.mobileMenuOpen = !uiState.mobileMenuOpen;
      applyMobileMenuState();
    }

    function closeMobileMenu() {
      if (uiState.mobileMenuOpen) {
        uiState.mobileMenuOpen = false;
        applyMobileMenuState();
      }
    }

    function applyMobileMenuState() {
      const navContainer = document.querySelector(".nav-bar-container");
      const backdrop = document.getElementById("menu-backdrop");
      const btn = document.getElementById("btn-hamburger");
      const iconMenu = btn ? btn.querySelector(".icon-hamburger") : null;
      const iconClose = btn ? btn.querySelector(".icon-close") : null;
      const label = btn ? btn.querySelector(".hamburger-label") : null;

      if (navContainer) {
        if (uiState.mobileMenuOpen) {
          navContainer.classList.add("menu-open");
        } else {
          navContainer.classList.remove("menu-open");
        }
      }

      if (backdrop) {
        if (uiState.mobileMenuOpen) {
          backdrop.classList.add("menu-open");
        } else {
          backdrop.classList.remove("menu-open");
        }
      }

      if (btn) {
        btn.setAttribute("aria-expanded", String(uiState.mobileMenuOpen));
        if (iconMenu && iconClose) {
          iconMenu.style.display = uiState.mobileMenuOpen ? "none" : "inline-block";
          iconClose.style.display = uiState.mobileMenuOpen ? "inline-block" : "none";
        }
        if (label) {
          label.textContent = uiState.mobileMenuOpen ? "Fermer" : "Menu";
          localizeStockroomView(label);
        }
      }
    }

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY_WAREHOUSE, JSON.stringify(warehouseState));
      } catch (e) {
        console.warn("Stockage warehouseState impossible :", e);
      }
      try {
        localStorage.setItem(STORAGE_KEY_TRAINING, JSON.stringify(trainingState));
      } catch (e) {
        console.warn("Stockage trainingState impossible :", e);
      }
    }

    function checkTrainingMissions() {
      if (entity === "FR02") return;
      let changed = false;
      if (uiState.activeTab === "stock" || (uiState.activeTab === "erp" && uiState.erpModule === "stock")) {
        trainingState.visitedStockTab = true;
      }
      TRAINING_LESSONS.forEach(lesson => {
        if (!trainingState.completedMissions[lesson.id]) {
          if (lesson.checkCompleted(warehouseState, trainingState, uiState)) {
            trainingState.completedMissions[lesson.id] = true;
            changed = true;
          }
        }
      });
      if (changed) {
        saveState();
      }
    }

    function showBanner(type, message) {
      uiState.banner = { type, message };
    }

    function clearBanner() {
      uiState.banner = null;
    }

    function selectWarehouse3DLocation(code) {
      uiState.warehouse3DLocation = code;
      renderApp();
    }

    function selectWarehouseExercise(exercise) {
      uiState.warehouseExercise = exercise;
      uiState.warehouseWorkId = null;
      uiState.warehouse3DLocation = null;
      uiState.warehousePutLocation = null;
      uiState.warehouseFeedback = null;
    }

    function warehouseLessonHref(exercise) {
      return WAREHOUSE_3D_HASH + (exercise ? `/${exercise}` : "");
    }

    function isWarehouseHash(hash) {
      return hash === WAREHOUSE_3D_HASH || hash.startsWith(`${WAREHOUSE_3D_HASH}/`);
    }

    function saveAppHistory(push) {
      const url = new URL(window.location.href);
      if (uiState.activeTab === "warehouse-3d") url.hash = warehouseLessonHref(uiState.warehouseExercise);
      else if (isWarehouseHash(url.hash)) url.hash = "";
      const state = {
        ...window.history.state,
        stockroomTab: uiState.activeTab,
        erpPage: uiState.activeTab==="erp" ? {erpModule:uiState.erpModule,erpRecord:uiState.erpRecord,configSubTab:uiState.configSubTab} : null,
        stockroomExercise: uiState.activeTab === "warehouse-3d" ? uiState.warehouseExercise : 0
      };
      if (push) window.history.pushState(state, "", url);
      else window.history.replaceState(state, "", url);
    }

    function readAppHistory() {
      const saved = window.history.state;
      const hash = window.location.hash;
      if (isWarehouseHash(hash)) {
        const exercise = hash === WAREHOUSE_3D_HASH ? saved?.stockroomExercise : Number(hash.slice(WAREHOUSE_3D_HASH.length + 1));
        return { tab: "warehouse-3d", exercise: TRAINING_LESSONS.some(lesson => lesson.id === exercise) ? exercise : 0 };
      }
      const tab = saved?.stockroomTab;
      return { tab: tab && tab !== "warehouse-3d" ? tab : "formation", exercise: 0 };
    }

    function openAppTab(tab, exercise) {
      const changed = uiState.activeTab !== tab;
      closeMobileMenu();
      clearBanner();
      uiState.activeTab = tab;
      if (exercise !== undefined) selectWarehouseExercise(exercise);
      saveAppHistory(changed);
      checkTrainingMissions();
      if (changed && tab === "warehouse-3d") window.scrollTo(0, 0);
      renderApp();
    }

    function restoreAppHistory() {
      const languageChanged = restoreStockroomLanguage();
      const { tab, exercise } = readAppHistory();
      if (tab==="erp" && window.history.state?.erpPage) {
        Object.assign(uiState,window.history.state.erpPage,{activeTab:tab,erpEditing:false,setupQuery:"",setupSelection:null});
        clearBanner();
        renderApp();
        return;
      }
      if (tab === uiState.activeTab && (tab !== "warehouse-3d" || exercise === uiState.warehouseExercise)) {
        if (languageChanged) renderApp();
        return;
      }
      closeMobileMenu();
      clearBanner();
      uiState.activeTab = tab;
      if (tab === "warehouse-3d") selectWarehouseExercise(exercise);
      checkTrainingMissions();
      renderApp();
    }

    window.addEventListener("popstate", restoreAppHistory);
    window.addEventListener("hashchange", restoreAppHistory);

    document.addEventListener("submit", event => {
      if (event.target.id === "terminal-scan") {
        event.preventDefault();
        const fields=Object.fromEntries(new FormData(event.target));
        const result=scanTerminal(warehouseState,uiState.activeWarehouse,fields);
        if (result.error) {
          event.target.querySelector("[role=alert]").textContent=stockroomText(result.error);
          return;
        }
        uiState.terminalOpen=fields.work;
        uiState.terminalWorker=fields.worker;
        erpLog(warehouseState,uiState,null,"Scan · "+fields.worker+" · #"+fields.line);
        clearBanner();
        checkTrainingMissions();
        saveState();
        renderApp();
        return;
      }
      if (event.target.id === "inventory-dimensions") {
        event.preventDefault();
        const fields = Object.fromEntries(new FormData(event.target));
        uiState.inventoryFields = Object.keys(inventoryFields).filter(k=>k==="sku" || fields[k]);
        if (fields.persist && !workspaceSave("dimensions."+entity,uiState.inventoryFields)) showBanner("danger","Cannot save dimensions.");
        renderApp();
        return;
      }
      if (["inventory-filter","setup-search","setup-record"].includes(event.target.id)) {
        event.preventDefault();
        const fields = Object.fromEntries(new FormData(event.target));
        clearBanner();
        if (event.target.id === "inventory-filter") {
          uiState.inventoryQuery = fields.query;
          uiState.stockFilterStatus = fields.status;
        } else if (event.target.id === "setup-search") {
          uiState.setupQuery = fields.query;
        } else if (createSetupRecord(warehouseState,setupPage(uiState),fields,uiState.activeWarehouse)) {
          uiState.registerEdit = null;
          uiState.setupSelection = null;
          uiState.setupQuery = "";
          saveState();
        } else {
          event.target.querySelector("[role=alert]").textContent = "Check ID, format and links. IDs must be unique. Existing locations must match the format.";
          return;
        }
        renderApp();
        return;
      }
      if (event.target.id === "new-sale") {
        event.preventDefault();
        const order=createCompanySale(warehouseState,Object.fromEntries(new FormData(event.target)));
        if (!order) {
          event.target.querySelector("[role=alert]").textContent="Check customer name and enter at least one positive quantity.";
          return;
        }
        uiState.erpModule="salesOrders";
        uiState.erpRecord=order.id;
        uiState.erpEditing=false;
        clearBanner();
        saveState();
        saveAppHistory(true);
        renderApp();
        return;
      }
      if (event.target.id === "new-item" || event.target.id === "new-order") {
        event.preventDefault();
        const form = event.target;
        const values = Object.fromEntries(new FormData(form));
        if (form.id === "new-item") {
          const draft = new FormData(document.getElementById("new-order"));
          const error = addLayoutEntry(warehouseState,"item",values);
          if (error) {
            form.querySelector("[role=alert]").textContent = error;
            return;
          }
          saveState();
          renderApp();
          const orderForm = document.getElementById("new-order");
          orderForm.closest("details").open = true;
          for (const [key,value] of draft) orderForm.elements.namedItem(key).value = value;
          orderForm.elements.namedItem("units-" + (warehouseState.items.length - 1)).focus();
        } else {
          const order = createCompanyOrder(warehouseState,values);
          if (!order) {
            form.querySelector("[role=alert]").textContent = labText("Vérifiez le fournisseur et saisissez au moins une quantité positive.","Проверьте название поставщика и укажите хотя бы одно положительное количество.");
            return;
          }
          uiState.erpRecord = order.id;
          uiState.erpModule = "purchaseOrders";
          uiState.erpEditing = false;
          clearBanner();
          saveState();
          renderApp();
        }
        return;
      }
      if (event.target.id === "incident-zone") {
        event.preventDefault();
        uiState.incidentZone = new FormData(event.target).get("zone");
        renderApp();
        return;
      }
      if (event.target.id === "acceptance") {
        event.preventDefault();
        const {sku,qty,expected} = Object.fromEntries(new FormData(event.target));
        const warehouse = uiState.activeWarehouse;
        const test = {sku,qty:Number(qty),expected,warehouse};
        if (!Number.isSafeInteger(test.qty) || test.qty < 1 || test.qty > 1000000 ||
            !warehouseState.items.some(i=>i.sku===sku) || !labExpectations(warehouseState,warehouse).has(expected)) return;
        uiState.labInput = test;
        clearBanner();
        if (event.submitter?.value === "save") {
          const list = warehouseState.acceptanceTests ||= [];
          if (!list.some(x=>x.warehouse===warehouse && x.sku===sku && x.qty===test.qty && x.expected===expected)) {
            list.push(test);
            saveState();
          }
          showBanner("success",labText("Test enregistré.","Тест сохранён."));
        }
        renderApp();
        return;
      }
      if (event.target.dataset?.layout) {
        event.preventDefault();
        const form = event.target;
        const values = Object.fromEntries(new FormData(form));
        const error = addLayoutEntry(warehouseState,form.dataset.layout,values);
        if (error) {
          form.querySelector("[role=alert]").textContent = error;
          return;
        }
        saveState();
        showBanner("success", (stockroomLanguage === "ru" ? "Добавлено · " : "Ajout · ") + warehouseHTML(values.code.trim().toUpperCase()));
        renderApp();
        return;
      }
      if (event.target.id === "company-setup") {
        event.preventDefault();
        if (entity !== "FR02" || warehouseState.warehouse) return;
        const values = Object.fromEntries(new FormData(event.target));
        for (const key of ["site","warehouse","location","sku"]) values[key] = values[key].trim().toUpperCase();
        values.capacity = Number(values.capacity);
        const configured = setupCompany(values);
        if (!configured) {
          event.target.parentElement.querySelector("[role=alert]").textContent =
            stockroomLanguage === "ru" ? "Проверьте коды. ALL, RECEPTION, EXPEDITION и STAGE зарезервированы." :
            "Vérifiez les codes. ALL, RECEPTION, EXPEDITION et STAGE sont réservés.";
          return;
        }
        warehouseState = configured;
        uiState.activeWarehouse = configured.warehouse;
        uiState.selectedCountLoc = values.location;
        uiState.erpModule = "purchaseOrders";
        uiState.erpRecord = "PO-2101";
        saveState();
        openAppTab("erp");
        return;
      }
      if (event.target.matches("#erp-edit, [data-erp-receive]")) {
        event.preventDefault();
        const form = event.target;
        let error;
        if (form.id === "erp-edit") {
          const values = Array.from(new FormData(form).values(), Number);
          if (!uiState.erpEditing || !updateERPQuantities(warehouseState, uiState, values)) {
            error = stockroomLanguage === "ru" ? "Проверьте количество и статус заказа." : "Vérifiez les quantités et le statut.";
          }
        } else {
          const line = Number(form.dataset.erpReceive);
          const fields=Object.fromEntries(new FormData(form));
          error = receive(warehouseState, uiState.erpRecord, line, fields.qty,fields).error;
        }
        const description = form.id === "erp-edit" ?
          (stockroomLanguage === "ru" ? "Количество изменено" : "Quantités modifiées") :
          (stockroomLanguage === "ru" ? "Принято" : "Réception") + " · " + form.querySelector("input").value + (form.querySelector("select")?.value==="box"?" BOX":"") + " · #" + (Number(form.dataset.erpReceive) + 1);
        erpLog(warehouseState, uiState, error, description);
        if (error) {
          showBanner("danger", error);
          saveState();
          if (form.id!=="erp-edit") {
            form.querySelector("[role=alert]").textContent=error;
            return;
          }
        } else {
          uiState.erpEditing = false;
          clearBanner();
          checkTrainingMissions();
          saveState();
        }
        renderApp();
        return;
      }
      const form = event.target.closest("[data-warehouse-command]");
      if (!form) return;
      event.preventDefault();
      const fields = new FormData(form);
      const value = name => String(fields.get(name) ?? "");
      const state = warehouseState;
      const warehouse = uiState.activeWarehouse;
      const command = form.dataset.warehouseCommand;
      let success = "Opération confirmée.";
      let result;
      let location;
      let marker;
      let route;
      switch (command) {
        case "receive": {
          const [id, line] = value("line").split("/");
          const orderLine = state.purchaseOrders.find(order => order.id === id)?.lines[Number(line)];
          const before = orderLine?.received || 0;
          result = receive(state, id, Number(line), Number(value("qty")));
          location = state.locations.find(entry => entry.warehouse === warehouse && entry.type === "RECEP")?.code;
          success = "Réception confirmée. Retrouvez la nouvelle LP sur le quai.";
          if (!result.error) marker = { code: location, text: `+${orderLine.received - before} · ${orderLine.sku}`, tone: "done" };
          break;
        }
        case "work":
        case "scan": {
          const id = value("workId");
          const lineNum = Number(value("lineNum"));
          const destination = value("destination");
          result = command === "scan" ?
            executeScannedWork(state, id, lineNum, value("locationCode"), value("licensePlate"), destination) :
            executeWorkLine(state, id, lineNum, destination);
          if (!result.error) {
            uiState.warehouseWorkId = id;
            const line = result.work.lines.find(entry => entry.lineNum === lineNum);
            location = line.to;
            marker = { code: location, text: `${line.workType.toUpperCase()} VALIDÉ`, tone: "done" };
            route = { from: line.from, to: line.to };
            uiState.warehousePutLocation = null;
            success = `${line.workType} confirmé pour ${line.licensePlate} en ${line.to}.`;
          } else if (command === "scan") {
            const work = state.works.find(entry => entry.id === id);
            const line = work?.lines.find(entry => entry.lineNum === lineNum);
            marker = { code: line?.workType === "Pick" ? line.from : destination || line?.to, text: "SCAN REFUSÉ", tone: "error" };
          }
          break;
        }
        case "status":
          result = changeInventoryStatus(state, value("licensePlate"), value("status"));
          success = `Statut de ${value("licensePlate")} mis à jour.`;
          if (!result.error) marker = { code: value("location"), text: value("status").toUpperCase(),
            tone: value("status") === "Disponible" ? "done" : "error" };
          break;
        case "directive":
          result = changeDirectivePriority(state, value("id"), Number(value("direction")));
          success = "Priorité modifiée. Le plan affiche la nouvelle proposition.";
          break;
        case "wave":
          result = processWave(state, value("waveId"));
          success = "Vague traitée. Les prélèvements sont disponibles.";
          break;
        case "create-wave": {
          const template = state.waveTemplates.find(entry => entry.warehouse === warehouse);
          result = template ? createNewWave(state, template.id, warehouse) : { error: "Aucun modèle de vague pour cet entrepôt." };
          success = `Vague ${result.id} créée.`;
          break;
        }
        case "assign-wave":
          result = addShipmentToWave(state, value("shipmentId"), value("waveId"));
          success = "Expédition ajoutée à la vague.";
          break;
        case "release":
          result = releaseOrder(state, value("orderId"));
          success = "Commande lancée en préparation.";
          break;
        case "ship":
          result = ship(state, value("orderId"));
          location = state.locations.find(entry => entry.warehouse === warehouse && entry.type === "EXPED")?.code;
          success = `Commande ${value("orderId")} expédiée.`;
          if (!result.error) marker = { code: location, text: "CAMION EXPÉDIÉ", tone: "done" };
          break;
        case "replenish":
          result = generateReplenishment(state, warehouse);
          if (!result.error) uiState.warehouseWorkId = result.work.id;
          success = "Travail de réapprovisionnement créé.";
          break;
        case "count":
          result = adjustInventory(state, value("location"), value("sku"), Number(value("qty")));
          success = `Comptage validé. Écart ${result.diff > 0 ? "+" : ""}${result.diff}.`;
          if (!result.error) marker = { code: value("location"), text: `ÉCART ${result.diff > 0 ? "+" : ""}${result.diff}`, tone: "done" };
          break;
        default:
          return;
      }
      uiState.warehouseFeedback = { message: result.error || success, error: !!result.error, command, marker, route };
      if (!result.error) {
        if (location) uiState.warehouse3DLocation = location;
        checkTrainingMissions();
        saveState();
      }
      renderApp();
    });

    // Global Event Delegation
    document.addEventListener("click", function(e) {
      const target = e.target.closest("[data-action]");
      if (!target) return;

      const action = target.getAttribute("data-action");

      if (action === "warehouse-3d-camera") {
        moveWarehouse3DCamera(target.dataset.direction);
        return;
      }

      if (action === "warehouse-3d-lesson") {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openAppTab("warehouse-3d", Number(target.dataset.lessonId));
        return;
      }

      if (action === "dismiss-banner") {
        clearBanner();
        renderApp();
        return;
      }

      if (action === "toggle-text-size") {
        const root = document.documentElement;
        const current = root.getAttribute("data-text-scale") || "auto";
        let next = "large";
        if (current === "large") next = "normal";
        else if (current === "normal") next = "auto";
        root.setAttribute("data-text-scale", next);
        try { localStorage.setItem(STORAGE_KEY_TEXT_SCALE, next); } catch(e){}
        const btn = document.getElementById("btn-text-size-toggle");
        if (btn) {
          btn.innerHTML = (next === "large" ? `${getIcon("text-size")} <span class="hide-mobile">Grand</span>` : (next === "normal" ? `${getIcon("text-size")} <span class="hide-mobile">Compact</span>` : `${getIcon("text-size")} <span class="hide-mobile">Auto</span>`));
          localizeStockroomView(btn);
        }
        return;
      }

      if (action === "toggle-mobile-menu") {
        toggleMobileMenu();
        return;
      }

      if (action === "close-mobile-menu") {
        closeMobileMenu();
        return;
      }

      if (action === "trigger-self-tests") {
        closeMobileMenu();
        runSelfTests();
        return;
      }

      if (action === "erp-map") {
        const panel = document.getElementById("erp-map-panel");
        uiState.erpMap = panel.hidden;
        panel.hidden = !uiState.erpMap;
        target.setAttribute("aria-expanded",String(uiState.erpMap));
        if (uiState.erpMap) {
          panel.querySelector(".erp-scene").dataset.layoutKey = JSON.stringify(erpProcess(warehouseState,uiState).view.locations.map(l=>l.code));
          syncERPMap(warehouseState,uiState);
        } else {
          unmountWarehouse3DScene();
          panel.querySelector(".erp-scene").replaceChildren();
        }
        return;
      }
      if (action === "erp-dialog") {
        document.getElementById(target.dataset.id).showModal();
        return;
      }
      if (["erp-sort","erp-reset","erp-save-view","erp-delete-view"].includes(action)) {
        erpViewAction(action, target, uiState);
        return;
      }
      if (action === "erp-edit") {
        uiState.erpEditing = true;
        renderApp();
        return;
      }

      if (action === "erp-mode") {
        const pro = target.dataset.mode === "Professional";
        if (pro === !!uiState.professional) return;
        uiState.professional = pro;
        uiState.erpMap = false;
        if (!workspaceSave("professional",pro)) showBanner("danger","Cannot save mode.");
        renderApp();
        return;
      }
      if (action === "inventory-sort" || action === "inventory-reset") {
        if (action === "inventory-sort") {
          uiState.inventoryDesc = uiState.inventorySort===target.dataset.field && !uiState.inventoryDesc;
          uiState.inventorySort = target.dataset.field;
        } else {
          uiState.inventoryQuery = "";
          uiState.stockFilterStatus = "ALL";
          uiState.inventorySort = "sku";
          uiState.inventoryDesc = false;
        }
        renderApp();
        return;
      }
      if (action === "register-edit") {
        uiState.registerEdit = target.dataset.id;
        renderApp();
        return;
      }
      if (action === "setup-select" || action === "setup-page") {
        uiState.registerEdit = null;
        clearBanner();
        uiState.setupSelection = target.dataset.row;
        if (action === "setup-page") {
          uiState.setupQuery = "";
          uiState.configSubTab = target.dataset.page;
          saveAppHistory(true);
        }
        renderApp();
        return;
      }
      if (action === "erp-module") {
        clearBanner();
        uiState.erpEditing = false;
        uiState.registerEdit = null;
        uiState.erpModule = target.dataset.module;
        uiState.erpRecord = target.dataset.record;
        saveAppHistory(true);
        if (uiState.erpModule === "stock") checkTrainingMissions();
        renderApp();
        return;
      }

      if (action === "erp-open") {
        if (target.dataset.tab === "expedition") uiState.expedSubTab = "salesOrders";
        if (target.dataset.tab === "travaux") {
          uiState.workFilterType = "ALL";
          uiState.workFilterStatus = "ALL";
        }
        openAppTab(target.dataset.tab);
        return;
      }

      if (action === "nav-tab") {
        const tab = target.getAttribute("data-tab");
        if (tab) openAppTab(tab);
        return;
      }

      if (action === "toggle-lesson") {
        const lessonId = Number(target.getAttribute("data-lesson-id"));
        trainingState.activeLessonId = trainingState.activeLessonId === lessonId ? null : lessonId;
        saveState();
        renderApp();
        return;
      }

      if (action === "teacher-page" || action === "teacher-return") {
        const lessonId = Number(target.dataset.lessonId);
        const parts = stockroomTeacherParts[lessonId];
        if (!parts) return;
        if (action === "teacher-page") {
          const page = Number(target.dataset.page);
          if (!Number.isInteger(page) || page < 0 || page >= parts.length + 2) return;
          (trainingState.teacherPages ||= {})[lessonId] = page;
        }
        trainingState.activeLessonId = lessonId;
        uiState.trainingTheoryTab = "lessons";
        saveState();
        if (uiState.activeTab === "formation") renderApp();
        else openAppTab("formation");
        const heading = document.getElementById(`teacher-heading-${lessonId}`);
        heading?.focus({ preventScroll: true });
        heading?.scrollIntoView({ block: "nearest" });
        return;
      }

      if (action === "retry-quiz") {
        const lessonId = Number(target.getAttribute("data-lesson-id"));
        delete trainingState.answeredQuestions[lessonId];
        saveState();
        renderApp();
        return;
      }

      if (action === "reset-training") {
        if (confirm(stockroomText("Voulez-vous vraiment réinitialiser votre progression pédagogique ?"))) {
          trainingState = createFreshTrainingState();
          saveState();
          showBanner("info", "La formation a été réinitialisée. Bon apprentissage !");
          renderApp();
        }
        return;
      }

      if (action === "reset-demo") {
        if (confirm(stockroomText("Réinitialiser les données de l'entrepôt ? Votre progression de formation sera conservée."))) {
          warehouseState = entity === "FR02" ? blankCompany() : createFreshWarehouseState();
          uiState.erpRecord = null;
          uiState.erpEditing = false;
          uiState.activeWarehouse = entity === "FR02" ? "" : "WH-MAIN";
          saveState();
          showBanner("success", "Les données de démonstration de l'entrepôt ont été réinitialisées.");
          renderApp();
        }
        return;
      }

      if (action === "tracked-order") {
        uiState.erpModule="purchaseOrders";
        uiState.erpRecord=target.dataset.id;
        uiState.erpEditing=false;
        openAppTab("erp");
        return;
      }
      if (action === "receive-po-line") {
        const poId = target.getAttribute("data-po-id");
        const lineIdx = Number(target.getAttribute("data-line-idx"));
        const input = document.getElementById(`input-rcv-${poId}-${lineIdx}`);
        const qty = input ? Number(input.value) : 0;

        const res = receive(warehouseState, poId, lineIdx, qty);
        if (res.error) {
          showBanner("danger", res.error);
        } else {
          clearBanner();
          checkTrainingMissions();
          saveState();
        }
        renderApp();
        return;
      }

      if (action === "confirm-putaway") {
        const taskId = target.getAttribute("data-task-id");
        const select = document.getElementById(`select-dest-${taskId}`);
        const chosenDest = select ? select.value : "";

        const res = confirmPutaway(warehouseState, taskId, chosenDest);
        if (res.error) {
          showBanner("danger", res.error);
        } else {
          clearBanner();
          checkTrainingMissions();
          saveState();
        }
        renderApp();
        return;
      }

      if (action === "release-so") {
        const soId = target.getAttribute("data-so-id");
        const res = releaseOrder(warehouseState, soId);
        erpLog(warehouseState, uiState, res.error, "Release to warehouse");
        if (res.error && uiState.activeTab === "erp") saveState();
        if (res.error) {
          showBanner("danger", res.error);
        } else {
          clearBanner();
          checkTrainingMissions();
          saveState();
        }
        renderApp();
        return;
      }

      if (action === "confirm-pick") {
        const taskId = target.getAttribute("data-task-id");
        const res = confirmPick(warehouseState, taskId);
        if (res.error) {
          showBanner("danger", res.error);
        } else {
          clearBanner();
          checkTrainingMissions();
          saveState();
        }
        renderApp();
        return;
      }

      if (action === "ship-so") {
        const soId = target.getAttribute("data-so-id");
        const res = ship(warehouseState, soId);
        erpLog(warehouseState,uiState,res.error,"Confirm shipment");
        if (res.error) {
          showBanner("danger", res.error);
        } else {
          clearBanner();
          checkTrainingMissions();
          saveState();
        }
        renderApp();
        return;
      }

      if (action === "exped-subtab") {
        uiState.expedSubTab = target.getAttribute("data-subtab");
        renderApp();
        return;
      }

      if (action === "create-new-wave") {
        createNewWave(warehouseState, "WVT-STANDARD", warehouseState.warehouse || "WH-MAIN");
        saveState();
        showBanner("success", "Nouvelle vague créée.");
        renderApp();
        return;
      }

      if (action === "process-wave") {
        const waveId = target.getAttribute("data-wave-id");
        const res = processWave(warehouseState, waveId);
        if (res.error) {
          showBanner("danger", res.error);
        } else {
          clearBanner();
          checkTrainingMissions();
          saveState();
        }
        renderApp();
        return;
      }

      if (action === "add-shipment-wave") {
        const waveId = target.getAttribute("data-wave-id");
        const select = document.getElementById(`select-shp-${waveId}`);
        const shpId = select ? select.value : "";
        if (shpId) {
          const res = addShipmentToWave(warehouseState, shpId, waveId);
          if (res.error) {
            showBanner("danger", res.error);
          } else {
            saveState();
          }
          renderApp();
        }
        return;
      }

      if (action === "submit-count") {
        const loc = target.getAttribute("data-loc");
        const sku = target.getAttribute("data-sku");
        const input = document.getElementById(`count-input-${sku}`);
        const count = input ? Number(input.value) : 0;

        const res = adjustInventory(warehouseState, loc, sku, count);
        if (res.error) {
          showBanner("danger", res.error);
        } else {
          showBanner("success", `Inventaire validé pour ${sku} sur ${loc}.`);
          checkTrainingMissions();
          saveState();
        }
        renderApp();
        return;
      }

      if (action === "submit-new-count") {
        const loc = target.getAttribute("data-loc");
        const select = document.getElementById("new-sku-select");
        const input = document.getElementById("new-sku-qty");
        const sku = select ? select.value : "";
        const count = input ? Number(input.value) : 0;

        if (!sku) return;
        const res = adjustInventory(warehouseState, loc, sku, count);
        if (res.error) {
          showBanner("danger", res.error);
        } else {
          showBanner("success", `Nouvel article ${sku} ajouté par inventaire dans ${loc}.`);
          checkTrainingMissions();
          saveState();
        }
        renderApp();
        return;
      }

      if (action === "toggle-lp-status") {
        const lp = target.getAttribute("data-lp");
        const currentStatus = target.getAttribute("data-current-status");
        const nextStatus = currentStatus === "Disponible" ? "Bloqué" : "Disponible";
        const res = changeInventoryStatus(warehouseState, lp, nextStatus);
        if (res.error) {
          showBanner("danger", res.error);
        } else {
          showBanner("info", `Plaque d'immatriculation ${lp} passée au statut "${nextStatus}".`);
          checkTrainingMissions();
          saveState();
        }
        renderApp();
        return;
      }

      if (action === "execute-work-pick") {
        const workId = target.getAttribute("data-work-id");
        const lineNum = Number(target.getAttribute("data-line-num"));
        const res = executeWorkLine(warehouseState, workId, lineNum);
        erpLog(warehouseState, uiState, res.error, "Pick · #" + lineNum);
        if (res.error && uiState.activeTab === "erp") saveState();
        if (res.error) {
          showBanner("danger", res.error);
        } else {
          clearBanner();
          checkTrainingMissions();
          saveState();
        }
        renderApp();
        return;
      }

      if (action === "execute-work-put") {
        const workId = target.getAttribute("data-work-id");
        const lineNum = Number(target.getAttribute("data-line-num"));
        const select = document.getElementById(`work-dest-${workId}-${lineNum}`);
        const chosenDest = select ? select.value : "";
        const res = executeWorkLine(warehouseState, workId, lineNum, chosenDest);
        erpLog(warehouseState, uiState, res.error, "Put · #" + lineNum);
        if (res.error && uiState.activeTab === "erp") saveState();
        if (res.error) {
          showBanner("danger", res.error);
        } else {
          clearBanner();
          checkTrainingMissions();
          saveState();
        }
        renderApp();
        return;
      }

      if (action === "training-subtab") {
        uiState.trainingTheoryTab = target.getAttribute("data-subtab") || "lessons";
        renderApp();
        return;
      }

      if (action === "toggle-full-glossary") {
        uiState.fullGlossaryExpanded = !uiState.fullGlossaryExpanded;
        renderApp();
        return;
      }

      if (action === "remove-acceptance") {
        const i = Number(target.dataset.index);
        if (warehouseState.acceptanceTests?.[i]?.warehouse === uiState.activeWarehouse &&
            confirm(labText("Supprimer ce test ?","Удалить этот тест?"))) {
          warehouseState.acceptanceTests.splice(i,1);
          clearBanner();
          saveState();
          renderApp();
        }
        return;
      }
      if (action === "config-subtab") {
        uiState.configSubTab = target.getAttribute("data-subtab");
        renderApp();
        return;
      }

      if (action === "move-directive-up" || action === "move-directive-down") {
        const dirId = target.getAttribute("data-directive-id");
        const result = changeDirectivePriority(warehouseState, dirId, action === "move-directive-up" ? -1 : 1);
        if (!result.error) {
          checkTrainingMissions();
          saveState();
        }
        showBanner(result.error ? "danger" : "info", result.error || `Ordre de la directive ${dirId} modifié.`);
        renderApp();
        return;
      }
    });

    document.addEventListener("change", function(e) {
      const target = e.target;
      const action = target.getAttribute("data-action");

      if (uiState.activeTab === "erp" && target.id?.startsWith("work-dest-")) {
        const route = erpProcess(warehouseState,uiState,target.value).view.route;
        if (route) document.getElementById("erp-route").textContent = route.from+" → "+route.to;
        if (uiState.erpMap) syncERPMap(warehouseState,uiState);
        return;
      }
      if (target.name==="pack" && target.form?.hasAttribute("data-erp-receive")) {
        const order=warehouseState.purchaseOrders.find(o=>o.id===uiState.erpRecord);
        const line=order.lines[Number(target.form.dataset.erpReceive)];
        const item=warehouseState.items.find(i=>i.sku===line.sku);
        const qty=target.form.elements.namedItem("qty");
        qty.max=Math.floor((line.ordered-line.received)/(target.value==="box"?item.packSize:1));
        qty.value=qty.max;
        return;
      }
      if (target.id === "erp-view") {
        erpViewAction("erp-view", target, uiState);
        return;
      }
      if (action === "app-language") {
        changeStockroomLanguage(target.value);
        renderApp();
        return;
      }

      if (action === "switch-entity") {
        if (target.value === entity) return;
        if (uiState.erpEditing && !confirm(stockroomLanguage === "ru" ? "Отменить несохранённые изменения?" : "Abandonner les modifications en cours ?")) {
          target.value = entity;
          return;
        }
        const url = new URL(window.location.href);
        url.searchParams.set("entity",target.value);
        url.hash = "";
        window.location.assign(url.href);
        return;
      }

      if (action === "switch-warehouse") {
        if (uiState.activeWarehouse !== target.value) {
          trainingState.switchedWarehouse = true;
          checkTrainingMissions();
          saveState();
        }
        uiState.erpRecord = null;
        uiState.erpEditing = false;
        uiState.registerEdit = null;
        uiState.activeWarehouse = target.value;
        uiState.warehouse3DLocation = null;
        uiState.warehouseWorkId = null;
        uiState.warehousePutLocation = null;
        uiState.warehouseFeedback = null;
        showBanner("info", `Entrepôt actif sélectionné : ${target.value}`);
        renderApp();
        return;
      }

      if (action === "warehouse-3d-location") {
        selectWarehouse3DLocation(target.value);
        return;
      }

      if (action === "warehouse-3d-exercise") {
        selectWarehouseExercise(Number(target.value));
        saveAppHistory(false);
        renderApp();
        return;
      }

      if (action === "warehouse-3d-work" || action === "warehouse-3d-directive-sku" || action === "warehouse-3d-destination") {
        if (action === "warehouse-3d-work") {
          uiState.warehouseWorkId = target.value;
          uiState.warehousePutLocation = null;
        } else if (action === "warehouse-3d-directive-sku") uiState.warehouseDirectiveSku = target.value;
        else uiState.warehousePutLocation = target.value;
        uiState.warehouseFeedback = null;
        renderApp();
        return;
      }

      if (action === "filter-stock-wh") {
        uiState.stockFilterWarehouse = target.value;
        renderApp();
        return;
      }

      if (action === "filter-stock-status") {
        uiState.stockFilterStatus = target.value;
        renderApp();
        return;
      }

      if (action === "filter-work-type") {
        uiState.workFilterType = target.value;
        renderApp();
        return;
      }

      if (action === "filter-work-status") {
        uiState.workFilterStatus = target.value;
        renderApp();
        return;
      }

      if (action === "change-count-loc") {
        uiState.selectedCountLoc = target.value;
        renderApp();
        return;
      }

      if (action === "select-quiz-option") {
        const lessonId = Number(target.getAttribute("data-lesson-id"));
        const selectedIdx = Number(target.value);
        const lesson = TRAINING_LESSONS.find(l => l.id === lessonId);
        if (!lesson) return;

        const isCorrect = selectedIdx === lesson.correctIndex;
        trainingState.answeredQuestions[lessonId] = {
          answered: true,
          selectedIndex: selectedIdx,
          isCorrect: isCorrect
        };
        saveState();
        renderApp();
        return;
      }
    });

    // Close mobile menu on Escape key
    document.addEventListener("keydown", function(e) {
      if (e.key === "Escape" && uiState.mobileMenuOpen) {
        closeMobileMenu();
      }
    });

    // Close mobile menu if resized to desktop viewport
    window.addEventListener("resize", function() {
      if (window.innerWidth > 768 && uiState.mobileMenuOpen) {
        closeMobileMenu();
      }
    });


    /* ==========================================================================
       SECTION 6: SELF-TESTS
       ========================================================================== */
    function runSelfTests() {
      console.log("==================================================");
      console.log("[TESTS] Lancement des auto-tests de validation WMS...");
      console.log("==================================================");

      const testResults = [];
      function assert(name, condition, details) {
        const pass = !!condition;
        testResults.push({ name, pass, details: details || "" });
        if (pass) {
          console.log(`[PASS] ${name}`);
        } else {
          console.error(`[FAIL] ${name} — ${details}`);
        }
      }

      // TEST SUITE 1: Receive clamping & Putaway splitting across locations
      try {
        const st1 = createFreshWarehouseState();
        // Line has 150 ordered, 0 received. Request 9999 units.
        receive(st1, "PO-1001", 0, 9999);
        const poLine = st1.purchaseOrders.find(p => p.id === "PO-1001").lines[0];
        assert("Receive clamp : la quantité reçue est bridée au restant dû (150)", poLine.received === 150);

        // Putaway planning on CAF-1KG 150 units:
        // Zone BULK locations: A-01-01 (120/200, free 80), A-01-02 (60/200, free 140).
        // Both hold CAF-1KG. Free space: A-01-02 has 140, A-01-01 has 80.
        // Sorted candidate list: A-01-02 (free 140) then A-01-01 (free 80).
        // Total tasks created should sum to 150 and split across A-01-02 and A-01-01.
        const putaways = st1.tasks.filter(t => t.type === "putaway" && t.sku === "CAF-1KG");
        const totalPlanned = putaways.reduce((s, t) => s + t.qty, 0);
        assert("Putaway split : la somme des tâches générées égale 150", totalPlanned === 150);
        assert("Putaway split : la quantité a été scindée sur 2 emplacements", putaways.length === 2);

        // Verify neither exceeds location capacity
        let capOk = true;
        for (const t of putaways) {
          const loc = st1.locations.find(l => l.code === t.to);
          const currentStock = st1.stock.filter(s => s.location === t.to).reduce((s, r) => s + r.qty, 0);
          if (currentStock + t.qty > loc.capacity) capOk = false;
        }
        assert("Putaway capacity : les tâches respectent la capacité maximale des emplacements", capOk);
      } catch (err) {
        assert("Suite 1 exception", false, err.message);
      }

      // TEST SUITE 2: Release order takes from least-filled location first & shortage detection
      try {
        const st2 = createFreshWarehouseState();
        // Seed stock for CAF-1KG: A-01-01 has 120, A-01-02 has 60.
        // SO-2001 orders 40 CAF-1KG.
        // Least-filled location holding CAF-1KG is A-01-02 (60 < 120).
        releaseOrder(st2, "SO-2001");
        const so1 = st2.salesOrders.find(s => s.id === "SO-2001");
        assert("Release order : statut devient 'released'", so1.status === "released");

        const coffeePick = st2.tasks.find(t => t.ref === "SO-2001" && t.type === "pick" && t.sku === "CAF-1KG");
        assert("Release allocation : prélèvement depuis l'emplacement le moins rempli / FEFO (A-01-02)", coffeePick && coffeePick.from === "A-01-02" && coffeePick.qty === 40);

        // SO-2003 asks for 100 CHO-500, but only 80 exist in A-02-01.
        releaseOrder(st2, "SO-2003");
        const so3 = st2.salesOrders.find(s => s.id === "SO-2003");
        assert("Shortage detection : rupture de 20 enregistrée pour CHO-500 sur SO-2003", so3.shortages && so3.shortages["CHO-500"] === 20);
        const choPick = st2.tasks.find(t => t.ref === "SO-2003" && t.type === "pick" && t.sku === "CHO-500");
        assert("Partial allocation : les 80 unités disponibles sont allouées en prélèvement", choPick && choPick.qty === 80);
      } catch (err) {
        assert("Suite 2 exception", false, err.message);
      }

      // TEST SUITE 3: Random sequence of 200 valid operations
      try {
        const st3 = createFreshWarehouseState();
        const initialTotalUnits = st3.stock.reduce((s, r) => s + r.qty, 0);
        let totalReceivedUnits = 0;
        let totalShippedUnits = 0;

        let invariantViolated = false;
        let violationReason = "";

        for (let op = 0; op < 200; op++) {
          const actionChoice = Math.floor(Math.random() * 5);

          // 0: Receive an open PO line
          if (actionChoice === 0) {
            const openPos = st3.purchaseOrders.filter(p => p.lines.some(l => l.received < l.ordered));
            if (openPos.length > 0) {
              const po = openPos[Math.floor(Math.random() * openPos.length)];
              const openLines = po.lines.map((l, idx) => ({ l, idx })).filter(x => x.l.received < x.l.ordered);
              if (openLines.length > 0) {
                const target = openLines[Math.floor(Math.random() * openLines.length)];
                const remaining = target.l.ordered - target.l.received;
                const qtyToReceive = Math.floor(Math.random() * remaining) + 1;
                receive(st3, po.id, target.idx, qtyToReceive);
                totalReceivedUnits += qtyToReceive;
              }
            }
          }
          // 1: Confirm a putaway task
          else if (actionChoice === 1) {
            const openPutaways = st3.tasks.filter(t => t.type === "putaway" && !t.done);
            if (openPutaways.length > 0) {
              const task = openPutaways[Math.floor(Math.random() * openPutaways.length)];
              // Pick destination with enough physical free space
              const item = st3.items.find(i => i.sku === task.sku);
              const candidates = st3.locations.filter(l => !l.isDock && l.zone === item.zone && getLocationPhysicalFreeSpace(st3, l.code) >= task.qty);
              if (candidates.length > 0) {
                const chosen = candidates[Math.floor(Math.random() * candidates.length)];
                confirmPutaway(st3, task.id, chosen.code);
              }
            }
          }
          // 2: Release an open SO
          else if (actionChoice === 2) {
            const openSos = st3.salesOrders.filter(s => s.status === "open");
            if (openSos.length > 0) {
              const so = openSos[Math.floor(Math.random() * openSos.length)];
              releaseOrder(st3, so.id);
            }
          }
          // 3: Confirm a pick task
          else if (actionChoice === 3) {
            const openPicks = st3.tasks.filter(t => t.type === "pick" && !t.done);
            if (openPicks.length > 0) {
              const task = openPicks[Math.floor(Math.random() * openPicks.length)];
              confirmPick(st3, task.id);
            }
          }
          // 4: Ship a picked SO
          else if (actionChoice === 4) {
            const pickedSos = st3.salesOrders.filter(s => s.status === "picked");
            if (pickedSos.length > 0) {
              const so = pickedSos[Math.floor(Math.random() * pickedSos.length)];
              // Count how many units are being shipped
              const pickedTasks = st3.tasks.filter(t => t.ref === so.id && t.type === "pick" && t.done);
              const shipQty = pickedTasks.reduce((s, t) => s + t.qty, 0);
              ship(st3, so.id);
              totalShippedUnits += shipQty;
            }
          }

          // Check Invariants at every step
          // Invariant A: No negative quantities
          for (const s of st3.stock) {
            if (s.qty <= 0) {
              invariantViolated = true;
              violationReason = `Ligne de stock avec quantité <= 0 (${s.sku} dans ${s.location}: ${s.qty})`;
              break;
            }
          }
          // Invariant B: Location capacity never exceeded
          for (const loc of st3.locations) {
            if (!loc.isDock) {
              const used = st3.stock.filter(s => s.location === loc.code).reduce((sum, s) => sum + s.qty, 0);
              if (used > loc.capacity) {
                invariantViolated = true;
                violationReason = `Capacité dépassée dans ${loc.code} (${used} / ${loc.capacity})`;
                break;
              }
            }
          }
          if (invariantViolated) break;
        }

        assert("Invariant 1 : aucune quantité négative pendant 200 opérations aléatoires", !invariantViolated, violationReason);

        // Invariant C: Conservation of mass
        const finalTotalUnits = st3.stock.reduce((s, r) => s + r.qty, 0);
        const expectedTotal = initialTotalUnits + totalReceivedUnits - totalShippedUnits;
        assert(`Invariant 2 : conservation de la masse (Stock actuel ${finalTotalUnits} == Initial ${initialTotalUnits} + Reçu ${totalReceivedUnits} - Expédié ${totalShippedUnits})`, finalTotalUnits === expectedTotal);
      } catch (err) {
        assert("Suite 3 exception", false, err.message);
      }

      // TEST SUITE 4: D365 Dimensions & Inventory Status Rules
      try {
        const st4 = createFreshWarehouseState();
        // 1. All stock lines have valid LP format
        const allHaveLp = st4.stock.every(s => typeof s.licensePlate === "string" && s.licensePlate.startsWith("LP-"));
        assert("License Plates : tous les enregistrements de stock possèdent un numéro LP", allHaveLp);

        // 2. Blocked stock cannot be allocated/reserved
        // Block LP-1002 (CAF-1KG 60 units in A-01-02)
        changeInventoryStatus(st4, "LP-1002", "Bloqué");
        const lp2Stock = st4.stock.find(s => s.licensePlate === "LP-1002");
        assert("Statut de stock : LP-1002 passe au statut 'Bloqué'", lp2Stock && lp2Stock.status === "Bloqué");

        // Release SO-2001 (needs 40 CAF-1KG)
        // A-01-02 is blocked, so engine MUST allocate from available A-01-01 instead!
        releaseOrder(st4, "SO-2001");
        const pickTask = st4.tasks.find(t => t.ref === "SO-2001" && t.type === "pick" && t.sku === "CAF-1KG");
        assert("Règle D365 : le stock 'Bloqué' est exclu des prélèvements (reporté sur A-01-01)", pickTask && pickTask.from === "A-01-01");
      } catch (err) {
        assert("Suite 4 exception", false, err.message);
      }

      // TEST SUITE 5: D365 Work Engine & Pick/Put Sequence
      try {
        const st5 = createFreshWarehouseState();
        // 1. Receive PO-1001 generates Work Header with paired Pick and Put lines
        receive(st5, "PO-1001", 0, 150);
        const poWork = (st5.works || []).find(w => w.ref === "PO-1001" && w.orderType === "PO");
        assert("Work PO : création d'un en-tête de travail pour la réception", !!poWork);
        assert("Work PO : modèle WT-PO-PUT appliqué", poWork && poWork.templateId === "WT-PO-PUT");
        assert("Work PO : contient des paires de lignes Pick et Put", poWork && poWork.lines.length >= 2);

        // Verify pairing and sequence rule: Put cannot be executed while Pick is Open
        const firstPut = poWork.lines.find(l => l.workType === "Put");
        const putAttemptBeforePick = executeWorkLine(st5, poWork.id, firstPut.lineNum, "A-01-01");
        assert("Règle D365 : exécution Put refusée tant que le Pick n'est pas clôturé", !!putAttemptBeforePick.error);

        // Execute Pick line (lineNum 1)
        const pickRes = executeWorkLine(st5, poWork.id, 1);
        assert("Règle D365 : exécution du Pick réussie (lineNum 1)", !pickRes.error);
        assert("Work statut : passe à 'In progress' après le premier Pick", poWork.status === "In progress");

        // Now execute Put line (lineNum 2)
        const putRes = executeWorkLine(st5, poWork.id, 2, "A-01-02");
        assert("Règle D365 : exécution du Put autorisée après clôture du Pick", !putRes.error);

        // SO Work verification
        releaseOrder(st5, "SO-2001");
        const soWork = (st5.works || []).find(w => w.ref === "SO-2001" && w.orderType === "SO");
        assert("Work SO : création d'un travail de prélèvement pour SO-2001 (WT-SO-PICK)", soWork && soWork.templateId === "WT-SO-PICK");
      } catch (err) {
        assert("Suite 5 exception", false, err.message);
      }

      // TEST SUITE 6: D365 Location Directives
      try {
        const st6 = createFreshWarehouseState();
        // 1. Directives exist in setup
        assert("Location Directives : présence des directives Put et Pick", (st6.locationDirectives || []).length >= 3);

        // 2. Directive matching returns correct directive by sequence
        const dir = findLocationDirective(st6, "PO", "Put", "WH-MAIN");
        assert("Location Directives : résolution de la première directive active (séquence 10)", dir && dir.sequence === 10);

        // 3. Work lines include directive explanation
        receive(st6, "PO-1001", 0, 50);
        const poWork = (st6.works || []).find(w => w.ref === "PO-1001");
        const putLine = poWork && poWork.lines.find(l => l.workType === "Put");
        assert("Location Directives : explication de directive affichée sur la ligne de travail", putLine && typeof putLine.directive === "string" && putLine.directive.includes("Directive"));

        // 4. Modifying directive sequence changes target zone behavior
        const dirPickZone = st6.locationDirectives.find(d => d.id === "DIR-PUT-02");
        if (dirPickZone) dirPickZone.sequence = 5;
        st6.locationDirectives.sort((a, b) => a.sequence - b.sequence);

        const newFirstDir = findLocationDirective(st6, "PO", "Put", "WH-MAIN");
        assert("Location Directives : la modification de séquence change la directive prioritaire", newFirstDir && newFirstDir.id === "DIR-PUT-02");
      } catch (err) {
        assert("Suite 6 exception", false, err.message);
      }

      // TEST SUITE 7: D365 Outbound Flow (Loads, Shipments, Waves)
      try {
        const st7 = createFreshWarehouseState();
        // 1. Initial Outbound records exist
        assert("Outbound Model : présence des chargements (Loads) et expéditions (Shipments)", (st7.loads || []).length >= 3 && (st7.shipments || []).length >= 3);
        assert("Outbound Model : présence des vagues (Waves)", (st7.waves || []).length >= 1);

        // 2. Wave Processing executes and releases SO
        const wave = st7.waves[0];
        assert("Wave status initial : 'Created'", wave.status === "Created");
        const procRes = processWave(st7, wave.id);
        assert("Wave process : exécution de la vague réussie", !procRes.error);
        assert("Wave status final : 'Executed'", wave.status === "Executed");

        // 3. SO-2001 is now released through wave
        const so1 = st7.salesOrders.find(s => s.id === "SO-2001");
        assert("Wave release : la commande SO-2001 est passée au statut 'released'", so1 && so1.status === "released");

        // 4. Picking work orders created for wave
        const soWorks = (st7.works || []).filter(w => w.ref === "SO-2001");
        assert("Wave work : travaux de prélèvement créés pour la vague", soWorks.length > 0);
      } catch (err) {
        assert("Suite 7 exception", false, err.message);
      }

      // Render Results Panel
      const panel = document.getElementById("test-panel");
      if (panel) {
        const allPass = testResults.every(r => r.pass);
        panel.style.display = "block";
        panel.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; border-bottom: 1px solid var(--border-color); padding-bottom: 6px;">
            <strong style="font-size: 13px;">${allPass ? getIcon('check-circle') + ' Auto-tests : TOUS RÉUSSIS' : getIcon('alert-circle') + ' Auto-tests : ÉCHEC'}</strong>
            <button class="btn btn-secondary btn-sm" onclick="document.getElementById('test-panel').style.display='none'">Fermer</button>
          </div>
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${testResults.map(r => `
              <div style="font-size: 11px; padding: 4px 6px; border-radius: 3px; background-color: ${r.pass ? 'var(--success-subtle)' : 'var(--danger-subtle)'}; color: ${r.pass ? 'var(--success-text)' : 'var(--danger-text)'};">
                <b>${r.pass ? '[PASS]' : '[FAIL]'}</b> ${r.name}
                ${r.details ? `<div style="font-size: 10px; opacity: 0.85;">${r.details}</div>` : ''}
              </div>
            `).join('')}
          </div>
        `;
      }

      return testResults;
    }


    /* ==========================================================================
       SECTION 7: BOOT
       ========================================================================== */
    function boot() {
      initStockroomLanguage();
      // 1. Text Scale restoration & theme cleanup
      try {
        localStorage.removeItem("stockroom_theme_v1");
        document.documentElement.removeAttribute("data-theme");
      } catch (e) {}

      try {
        const savedScale = localStorage.getItem(STORAGE_KEY_TEXT_SCALE);
        if (savedScale) {
          document.documentElement.setAttribute("data-text-scale", savedScale);
          const btn = document.getElementById("btn-text-size-toggle");
          if (btn) {
            btn.innerHTML = (savedScale === "large" ? `${getIcon("text-size")} <span class="hide-mobile">Grand</span>` : (savedScale === "normal" ? `${getIcon("text-size")} <span class="hide-mobile">Compact</span>` : `${getIcon("text-size")} <span class="hide-mobile">Auto</span>`));
          }
        }
      } catch (e) {
        console.warn("Text scale storage read error :", e);
      }

      // 2. Warehouse state restoration & D365 migration
      try {
        const rawW = localStorage.getItem(STORAGE_KEY_WAREHOUSE);
        if (rawW) {
          warehouseState = migrateWarehouseState(JSON.parse(rawW));
        } else {
          warehouseState = createFreshWarehouseState();
        }
      } catch (e) {
        console.warn("Warehouse storage read error, defaulting to seed data :", e);
        warehouseState = createFreshWarehouseState();
      }

      if (entity === "FR02") {
        if (warehouseState.entity !== entity) warehouseState = blankCompany();
        uiState.activeWarehouse = warehouseState.warehouse || "";
        uiState.selectedCountLoc = warehouseState.locations.find(l => !l.isDock)?.code || "";
      }
      // 3. Training state restoration
      restoreWarehouseCounters(warehouseState);
      try {
        const rawT = localStorage.getItem(STORAGE_KEY_TRAINING);
        if (rawT) {
          trainingState = JSON.parse(rawT);
        }
      } catch (e) {
        console.warn("Training storage read error, defaulting to fresh training :", e);
        trainingState = createFreshTrainingState();
      }

      const { tab, exercise } = readAppHistory();
      if (tab==="erp" && window.history.state?.erpPage) Object.assign(uiState,window.history.state.erpPage);
      uiState.activeTab = entity === "FR02" && !window.history.state?.stockroomTab ? "erp" : tab;
      uiState.warehouseExercise = exercise;
      saveAppHistory(false);
      checkTrainingMissions();

      // Initial Render
      renderApp();

      // Check if #tests is in URL hash
      if (window.location.hash === "#tests") {
        setTimeout(runSelfTests, 100);
      }
    }

    // Expose runSelfTests globally for console execution
    window.runSelfTests = runSelfTests;

    // Boot on DOMContentLoaded or immediately if already loaded
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
