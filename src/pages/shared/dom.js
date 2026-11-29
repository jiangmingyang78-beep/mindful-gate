// Tiny DOM helpers shared by the extension's pages.

// h("button", { class: "primary", onclick: fn }, "Save") → <button class="primary">Save</button>
// Strings become text nodes, so user data is never parsed as HTML.
export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key.startsWith("on")) node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === "class") node.className = value;
    else if (key in node) node[key] = value;
    else node.setAttribute(key, value);
  }
  node.append(...children.flat().filter((c) => c != null && c !== false));
  return node;
}

export const byId = (id) => document.getElementById(id);

// Shows a message in the page's #toast element for a few seconds.
let toastTimer;
export function showToast(text, kind = "info") {
  const toast = byId("toast");
  if (!toast) return;
  toast.textContent = text;
  toast.dataset.kind = kind;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 7000);
}
