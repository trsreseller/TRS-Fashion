import { db } from "./firebase.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

function setImage(host, className, url, alt) {
  if (!host || !url) return;
  let image = host.querySelector("img." + className);
  if (!image) {
    image = document.createElement("img");
    image.className = className;
    host.prepend(image);
  }
  image.src = url;
  image.alt = alt || "TRS FASHION";
}
async function applyStoreSettings() {
  try {
    const snap = await getDoc(doc(db, "storeSettings", "general"));
    if (!snap.exists()) return;
    const data = snap.data();
    const brand = document.querySelector(".site-header .brand");
    const name = data.siteName || "TRS FASHION";
    if (brand && data.headerLogo) setImage(brand, "site-header-logo", data.headerLogo, name);
    else if (brand && data.siteName) brand.textContent = name;
    if (data.siteName) document.title = document.title.replace("TRS FASHION", name);
    if (data.footerLogo) setImage(document.querySelector(".footer-logo-slot"), "site-footer-logo", data.footerLogo, name);
    if (data.sidebarLogo) setImage(document.querySelector(".drawer-head"), "site-sidebar-logo", data.sidebarLogo, name);
    if (data.faviconLogo) {
      let icon = document.querySelector('link[rel="icon"]');
      if (!icon) { icon = document.createElement("link"); icon.rel = "icon"; document.head.append(icon); }
      icon.href = data.faviconLogo;
    }
    if (data.announcementVisible && data.announcementText && document.querySelector(".site-header") && !document.querySelector(".store-announcement")) {
      const bar = document.createElement("div");
      bar.className = "store-announcement";
      bar.textContent = data.announcementText;
      document.querySelector(".site-header").insertAdjacentElement("afterend", bar);
    }
  } catch (error) {
    console.error("Store branding settings could not be loaded:", error);
  }
}
applyStoreSettings();
