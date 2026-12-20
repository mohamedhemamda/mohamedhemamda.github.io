(function(){var K='palette-baie',R=document.documentElement;
function get(){try{return localStorage.getItem(K)}catch(e){return null}}
function apply(v){if(v&&v!=='jaune')R.setAttribute('data-theme',v);else R.removeAttribute('data-theme')}
apply(get());
window.PaletteBaie={set:function(v){apply(v);try{localStorage.setItem(K,v)}catch(e){}sync()}};
function sync(){var v=R.getAttribute('data-theme')||'jaune';document.querySelectorAll('.palette button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.p===v)})}
document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('.palette button').forEach(function(b){b.addEventListener('click',function(){PaletteBaie.set(b.dataset.p)})});sync()});
})();
