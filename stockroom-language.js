"use strict";

const stockroomLanguageKey = "stockroom_language";
let stockroomLanguage = "fr";
const stockroomSourceText = new WeakMap();
const stockroomSourceAttributes = new WeakMap();
const stockroomTextAttributes = ["aria-label", "title", "placeholder", "alt"];

function initStockroomLanguage() {
  const requested = new URL(window.location.href).searchParams.get("lang");
  let saved;
  try { saved = localStorage.getItem(stockroomLanguageKey); } catch {}
  stockroomLanguage = ["fr", "ru"].includes(requested) ? requested : saved === "ru" ? "ru" : "fr";
}

function changeStockroomLanguage(language) {
  stockroomLanguage = language === "ru" ? "ru" : "fr";
  try { localStorage.setItem(stockroomLanguageKey, stockroomLanguage); } catch {}
  if (window.location.protocol === "file:") return;
  const url = new URL(window.location.href);
  url.searchParams.set("lang", stockroomLanguage);
  window.history.replaceState(window.history.state, "", url);
}

function restoreStockroomLanguage() {
  const requested = new URL(window.location.href).searchParams.get("lang");
  if (!["fr", "ru"].includes(requested) || requested === stockroomLanguage) return false;
  stockroomLanguage = requested;
  return true;
}

function stockroomTextKey(text) {
  return text.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
}

function stockroomPhraseTable(pairs) {
  return new Map(pairs.trim().split("\n").map(line => {
    const [source, translation] = line.trim().split(" || ");
    return [stockroomTextKey(source), translation];
  }));
}

function stockroomText(value) {
  if (stockroomLanguage !== "ru" || typeof value !== "string" || !/[A-Za-zÀ-ÿ]/.test(value)) return value;
  const key = stockroomTextKey(value);
  const exact = stockroomRussianPhrases.get(key);
  if (exact) return value.replace(/\S(?:[\s\S]*\S)?/, () => exact);
  for (const [pattern, translation] of stockroomRussianPatterns) {
    if (pattern.test(key)) return value.replace(/\S(?:[\s\S]*\S)?/, () => key.replace(pattern, translation));
  }
  const segments = key.split(/( [·—→] )/);
  if (segments.length > 1) {
    const translated = segments.map(segment => stockroomText(segment)).join("");
    if (translated !== key) return value.replace(/\S(?:[\s\S]*\S)?/, () => translated);
  }
  return value;
}

function localizeStockroomView(root) {
  if (!root || typeof document.createTreeWalker !== "function") return;
  function localizeAttributes(element) {
    let records = stockroomSourceAttributes.get(element);
    for (const attribute of stockroomTextAttributes) {
      const current = element.getAttribute(attribute);
      if (!current) continue;
      const record = records?.[attribute];
      const source = record?.translation === current ? record.source : current;
      const translation = stockroomText(source);
      if (translation === current && !record) continue;
      if (!records) {
        records = {};
        stockroomSourceAttributes.set(element, records);
      }
      records[attribute] = { source, translation };
      if (translation !== current) element.setAttribute(attribute, translation);
    }
  }
  localizeAttributes(root);
  const walker = document.createTreeWalker(root, 1 | 4);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === 1) {
      localizeAttributes(node);
      continue;
    }
    const current = node.nodeValue;
    const record = stockroomSourceText.get(node);
    const source = record?.translation === current ? record.source : current;
    const translation = stockroomText(source);
    if (translation !== current || record) stockroomSourceText.set(node, { source, translation });
    if (translation !== current) node.nodeValue = translation;
  }
}

function localizeStockroomHeader() {
  document.documentElement.lang = stockroomLanguage;
  document.title = stockroomText("Stockroom — Mini WMS & Formation");
  const select = document.getElementById("app-language");
  if (select) select.value = stockroomLanguage;
  localizeStockroomView(document.querySelector(".app-header"));
}
