import{db}from"./firebase.js";
import{collection,doc,writeBatch,serverTimestamp,getDoc}from"https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
const $=s=>document.querySelector(s),key="trsFashionCart";
const read=()=>{try{return JSON.parse(localStorage.getItem(key)||"[]")}catch{return []}};
const money=n=>"৳"+Number(n||0).toLocaleString("en-US");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let cart=read();
let deliveryConfig={codEnabled:true,nonRefundable:false,defaultCharge:0,areas:[]};
let deliveryConfigReady=false;
let deliveryConfigConfigured=false;
let deliveryConfigPromise;
const deliveryText=n=>Number(n)<=0?"Free":money(n);
function total(){cart=read();return cart.reduce((n,x)=>{const unit=Number(x.price??x.unitPrice??x.salePrice??x.sellPrice??0);return n+(Number.isFinite(unit)?unit:0)*Math.max(1,Number(x.quantity)||1)},0)}
function selectedDelivery(){const select=$("#deliveryArea"),name=select?.value||"";if(!name)return{name:"",charge:0};const match=(deliveryConfig.areas||[]).find(a=>a.name===name);return{name,charge:match?Math.max(0,Number(match.charge)||0):Math.max(0,Number(deliveryConfig.defaultCharge)||0)}}
function updateCheckoutSummary(){
 const selected=selectedDelivery(),fee=selected.charge,subtotal=total();
 if($("#checkoutSubtotal"))$("#checkoutSubtotal").textContent=money(subtotal);
 if($("#checkoutDeliveryCharge"))$("#checkoutDeliveryCharge").textContent=selected.name?deliveryText(fee):money(0);
 if($("#checkoutTotal"))$("#checkoutTotal").textContent=money(subtotal+fee);
 const btn=$("#fullCheckoutForm [type=submit]");
 if(btn){const unavailable=!deliveryConfigConfigured||!deliveryConfig.areas.length;btn.disabled=deliveryConfig.codEnabled===false||unavailable||!selected.name;btn.textContent=deliveryConfig.codEnabled===false?"Cash on Delivery বন্ধ":unavailable?"Delivery Area সেট করা হয়নি":"অর্ডার কনফার্ম করুন"}
 if($("#checkoutPaymentNote"))$("#checkoutPaymentNote").textContent=deliveryConfig.codEnabled===false?"দুঃখিত, বর্তমানে Cash on Delivery বন্ধ রয়েছে। অর্ডার নেওয়া যাচ্ছে না.":(!deliveryConfigConfigured||!deliveryConfig.areas.length?"দুঃখিত, বর্তমানে ডেলিভারি এলাকা নির্ধারণ করা হয়নি। পরে আবার চেষ্টা করুন।":(deliveryConfig.nonRefundable?"পেমেন্ট: ক্যাশ অন ডেলিভারি। ডেলিভারি চার্জ বাতিল বা রিটার্নে ফেরতযোগ্য নয়।":"পেমেন্ট: ক্যাশ অন ডেলিভারি। ডেলিভারি চার্জ এলাকাভেদে নির্ধারিত।"))
}
function applyDeliveryOptions(){
 const select=$("#deliveryArea"),wrap=$("#deliveryAreaChoices");if(!select||!wrap)return;
 const previous=select.value,choices=Array.isArray(deliveryConfig.areas)?deliveryConfig.areas:[];
 select.innerHTML='<option value="">এলাকা নির্বাচন করুন</option>'+choices.map(a=>'<option value="'+esc(a.name)+'">'+esc(a.name)+'</option>').join("");
 if(choices.some(a=>a.name===previous))select.value=previous;
 wrap.innerHTML=choices.length?choices.map(a=>'<button type="button" class="delivery-area-choice'+(select.value===a.name?" selected":"")+'" data-area="'+esc(a.name)+'" aria-pressed="'+(select.value===a.name)+'"><span class="delivery-area-radio"></span><span class="delivery-area-name">'+esc(a.name)+'</span><strong>'+deliveryText(a.charge)+'</strong></button>').join(""):'<p class="delivery-area-unavailable">দুঃখিত, এখনো ডেলিভারি এলাকা নির্ধারণ করা হয়নি।</p>';
 updateCheckoutSummary()
}
async function loadDeliveryConfig(){
 deliveryConfigConfigured=false;
 try{
  const snap=await getDoc(doc(db,"storeSettings","deliveryCharges"));
  if(snap.exists()){
   const data=snap.data();
   deliveryConfig={codEnabled:data.codEnabled!==false,nonRefundable:data.nonRefundable===true,defaultCharge:Math.max(0,Number(data.defaultCharge)||0),areas:Array.isArray(data.areas)?data.areas.filter(a=>a&&typeof a.name==="string").map(a=>({name:a.name,charge:Math.max(0,Number(a.charge)||0)})):[]};
   deliveryConfigConfigured=deliveryConfig.areas.length>0;
  }
 }catch(err){console.error("Delivery settings unavailable:",err);deliveryConfig={codEnabled:true,nonRefundable:false,defaultCharge:0,areas:[]}}
 finally{deliveryConfigReady=true;applyDeliveryOptions()}
}

