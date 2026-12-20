/* Mini-schéma de la plateforme E6 : zones surlignées selon le projet.
   Usage : <body data-minimap="srv,usr" data-minimap-caption="…"> ou <div data-infra-map="all"> */
(function(){
"use strict";
var Z=[
 {k:"admin",n:"ADMIN",c:"#7a4fc0",vm:1,w:40},
 {k:"srv",n:"SERVEURS",c:"#2b6cb0",vm:4,w:64},
 {k:"usr",n:"UTIL.",c:"#d9822b",vm:1,w:40},
 {k:"dmz",n:"DMZ",c:"#c2273d",vm:4,w:64},
 {k:"lab",n:"SALLE TP",c:"#4c8f2f",vm:2,w:46}];
function svg(hot){
 var all=hot.indexOf("all")>-1,on=function(k){return all||hot.indexOf(k)>-1};
 var x=12,o='<svg viewBox="0 0 304 190" role="img" aria-label="Plateforme : un hôte Proxmox, un pare-feu, quatre VLAN et une salle de formation" xmlns="http://www.w3.org/2000/svg" font-family="Chivo Mono,monospace">';
 o+='<rect x="1.5" y="1.5" width="301" height="187" rx="5" fill="#f6f7f3" stroke="#11181a" stroke-width="2"/>';
 o+='<text x="10" y="15" font-size="8" font-weight="700" fill="#11181a">pve-sio · 13 VM</text>';
 var fw=on("fw")||on("admin")||on("srv")||on("usr")||on("dmz");
 o+='<rect x="108" y="24" width="88" height="22" rx="3" fill="#11181a" opacity="'+(fw?1:.35)+'"/><text x="152" y="39" font-size="9" font-weight="700" text-anchor="middle" fill="var(--signal)">pfSense</text>';
 o+='<rect x="8" y="62" width="288" height="5" rx="2.5" fill="#11181a" opacity=".85"/><line x1="152" y1="46" x2="152" y2="62" stroke="#11181a" stroke-width="2"/>';
 Z.forEach(function(z){
  var h=on(z.k),op=h?1:.28;
  o+='<g opacity="'+op+'"><line x1="'+(x+z.w/2)+'" y1="67" x2="'+(x+z.w/2)+'" y2="84" stroke="'+z.c+'" stroke-width="2.5"/>';
  o+='<rect x="'+x+'" y="84" width="'+z.w+'" height="'+(h?96:96)+'" rx="3" fill="#fff" stroke="'+z.c+'" stroke-width="'+(h?3:1.5)+'"/>';
  o+='<rect x="'+x+'" y="84" width="'+z.w+'" height="16" rx="3" fill="'+z.c+'"/>';
  o+='<text x="'+(x+z.w/2)+'" y="95.5" font-size="6.6" font-weight="700" text-anchor="middle" fill="#fff">'+z.n+'</text>';
  for(var i=0;i<z.vm;i++){var cols=z.vm>2?2:1,cx=x+(z.w-(cols*20+(cols-1)*6))/2+(i%cols)*26,cy=108+Math.floor(i/cols)*26;
   o+='<rect x="'+cx+'" y="'+cy+'" width="20" height="20" rx="2" fill="'+z.c+'" opacity=".22" stroke="'+z.c+'" stroke-width="1.2"/><circle cx="'+(cx+5)+'" cy="'+(cy+5)+'" r="1.8" fill="'+z.c+'"/>'}
  o+='</g>';x+=z.w+6});
 return o+'</svg>'}
window.InfraMap={svg:svg};
var big=document.querySelector("[data-infra-map]");
if(big)big.innerHTML=svg((big.getAttribute("data-infra-map")||"all").split(","));
var b=document.body.getAttribute("data-minimap");
if(b){
 var hot=b.split(","),cap=document.body.getAttribute("data-minimap-caption")||"",
 head=document.querySelector("body>header"),a=document.createElement("aside");
 a.className="minimap";a.setAttribute("aria-label","Où se situe ce projet");
 a.innerHTML='<b>Où ça se situe</b>'+svg(hot)+(cap?'<p>'+cap+'</p>':'')+'<a href="architecture-projets.html" target="_top">Voir la maquette 3D ↗</a>';
 if(head&&head.parentNode)head.parentNode.insertBefore(a,head.nextSibling);else document.body.insertBefore(a,document.body.firstChild);
}
})();
