const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const store = new Map();
const scripts = [...fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"?]+)/g)];
function load(company) {
  const elements = {};
  const listeners = {};
  const context = vm.createContext({
    console, URL, Option: class {}, FormData: class { constructor(f){return Object.entries(f.values);} },
    localStorage: {getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
    window: {location:new URL("https://example.test/?entity="+company),history:{replaceState(){},pushState(){}},addEventListener(){},scrollTo(){}},
    document: {
      documentElement:{removeAttribute(){}},querySelectorAll:()=>[],querySelector:()=>null,
      getElementById:id=>elements[id] ||= {style:{},replaceChildren(){}},
      addEventListener:(type,fn)=>listeners[type]=fn
    }
  });
  for (const [,file] of scripts) vm.runInContext(fs.readFileSync(file,"utf8"),context,{filename:file});
  return {elements,listeners,run:code=>vm.runInContext(code,context)};
}
const demo = load("FR01");
demo.run("saveState()");
const original = store.get("stockroom_warehouse_v1");
const blank = load("FR02");
assert.match(blank.elements.app.innerHTML,/id="company-setup"/);
blank.listeners.submit({preventDefault(){},target:{id:"company-setup",values:{
  site:"LYON",warehouse:"WH-LYON",location:"L-01-01",sku:"BOX-01",capacity:"100"
}}});
assert.match(blank.elements.app.innerHTML,/data-erp-receive/);
const restored = load("FR02");
assert.match(restored.elements.app.innerHTML,/PO-2101/);
assert.equal(restored.elements["select-active-warehouse"].value,"WH-LYON");
for(const tab of ["dashboard","reception","stock","inventaire","expedition","travaux","config","erp"]) {
  restored.run('openAppTab("'+tab+'")');
}
assert.equal(store.get("stockroom_warehouse_v1"),original);
assert.equal(load("FR01").run("warehouseState.purchaseOrders[0].id"),"PO-1001");
console.log("Company boot, setup, reload and navigation OK");

restored.run('openAppTab("config")');
assert.match(restored.elements.app.innerHTML,/data-layout="profile"/);
function add(kind,values) {
  restored.listeners.submit({preventDefault(){},target:{dataset:{layout:kind},values}});
}
add("profile",{code:"pal-6",capacity:"6"});
add("zone",{code:"reserve"});
for (const code of ["L-02","L-03"]) add("location",{code,profile:"PAL-6",zone:"RESERVE"});
const layout = load("FR02");
layout.run('openAppTab("config")');
assert.match(layout.elements.app.innerHTML,/L-03/);
layout.run("const s = warehouseState");
assert(layout.run('addLayoutEntry(s,"location",{code:"l-02",profile:"PAL-6",zone:"RESERVE"})'));
assert(layout.run('addLayoutEntry(s,"location",{code:"XX",profile:"MISSING",zone:"RESERVE"})'));
assert(layout.run('addLayoutEntry(s,"profile",{code:"BAD",capacity:"0"})'));
assert.equal(layout.run('getPutawayChoices(s,"BOX-01",s.warehouse)[0].code'),"L-01-01");
assert(layout.run('changeDirectivePriority(s,"PUT-RESERVE",-1).success'));
assert(!layout.run('receive(s,"PO-2101",0,10).error'));
assert.equal(layout.run('s.tasks.map(t=>t.to+"="+t.qty).join(",")'),"L-02=6,L-03=4");
assert.equal(layout.run('getLocationFreeSpace(s,"L-03")'),2);
assert.equal(layout.run('getLocationFreeSpace(s,"L-02")'),0);
layout.run('const job=s.works[0]');
assert(layout.run('executeWorkLine(s,job.id,1,"L-03").error'));
assert.equal(layout.run('job.lines[0].status'),"Open");
for(const n of [1,2,3,4]) assert(!layout.run("executeWorkLine(s,job.id,"+n+").error"));
assert.equal(layout.run('job.status'),"Closed");
assert.equal(layout.run('s.stock.reduce((sum,r)=>sum+r.qty,0)'),10);
layout.run('s.items.push({sku:"OTHER"})');
assert(!layout.run('getPutawayChoices(s,"OTHER",s.warehouse).some(l=>l.code==="L-03")'));
assert.equal(store.get("stockroom_warehouse_v1"),original);
console.log("Profiles, zones, priority, split putaway and capacity OK");

const lab = load("FR02");
lab.run('uiState.configSubTab="acceptance"; openAppTab("config")');
const snapshot = () => lab.run("JSON.stringify([warehouseState,_taskCounter,_workCounter,_lpCounter])");
const before = snapshot();
function simulate(expected,qty,save=false) {
  lab.listeners.submit({preventDefault(){},submitter:{value:save?"save":""},
    target:{id:"acceptance",values:{sku:"BOX-01",qty,expected}}});
}
simulate("@partial",113);
assert.match(lab.elements.app.innerHTML,/✓ PASS/);
simulate("@none",10);
assert.match(lab.elements.app.innerHTML,/✕ FAIL/);
assert.equal(snapshot(),before);
assert.equal(lab.run('incidentDecision("ZONE-PICK").remaining'),10);
assert.equal(lab.run('incidentDecision("ZONE-BULK").remaining'),0);
simulate("L-01-01",10,true);
simulate("L-01-01",10,true);
const again = load("FR02");
assert.equal(again.run("warehouseState.acceptanceTests.length"),1);
again.run('const st=warehouseState; const check=st.acceptanceTests[0]');
assert(again.run('runAcceptance(st,check).pass'));
again.run('changeDirectivePriority(st,"PUT-RESERVE",-1)');
assert(!again.run('runAcceptance(st,check).pass'));
assert(again.run('runAcceptance(st,{...check,expected:"@split"}).pass'));
const preview = again.run('JSON.stringify(runAcceptance(st,check).decision)');
again.run('receive(st,"PO-2101",0,10)');
assert.equal(again.run("JSON.stringify(st.works[0].putawayDecision)"),preview);
assert(again.run('evaluatePutaway(st,"BOX-01",10,st.warehouse).trace[0].checks.some(c=>c.reason==="planned")'));
again.run('changeDirectivePriority(st,"PUT-RESERVE",1); stockroomLanguage="ru"; uiState.erpModule="works";uiState.erpRecord=st.works[0].id;renderApp()');
assert.match(again.elements.app.innerHTML,/Почему эта ячейка/);
assert.equal(again.run("JSON.stringify(st.works[0].putawayDecision)"),preview);
console.log("Acceptance, historical trace, priority regression and incident OK");

const purchasing = load("FR02");
purchasing.run("const co=warehouseState");
assert.match(purchasing.elements.app.innerHTML,/new-order/);
const fields = {supplier:{}, "units-0":{}, "units-1":{focus(){}}};
purchasing.elements["new-order"] = {
  values:{supplier:"Atelier Lyon","units-0":"100"},
  closest:()=>({}),elements:{namedItem:key=>fields[key]}
};
purchasing.listeners.submit({preventDefault(){},target:{id:"new-item",values:{code:"BOX-02"}}});
assert.equal(fields["units-0"].value,"100");
assert.equal(fields.supplier.value,"Atelier Lyon");
assert(purchasing.run('addLayoutEntry(co,"item",{code:"box-02"})'));
assert(!purchasing.run('createCompanyOrder(co,{supplier:"Invalid","units-0":-1})'));
assert(!purchasing.run('createCompanyOrder(co,{supplier:"Invalid"})'));
purchasing.listeners.submit({preventDefault(){},target:{id:"new-order",values:{
  supplier:"Atelier Lyon","units-0":100,"units-1":4
}}});
assert.match(purchasing.elements.app.innerHTML,/PO-2102/);
assert.equal(purchasing.run("co.purchaseOrders[1].lines.length"),2);
assert(!purchasing.run('receive(co,"PO-2102",0,100).error'));
assert(!purchasing.run('receive(co,"PO-2102",1,4).error'));
purchasing.run('const wk=co.works[0]; uiState.erpModule="works";uiState.erpRecord=wk.id;');
assert.equal(purchasing.run('wk.putawayDecision.allocations[0].code'),"L-02");
assert(!purchasing.run('executeWorkLine(co,wk.id,1).error'));
assert(!purchasing.run('executeWorkLine(co,wk.id,2).error'));
assert(!purchasing.run('receive(co,"PO-2101",0,10).error'));
assert.equal(purchasing.run("co.works[0].putawayDecision.remaining"),4);
purchasing.run('const blocked=co.works[0];uiState.erpRecord=blocked.id');
for (const n of [1,2,3]) assert(!purchasing.run("executeWorkLine(co,blocked.id,"+n+").error"));
purchasing.run("renderApp()");
assert.doesNotMatch(purchasing.elements.app.innerHTML,/id="work-dest-/);
assert(!purchasing.run('addLayoutEntry(co,"location",{code:"L-04",profile:"PAL-6",zone:"RESERVE"})'));
purchasing.run("renderApp()");
assert.match(purchasing.elements.app.innerHTML,/id="work-dest-/);
assert(!purchasing.run('executeWorkLine(co,blocked.id,4,"L-04").error'));
assert.equal(purchasing.run("blocked.status"),"Closed");
assert.equal(purchasing.run("co.stock.reduce((sum,row)=>sum+row.qty,0)"),114);
assert.equal(purchasing.run('co.stock.find(row=>row.location==="L-04").qty'),4);
assert.equal(store.get("stockroom_warehouse_v1"),original);
console.log("New SKU, multi-line PO and recovery after capacity shortage OK");

const builtIn = demo.run("runSelfTests()");
assert.deepEqual(Array.from(builtIn.filter(r=>!r.pass),r=>r.name),[]);
console.log("Built-in WMS checks:",builtIn.length);

const guide = load("FR02");
guide.run('const data=warehouseState;const ui=uiState;ui.erpModule="purchaseOrders";ui.erpRecord="PO-2101";stockroomLanguage="ru";renderApp()');
assert.match(guide.elements.app.innerHTML,/Ожидается приёмка/);
assert.match(guide.elements.app.innerHTML,/id="erp-help"/);
assert(!guide.run('receive(data,"PO-2101",0,10).error'));
guide.run('const task=data.works[0]; const processView=()=>erpProcess(data,ui).view;renderApp()');
assert.match(guide.elements.app.innerHTML,/RECEPTION → STAGE/);
const stockSnapshot = guide.run("JSON.stringify(data)");
guide.run('ui.erpModule="works";ui.erpRecord=task.id;renderApp()');
assert.equal(guide.run('JSON.stringify(data)'),stockSnapshot);
assert.equal(guide.run('processView().route.from'),"RECEPTION");
assert(!guide.run('executeWorkLine(data,task.id,1).error'));
guide.run('renderApp()');
assert.match(guide.elements.app.innerHTML,/STAGE → L-01-01/);
assert.equal(guide.run('processView().stock.find(r=>r.location==="STAGE").qty'),10);
assert(guide.run('layoutWarehouseLocations(processView().locations,getWarehouseFloor(data.warehouse)).has(processView().route.to)'));
assert(!guide.run('executeWorkLine(data,task.id,2).error'));
guide.run('renderApp()');
assert.match(guide.elements.app.innerHTML,/Размещение завершено/);
assert.equal(guide.run('processView().route'),undefined);
assert.equal(guide.run('processView().selected'),"L-01-01");
demo.run('uiState.activeTab="erp";uiState.erpModule="salesOrders";uiState.erpRecord="SO-2003";releaseOrder(warehouseState,"SO-2003");renderApp()');
assert.match(demo.elements.app.innerHTML,/Manquant · CHO-500 × 20/);
console.log("ERP guide: FR/RU, receipt, Pick, Put, route, stock and shortage OK");

const guideHtml = guide.elements.app.innerHTML;
for (const label of ["Схема 3D","Как это работает"]) {
  assert(guideHtml.includes('aria-label="'+label+'" title="'+label+'"'));
}
assert.equal((guideHtml.match(/class="guide-icon"/g)||[]).length,2);
assert.match(guideHtml,/data-action="erp-map"[^>]*>\s*<svg/);
assert.match(guideHtml,/data-id="erp-help"[^>]*>\s*<svg/);
function moduleClick(ctx,name) {
  const button = {dataset:{module:name},getAttribute:()=> "erp-module"};
  ctx.listeners.click({target:{closest:()=>button}});
  assert.equal(ctx.run("uiState.activeTab"),"erp");
  assert.match(ctx.elements.app.innerHTML,/<nav aria-label="ERP">/);
  assert(ctx.elements.app.innerHTML.includes('data-module="'+name+'"\n        aria-current="page"'));
}
moduleClick(guide,"stock");
assert.match(guide.elements.app.innerHTML,/filter-stock-status/);
assert.doesNotMatch(guide.elements.app.innerHTML,/filter-stock-wh/);
moduleClick(guide,"config");
assert.match(guide.elements.app.innerHTML,/data-layout="location"/);
guide.run('uiState.configSubTab="acceptance";renderApp()');
assert.match(guide.elements.app.innerHTML,/id="acceptance"/);
moduleClick(guide,"purchaseOrders");
moduleClick(demo,"stock");
assert.match(demo.elements.app.innerHTML,/CAF-1KG/);
demo.run('uiState.activeWarehouse="WH-RETAIL";renderApp()');
assert.doesNotMatch(demo.elements.app.innerHTML,/CAF-1KG/);
moduleClick(demo,"config");
assert.doesNotMatch(demo.elements.app.innerHTML,/DIR-PUT-01/);
console.log("Embedded warehouse modules and SVG controls OK");

const ws=load("FR01");
ws.run('openAppTab("erp");uiState.erpModule="stock";renderApp()');
const sums=()=>ws.run('JSON.stringify(["qty","reserved","available"].map(k=>inventoryGroups(warehouseState,uiState).reduce((sum,r)=>sum+r[k],0)))');
const total=sums();
const count=ws.run('inventoryGroups(warehouseState,uiState).length');
ws.listeners.submit({preventDefault(){},target:{id:"inventory-dimensions",values:{persist:"on"}}});
assert(ws.run('inventoryGroups(warehouseState,uiState).length')<count);
assert.equal(total,sums());
assert.equal(load("FR01").run('inventoryDimensions(uiState).join(",")'),"sku");
assert(load("FR02").run('inventoryDimensions(uiState).includes("location")'));
ws.listeners.submit({preventDefault(){},target:{id:"inventory-filter",values:{query:"caf",status:"Disponible"}}});
assert.equal(ws.run("inventoryGroups(warehouseState,uiState)[0].qty"),180);
assert.equal(ws.run("inventoryGroups(warehouseState,uiState).length"),1);
ws.run('warehouseState.stock[0].status="Bloqué";uiState.stockFilterStatus="ALL";warehouseState.stock[1].reservedQty=20');
assert.equal(sums(),"[180,20,40]");
const clickWorkspace=(action,data={})=>ws.listeners.click({target:{closest:()=>({dataset:data,getAttribute:()=>action})}});
clickWorkspace("erp-module",{module:"config"});
for(const page of ws.run("Object.keys(setupTitles)")) {
  clickWorkspace("setup-page",{page});
  assert(ws.elements.app.innerHTML.includes("<h2>"+ws.run("setupTitles."+page)+"</h2>"));
}
clickWorkspace("setup-page",{page:"workers"});
ws.listeners.submit({preventDefault(){},target:{id:"setup-record",values:{id:"W01",value:"<test>"}}});
assert.match(ws.elements.app.innerHTML,/&lt;test&gt;/);
assert(!ws.run('createSetupRecord(warehouseState,"workers",{id:"w01",value:"again"})'));
clickWorkspace("erp-module",{module:"purchaseOrders",record:"PO-1001"});
assert.match(ws.elements.app.innerHTML,/erp-guide/);
clickWorkspace("erp-mode",{mode:"Professional"});
assert.doesNotMatch(ws.elements.app.innerHTML,/erp-guide|erp-help|erp-map-panel/);
assert.match(ws.elements.app.innerHTML,/>Receive</);
assert(load("FR01").run("uiState.professional"));
clickWorkspace("erp-module",{module:"config"});
clickWorkspace("setup-page",{page:"acceptance"});
assert.doesNotMatch(ws.elements.app.innerHTML,/WMS-0042/);
clickWorkspace("erp-mode",{mode:"Learning"});
assert.match(ws.elements.app.innerHTML,/WMS-0042/);
console.log("Dimension grouping, totals, setup navigation, registers and modes OK");

const terminal=load("FR02");
terminal.run(`
warehouseState=setupCompany({site:"LYON",warehouse:"WH-LYON",location:"L-01-01",sku:"BOX-01",capacity:100});
const depot=warehouseState;
const addRecord=(page,values)=>createSetupRecord(depot,page,values);
`);
assert(terminal.run('addRecord("formats",{id:"RACK",value:"A-01-02"})'));
assert(!terminal.run('addLayoutEntry(depot,"profile",{code:"R20",capacity:20,format:"RACK"})'));
assert(terminal.run('addLayoutEntry(depot,"location",{code:"AB-01-03",zone:"ZONE-BULK",profile:"R20"})'));
assert(!terminal.run('addLayoutEntry(depot,"location",{code:"B-03-05",zone:"ZONE-BULK",profile:"R20"})'));
assert(!terminal.run('addRecord("formats",{id:"RACK",update:"RACK",value:"AA-01"})'));
assert(!terminal.run('addRecord("mobile",{id:"STORE",value:"Put away",classId:"UNKNOWN"})'));
assert(terminal.run('addRecord("classes",{id:"IN",value:"Inbound",template:"WT-PO-PUT"})'));
assert(terminal.run('addRecord("mobile",{id:"STORE",value:"Put away",classId:"IN"})'));
assert(terminal.run('addRecord("workers",{id:"OP1",value:"Alex",menu:"STORE"})'));
assert(!terminal.run('receive(depot,"PO-2101",0,10).error'));
terminal.run("saveState()");
const scanner=load("FR02");
scanner.run(`
const depot=warehouseState, job=depot.works[0], pick=job.lines[0], put=job.lines[1];
uiState.erpModule="works";uiState.erpRecord=job.id;renderApp();
const scan={worker:"OP1",work:job.id,line:1,location:pick.from,lp:pick.licensePlate};
`);
assert.match(scanner.elements.app.innerHTML,/id="terminal-scan"/);
const unchanged=scanner.run("JSON.stringify(depot)");
for(const patch of ['worker:"OP2"','lp:"BAD"','location:"BAD"','line:2']) {
  assert(scanner.run('scanTerminal(depot,depot.warehouse,{...scan,'+patch+'}).error'));
  assert.equal(scanner.run("JSON.stringify(depot)"),unchanged);
}
assert(scanner.run('scanTerminal(depot,"WH-MAIN",scan).error'));
function submitScan(values) {
  scanner.listeners.submit({preventDefault(){},target:{id:"terminal-scan",values}});
}
submitScan(scanner.run("scan"));
assert.equal(scanner.run("job.status"),"In progress");
assert(scanner.run("scanTerminal(depot,depot.warehouse,scan).error"));
submitScan(scanner.run("({...scan,line:2,location:put.to})"));
assert.equal(scanner.run("job.status"),"Closed");
assert(scanner.run('job.lines.every(l=>l.scanned && l.worker==="OP1" && l.menuItem==="STORE")'));
assert.equal(load("FR02").run("warehouseState.works[0].user"),"OP1");
console.log("Address masks, linked registers, invalid scans, Pick/Put and persistence OK");

const tracked=load("FR02");
tracked.run(`
warehouseState=setupCompany({site:"LYON",warehouse:"WH-LYON",location:"L-01-01",sku:"BOX-01",capacity:100});
const depot=warehouseState;
const add=(values)=>addLayoutEntry(depot,"item",values);
`);
assert(tracked.run('add({code:"BAD",tracking:"serial",packSize:4})'));
assert(!tracked.run('add({code:"TEA",unit:"KG",tracking:"batch",packSize:5})'));
assert(!tracked.run('add({code:"CAM",tracking:"serial"})'));
assert(!tracked.run('addLayoutEntry(depot,"location",{code:"L-01-02",profile:"PROF-BULK",zone:"ZONE-BULK"})'));
tracked.run(`
const po=createCompanyOrder(depot,{supplier:"Maison Test","units-1":12,"units-2":2});
uiState.erpRecord=po.id; uiState.erpModule="purchaseOrders"; renderApp();
const lot={batch:"T-01",expDate:"2028-02-29",pack:"box"};
const book=(idx,qty,fields)=>receive(depot,po.id,idx,qty,fields);
`);
assert.match(tracked.elements.app.innerHTML,/BOX × 5 KG/);
assert.match(tracked.elements.app.innerHTML,/name="serial"/);
const snapshotTracked=()=>tracked.run('JSON.stringify([depot,_lpCounter,_workCounter,_taskCounter])');
for (const invalid of ['book(0,3,lot)','book(0,1,{})','book(0,1,{...lot,expDate:"2027-02-29"})','book(1,2,{serial:"CAM-001"})']) {
  const before=snapshotTracked();
  assert(tracked.run(invalid+".error"));
  assert.equal(snapshotTracked(),before);
}
tracked.listeners.submit({preventDefault(){},target:{
  id:"",dataset:{erpReceive:"0"},matches:()=>true,
  values:{qty:"2",pack:"box",batch:"T-01",expDate:"2028-02-29"},
  querySelector:q=>({value:q==="select"?"box":"2"})
}});
assert.equal(tracked.run("po.lines[0].received"),10);
assert(tracked.run('book(0,2,{batch:"T-01",expDate:"2029-01-01"}).error'));
assert(!tracked.run('book(0,2,{batch:"T-01",expDate:"2028-02-29"}).error'));
assert(!tracked.run('book(1,1,{serial:"CAM-001"}).error'));
assert(tracked.run('book(1,1,{serial:"cam-001"}).error'));
assert(!tracked.run('book(1,1,{serial:"CAM-002"}).error'));
assert(tracked.run('depot.works.every(w=>w.lines.every(l=>!executeWorkLine(depot,w.id,l.lineNum).error))'));
tracked.run("saveState();renderApp()");
assert.match(tracked.elements.app.innerHTML,/Product receipts · 4/);
const traceReload=load("FR02");
traceReload.run('uiState.inventoryFields=["location","serial","batch"];uiState.erpModule="stock";renderApp()');
assert.match(traceReload.elements.app.innerHTML,/Total · KG/);
assert.match(traceReload.elements.app.innerHTML,/Total · PCS/);
assert.equal(traceReload.run('inventoryGroups(warehouseState,uiState).find(r=>r.batch==="T-01").qty'),12);
assert.equal(traceReload.run('inventoryGroups(warehouseState,uiState).filter(r=>r.serial).length'),2);
traceReload.run('uiState.inventoryQuery="cam-002"');
assert.equal(traceReload.run('inventoryGroups(warehouseState,uiState)[0].location'),"L-01-02");
console.log("UOM conversion, partial receipt, batch and serial tracking OK");

const sales=load("FR02");
sales.run(`
const wh=warehouseState;
const later=createCompanyOrder(wh,{supplier:"Maison Test","units-1":5});
receive(wh,later.id,0,5,{batch:"T-02",expDate:"2027-10-15"});
const incoming=wh.works[0];
incoming.lines.forEach(l=>executeWorkLine(wh,incoming.id,l.lineNum));
uiState.erpModule="salesOrders";renderApp();
`);
assert.match(sales.elements.app.innerHTML,/id="new-sale"/);
sales.listeners.submit({preventDefault(){},target:{id:"new-sale",values:{customer:"Client Lyon","units-1":"7","units-2":"3"}}});
sales.run('const so=wh.salesOrders[0]');
const pre=sales.run('JSON.stringify(wh)');
assert(sales.run('releaseOrder(wh,so.id).error'));
assert.equal(sales.run('JSON.stringify(wh)'),pre);
assert(sales.run('updateERPQuantities(wh,uiState,[7,1])'));
assert(!sales.run('releaseOrder(wh,so.id).error'));
assert.equal(sales.run('wh.waves[0].status'),"Executed");
assert.equal(sales.run('wh.waves[0].workIds[0]'),sales.run('wh.works[0].id'));
assert.equal(sales.run('wh.tasks.filter(t=>t.ref===so.id&&t.sku==="TEA").map(t=>t.batch+"="+t.qty).join(",")'),"T-02=5,T-01=2");
assert(sales.run('ship(wh,so.id).error'));
assert(sales.run('releaseOrder(wh,so.id).error'));
sales.run('const outbound=wh.works[0]; const sent=outbound.lines.find(l=>l.sku==="CAM").serial');
assert(sales.run('sent && outbound.lines.every(l=>!executeWorkLine(wh,outbound.id,l.lineNum).error)'));
sales.run('renderApp()');
assert.match(sales.elements.app.innerHTML,/Confirm shipment/);
assert(!sales.run('ship(wh,so.id).error'));
assert(sales.run('ship(wh,so.id).error'));
assert(sales.run('wh.shipments[0].status==="Shipped" && wh.loads[0].status==="Shipped"'));
assert.equal(sales.run('wh.stock.filter(r=>r.sku==="TEA").reduce((n,r)=>n+r.qty,0)'),10);
assert(!sales.run('wh.stock.some(r=>r.serial===sent)'));
sales.run('saveState()');
assert(load("FR02").run('warehouseState.tasks.some(t=>t.type==="pick" && t.serial && t.done)'));
console.log("FR02 sale, shortage rollback, wave, FEFO, serial and shipment OK");
