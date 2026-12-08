import { titleToFrench, toFrench } from "./translate";

// attributes people actually read or hear
const ATTRS = ["aria-label", "title", "placeholder", "alt", "aria-description", "aria-roledescription"] as const;
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "CODE", "PRE"]);
const SKIP_SELECTOR = "[translate='no'], [data-no-translate], [contenteditable='true']";

/**
 * swaps the interface into french while the lsf mode is on.
 *
 * react keeps its own copy of every string, so changing a text node's value
 * in place is safe: when react updates that node it writes the new english,
 * the observer sees it and translates it again. nothing is added or removed
 * from the page, only the words change. returns a function that puts the
 * english back.
 */
export function startFrench(root: HTMLElement): () => void {
  const original = new Map<Text, string>();
  const written = new WeakMap<Text, string>();
  const attrOriginal = new Map<Element, Map<string, string>>();
  const attrWritten = new WeakMap<Element, Map<string, string>>();

  const skip = (el: Element | null): boolean => {
    if (!el) return true;
    if (SKIP_TAGS.has(el.tagName)) return true;
    return el.closest(SKIP_SELECTOR) !== null;
  };

  const doText = (node: Text) => {
    const value = node.nodeValue ?? "";
    if (written.get(node) === value) return;
    if (skip(node.parentElement)) return;
    // an element can carry its own french when one english word means two things
    const own = node.parentElement?.dataset.fr;
    const fr = own && node.parentElement?.childNodes.length === 1 ? own : toFrench(value);
    if (!fr || fr === value) return;
    original.set(node, value);
    written.set(node, fr);
    node.nodeValue = fr;
  };

  const doAttr = (el: Element, name: string) => {
    const value = el.getAttribute(name);
    if (value === null) return;
    if (attrWritten.get(el)?.get(name) === value) return;
    const fr = toFrench(value);
    if (!fr || fr === value) return;
    if (!attrOriginal.has(el)) attrOriginal.set(el, new Map());
    if (!attrWritten.has(el)) attrWritten.set(el, new Map());
    attrOriginal.get(el)!.set(name, value);
    attrWritten.get(el)!.set(name, fr);
    el.setAttribute(name, fr);
  };

  const doElement = (el: Element) => {
    if (skip(el)) return;
    for (const a of ATTRS) if (el.hasAttribute(a)) doAttr(el, a);
  };

  const walk = (start: Node) => {
    if (start.nodeType === Node.TEXT_NODE) return doText(start as Text);
    if (start.nodeType !== Node.ELEMENT_NODE) return;
    const el = start as Element;
    if (skip(el)) return;
    doElement(el);
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: (n) =>
        n.nodeType === Node.ELEMENT_NODE && SKIP_TAGS.has((n as Element).tagName)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT,
    });
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (n.nodeType === Node.TEXT_NODE) doText(n as Text);
      else doElement(n as Element);
    }
  };

  let lastTitle = "";
  let titleEn = document.title;
  const doTitle = () => {
    if (document.title === lastTitle) return;
    titleEn = document.title;
    const fr = titleToFrench(document.title);
    lastTitle = fr ?? document.title;
    if (fr) document.title = fr;
  };

  walk(root);
  doTitle();

  const observer = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "characterData") doText(r.target as Text);
      else if (r.type === "attributes" && r.attributeName) doAttr(r.target as Element, r.attributeName);
      else r.addedNodes.forEach(walk);
    }
    doTitle();
  });
  observer.observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: [...ATTRS],
  });
  const titleEl = document.querySelector("title");
  const titleObserver = new MutationObserver(doTitle);
  if (titleEl) titleObserver.observe(titleEl, { childList: true, characterData: true, subtree: true });

  // forget nodes react has thrown away, so a long session doesn't hoard them
  const prune = window.setInterval(() => {
    original.forEach((_, node) => !node.isConnected && original.delete(node));
    attrOriginal.forEach((_, el) => !el.isConnected && attrOriginal.delete(el));
  }, 30_000);

  return () => {
    observer.disconnect();
    titleObserver.disconnect();
    window.clearInterval(prune);
    original.forEach((en, node) => {
      if (node.nodeValue === written.get(node)) node.nodeValue = en;
    });
    attrOriginal.forEach((attrs, el) => {
      attrs.forEach((en, name) => {
        if (el.getAttribute(name) === attrWritten.get(el)?.get(name)) el.setAttribute(name, en);
      });
    });
    original.clear();
    attrOriginal.clear();
    if (document.title === lastTitle) document.title = titleEn;
  };
}
