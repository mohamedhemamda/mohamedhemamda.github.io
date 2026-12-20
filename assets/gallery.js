(function(){
function init(){
  var shots=[].slice.call(document.querySelectorAll('.gallery button[data-full]'));
  if(!shots.length||!window.HTMLDialogElement)return;
  var d=document.createElement('dialog');d.className='lightbox';
  d.innerHTML='<div class="lb-bar"><button type="button" data-a="prev">‹ Précédente</button><button type="button" data-a="next">Suivante ›</button><button type="button" data-a="close">Fermer</button></div><img alt=""><p></p>';
  document.body.appendChild(d);var img=d.querySelector('img'),cap=d.querySelector('p'),i=0;
  function show(n){i=(n+shots.length)%shots.length;var b=shots[i];img.src=b.dataset.full;img.alt=b.dataset.cap||'';cap.textContent=b.dataset.cap||''}
  shots.forEach(function(b,n){b.addEventListener('click',function(){show(n);d.showModal()})});
  d.addEventListener('click',function(e){var a=e.target.dataset&&e.target.dataset.a;if(a==='close'||e.target===d)d.close();else if(a==='prev')show(i-1);else if(a==='next')show(i+1)});
  d.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