function showOrderSuccess(code){
 const existing=document.getElementById("orderSuccessModal");if(existing)existing.remove();
 const modal=document.createElement("div");modal.id="orderSuccessModal";modal.className="order-success-overlay";
 modal.innerHTML='<div class="order-success-modal" role="dialog" aria-modal="true" aria-labelledby="orderSuccessTitle"><div class="order-success-mark" aria-hidden="true">✓</div><h2 id="orderSuccessTitle">আপনার Order টি সফলভাবে সম্পন্ন হয়েছে</h2><p class="order-success-caption">আপনার অর্ডারটি আমরা পেয়েছি। নিচের Tracking Number দিয়ে অর্ডারের অবস্থা জানতে পারবেন।</p><div class="order-success-tracking"><span>Tracking Number</span><strong>'+esc(code)+'</strong></div><button type="button" class="order-success-ok" id="orderSuccessOk">OK</button></div>';
 document.body.appendChild(modal);document.body.classList.add("modal-open");
 document.getElementById("orderSuccessOk").addEventListener("click",()=>{window.location.href="./"});
 document.getElementById("orderSuccessOk").focus();
}

function save(next){localStorage.setItem(key,JSON.stringify(next));render()}
function render(){
 cart=read();
 const host=$("#fullCartContent");
 if(!cart.length){
  host.innerHTML='<div class="cart-empty-state"><h2>আপনার কার্ট খালি</h2><p>পছন্দের পণ্য কার্টে যোগ করে আবার আসুন।</p><a class="primary-button" style="display:inline-block" href="products.html">সকল পণ্য দেখুন</a></div>';
  $("#checkout").style.display="none";
  return;
 }
 const rows=cart.map((x,i)=>{
  const variants=Array.isArray(x.selectedVariants)?x.selectedVariants:[];
  const variantText=variants.map(v=>esc(v.group)+": "+esc(v.name)).join(" · ");
  return '<article class="full-cart-item"><div class="full-cart-thumb">'+(x.image?'<img src="'+esc(x.image)+'" alt="">':"")+'</div><div class="full-cart-info"><h3>'+esc(x.name)+'</h3>'+(variantText?'<p class="cart-variant-label">'+variantText+'</p>':"")+'<p>'+money(x.price)+'</p><div class="full-cart-controls"><button data-q="'+i+'" data-d="-1" aria-label="পরিমাণ কমান">−</button><span>'+Number(x.quantity||1).toLocaleString("en-US")+'</span><button data-q="'+i+'" data-d="1" aria-label="পরিমাণ বাড়ান">+</button><button class="remove-item" data-r="'+i+'">মুছে ফেলুন</button></div></div><strong class="full-cart-line-total">'+money(Number(x.price)*Number(x.quantity||1))+'</strong></article>';
 }).join("");
 host.innerHTML='<div class="full-cart-layout"><div class="full-cart-list">'+rows+'</div><aside class="cart-summary-card"><h2>অর্ডারের সারাংশ</h2><div class="cart-summary-line"><span>পণ্যের সংখ্যা</span><strong>'+cart.reduce((n,x)=>n+Number(x.quantity||1),0).toLocaleString("en-US")+'</strong></div><div class="cart-summary-line"><span>সাবটোটাল</span><strong>'+money(total())+'</strong></div><div class="cart-summary-line"><span>ডেলিভারি চার্জ</span><span>অর্ডার নিশ্চিতের সময় জানানো হবে</span></div><div class="cart-summary-line"><strong>সর্বমোট</strong><strong>'+money(total())+'</strong></div><button class="primary-button" id="showCheckout">অর্ডার সম্পন্ন করুন</button><a class="cart-continue" href="products.html">কেনাকাটা চালিয়ে যান</a></aside></div>';
 host.querySelectorAll("[data-q]").forEach(button=>button.onclick=()=>{const next=read(),i=Number(button.dataset.q);next[i].quantity=Math.max(1,Number(next[i].quantity||1)+Number(button.dataset.d));save(next)});
 host.querySelectorAll("[data-r]").forEach(button=>button.onclick=()=>{const next=read();next.splice(Number(button.dataset.r),1);save(next)});
 $("#showCheckout").onclick=async()=>{$("#checkout").style.display="block";cart=read();updateCheckoutSummary();if(deliveryConfigPromise)await deliveryConfigPromise;applyDeliveryOptions();updateCheckoutSummary();$("#checkout").scrollIntoView({behavior:"smooth"})};
 if(location.hash==="#checkout"&&cart.length){$("#checkout").style.display="block";cart=read();updateCheckoutSummary();if(deliveryConfigReady){applyDeliveryOptions();updateCheckoutSummary()}setTimeout(()=>$("#checkout").scrollIntoView({behavior:"smooth"}),180)}
}
$("#deliveryAreaChoices").addEventListener("click",e=>{const button=e.target.closest("[data-area]");if(!button)return;$("#deliveryArea").value=button.dataset.area;applyDeliveryOptions();});
$("#checkout").addEventListener("submit",async e=>{
 if(e.target.id!=="fullCheckoutForm")return;
 e.preventDefault();if(deliveryConfigPromise)await deliveryConfigPromise;cart=read();if(!cart.length)return;
 const phone=$("#customerPhone").value.replace(/[\s-]/g,"");
 if(!/^(\+?88)?01[3-9]\d{8}$/.test(phone)){$("#checkoutStatus").textContent="সঠিক বাংলাদেশি মোবাইল নম্বর লিখুন।";return}
 const btn=e.target.querySelector('[type="submit"]');btn.disabled=true;btn.textContent="অর্ডার পাঠানো হচ্ছে...";
 try{
  const chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",bytes=new Uint8Array(10);crypto.getRandomValues(bytes);
  const code="TRS"+Array.from(bytes,b=>chars[b%chars.length]).join("");
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(phone));
  const phoneHash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
  const orderItems=cart.map(item=>({productId:String(item.id),name:String(item.name),image:String(item.image||item.imageUrl||item.productImage||""),quantity:Number(item.quantity)||1,unitPrice:Number(item.price)||0,selectedVariants:Array.isArray(item.selectedVariants)?item.selectedVariants:[],variantSignature:String(item.variantSignature||"")}));
  const selected=selectedDelivery();if(!selected.name)throw new Error("ডেলিভারি এলাকা নির্বাচন করুন।");if(deliveryConfig.codEnabled===false)throw new Error("বর্তমানে Cash on Delivery বন্ধ রয়েছে।");if(!deliveryConfigConfigured)throw new Error("দোকানের Delivery Charge এখনো সেট করা হয়নি। পরে আবার চেষ্টা করুন।");const subtotal=total(),deliveryCharge=selected.charge;const order={trackingCode:code,customerName:$("#customerName").value.trim(),customerPhone:phone,customerAddress:$("#customerAddress").value.trim(),deliveryArea:selected.name,deliveryCharge,deliveryChargeNonRefundable:deliveryConfig.nonRefundable===true,totalAmount:subtotal+deliveryCharge,items:orderItems,itemCount:cart.reduce((n,item)=>n+Number(item.quantity||1),0),subtotal,status:"Pending",paymentMethod:"Cash on Delivery",createdAt:serverTimestamp()};
  const ref=doc(collection(db,"orders")),batch=writeBatch(db);
  batch.set(ref,order);batch.set(doc(db,"orderTracking",code),{orderId:ref.id,status:"Pending",phoneHash,itemCount:order.itemCount,subtotal:order.subtotal,createdAt:serverTimestamp()});
  await batch.commit();localStorage.setItem(key,"[]");$("#fullCheckoutForm").reset();render();updateCheckoutSummary();showOrderSuccess(code);
 }catch(err){console.error(err);$("#checkoutStatus").textContent=err.message||"অর্ডার জমা দেওয়া যায়নি। আবার চেষ্টা করুন."}
 finally{btn.disabled=false;btn.textContent="অর্ডার কনফার্ম করুন"}
});
if($("#year"))$("#year").textContent=new Date().getFullYear();
render();
updateCheckoutSummary();
deliveryConfigPromise=loadDeliveryConfig();