(function(){
"use strict";
var root=document.getElementById("vp");if(!root)return;
/* Canaux : onglets */
var tabs=root.querySelectorAll("[data-canal]"),panels=root.querySelectorAll("[data-panel]");
function pick(name,focus){tabs.forEach(function(t){var on=t.dataset.canal===name;t.setAttribute("aria-selected",String(on));t.tabIndex=on?0:-1;if(on&&focus)t.focus()});panels.forEach(function(p){p.hidden=p.dataset.panel!==name})}
tabs.forEach(function(t,i){t.addEventListener("click",function(){pick(t.dataset.canal)});t.addEventListener("keydown",function(e){var n=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!n)return;e.preventDefault();pick(tabs[(i+n+tabs.length)%tabs.length].dataset.canal,true)})});
pick("email");
/* Actualités */
var list=document.getElementById("vpList"),status=document.getElementById("vpStatus"),more=document.getElementById("vpMore"),srcBody=document.querySelector("#vpSources tbody");
var items=[],sources=[],date="",filter="all",limit=6;
var labels={email:"E-mail",sms:"SMS",appel:"Appel",qr:"QR code",general:"Général"};
function safe(u){try{var x=new URL(u);return x.protocol==="https:"?x.href:""}catch(e){return ""}}
function dstr(x){var d=new Date(x);return x&&!isNaN(d.getTime())?d.toLocaleDateString("fr-FR",{day:"2-digit",month:"short",year:"numeric"}):"Non daté"}
function render(){
var f=items.filter(function(x){return filter==="all"||x.category===filter});
list.replaceChildren();
f.slice(0,limit).forEach(function(it){
var li=document.createElement("li"),a=document.createElement("a");a.href=safe(it.link);a.target="_blank";a.rel="noopener noreferrer";
var tag=document.createElement("span");tag.className="vp-tag";tag.textContent=labels[it.category]||"Général";
var t=document.createElement("b");t.textContent=it.title;
var d=document.createElement("span");d.className="vp-desc";d.textContent=it.description||"";
var m=document.createElement("small");m.textContent=(it.source||"Source")+" · "+dstr(it.published);
a.append(tag,t);if(it.description)a.append(d);a.append(m);li.append(a);list.append(li)});
if(!f.length){var li=document.createElement("li");li.className="vp-empty";li.textContent="Aucun article pour ce canal pour le moment.";list.append(li)}
status.textContent=f.length+" article(s)"+(date?" · mis à jour le "+dstr(date):"");
more.hidden=f.length<=limit}
function renderSources(){srcBody.replaceChildren();sources.forEach(function(s){var tr=document.createElement("tr"),td=document.createElement("td"),a=document.createElement("a");a.href=safe(s.url)||"#";a.target="_blank";a.rel="noopener noreferrer";a.textContent=s.name;td.append(a);tr.append(td);[s.selected||"",s.status||""].forEach(function(v){var c=document.createElement("td");c.textContent=v;tr.append(c)});srcBody.append(tr)})}
root.querySelectorAll("[data-filter]").forEach(function(b){b.addEventListener("click",function(){filter=b.dataset.filter;limit=6;root.querySelectorAll("[data-filter]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});render()})});
more.addEventListener("click",function(){limit+=6;render()});
function load(d){items=(Array.isArray(d.items)?d.items:[]).filter(function(x){return x&&x.title&&safe(x.link)});items.sort(function(a,b){return(Date.parse(b.published)||0)-(Date.parse(a.published)||0)});sources=Array.isArray(d.sources)?d.sources:[];date=d.generated_at||"";renderSources();render()}
if(location.protocol==="file:"&&window.__VEILLE_OFFLINE__){load(window.__VEILLE_OFFLINE__);status.textContent+=" · copie hors ligne"}
else fetch("data/veille-phishing.json?v="+Date.now(),{cache:"no-store"}).then(function(r){if(!r.ok)throw Error("HTTP");return r.json()}).then(load).catch(function(){if(window.__VEILLE_OFFLINE__){load(window.__VEILLE_OFFLINE__);status.textContent+=" · copie hors ligne"}else status.textContent="Articles indisponibles pour le moment."});
})();
