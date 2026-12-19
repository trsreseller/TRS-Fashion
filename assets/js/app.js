import { db } from "./firebase.js";
import { collection, getDocs, query, where, limit } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const productGrid = document.querySelector("#productGrid");
const categoryFilter = document.querySelector("#categoryFilter");
const productSearch = document.querySelector("#productSearch");
const cartCount = document.querySelector("#cartCount");
const toast = document.querySelector("#toast");
let products = [];
let toastTimer;

function readCart(){try{return JSON.parse(localStorage.getItem("trsFashionCart")||"[]")}catch{return []}}
function updateCartCount(){cartCount.textContent=readCart().reduce((sum,item)=>sum+(Number(item.quantity)||1),0)}
function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2200)}
function money(value){const n=Number(value);return Number.isFinite(n)?`৳${n.toLocaleString("en-BD")}`:"Price on request"}
function productName(p){return p.name||p.title||"Untitled product"}
function productImage(p){return p.image||p.imageUrl||(Array.isArray(p.images)?p.images[0]:"")||""}
function renderProducts(){
 const term=productSearch.value.trim().toLowerCase(),cat=categoryFilter.value;
 const filtered=products.filter(p=>(!cat||String(p.category||p.categoryName||"")===cat)&&(!term||productName(p).toLowerCase().includes(term)||String(p.sku||"").toLowerCase().includes(term)));
 if(!filtered.length){productGrid.innerHTML='<div class="empty-state">No products found. Please check back soon.</div>';return}
 productGrid.innerHTML=filtered.map(p=>{const id=String(p.id||p.productId||p.sku||"");const img=productImage(p);return `<article class="product-card"><div class="product-image">${img?`<img src="${escapeHtml(img)}" alt="${escapeHtml(productName(p))}" loading="lazy" onerror="this.remove()">`:'<div class="product-placeholder">TRS</div>'}</div><div class="product-info"><h3>${escapeHtml(productName(p))}</h3><div class="product-price">${money(p.salePrice??p.sellPrice??p.price)}</div><button class="add-button" data-add="${escapeHtml(id)}">ADD TO BAG +</button></div></article>`}).join("");
 productGrid.querySelectorAll("[data-add]").forEach(btn=>btn.addEventListener("click",()=>addToCart(btn.dataset.add)));
}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function addToCart(id){const p=products.find(x=>String(x.id||x.productId||x.sku||"")===String(id));if(!p){notify("Product could not be added.");return}const cart=readCart();const existing=cart.find(x=>String(x.id)===String(id));if(existing)existing.quantity=(Number(existing.quantity)||1)+1;else cart.push({id,name:productName(p),price:Number(p.salePrice??p.sellPrice??p.price)||0,image:productImage(p),quantity:1});localStorage.setItem("trsFashionCart",JSON.stringify(cart));updateCartCount();notify("Added to your bag.");}
async function loadProducts(){
 try{const snap=await getDocs(query(collection(db,"products"),limit(100)));products=snap.docs.map(doc=>({id:doc.id,...doc.data()}));const categories=[...new Set(products.map(p=>String(p.category||p.categoryName||"").trim()).filter(Boolean))].sort();categoryFilter.innerHTML='<option value="">All categories</option>'+categories.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");renderProducts();}
 catch(error){console.error("Unable to load products:",error);productGrid.innerHTML='<div class="empty-state">Our collection is being prepared. Please visit again shortly.</div>';}
}
document.querySelector("#year").textContent=new Date().getFullYear();
document.querySelector("#menuToggle").addEventListener("click",()=>document.querySelector("#mobileMenu").classList.toggle("open"));
document.querySelectorAll("#mobileMenu a").forEach(a=>a.addEventListener("click",()=>document.querySelector("#mobileMenu").classList.remove("open")));
document.querySelector("#cartButton").addEventListener("click",()=>notify("Cart page is coming in the next setup step."));
document.querySelector("#accountButton").addEventListener("click",()=>notify("Customer account is coming in the next setup step."));
document.querySelector("#searchToggle").addEventListener("click",()=>{document.querySelector("#shop").scrollIntoView({behavior:"smooth"});productSearch.focus()});
productSearch.addEventListener("input",renderProducts);categoryFilter.addEventListener("change",renderProducts);
document.querySelectorAll("[data-category]").forEach(link=>link.addEventListener("click",()=>{categoryFilter.value=link.dataset.category;renderProducts()}));
updateCartCount();loadProducts();