/* Maquette 3D de la plateforme E6 : CSS 3D + JavaScript simple, aucune bibliothèque. */
(function () {
  'use strict';
  var root = document.getElementById('m3d');
  if (!root) return;
  var stage = root.querySelector('.m3d-stage');
  var scene = root.querySelector('.m3d-scene');
  var panel = root.querySelector('.m3d-panel');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var COL = { admin: 'var(--cable-admin)', srv: 'var(--cable-srv)', usr: 'var(--cable-usr)', dmz: 'var(--cable-dmz)', lab: 'var(--cable-lab)', ink: 'var(--ink)', host: '#cfd7e1' };
  var PRESET = { iso: [58, -38], top: [2, 0], front: [84, 0] };
  var state = { rx: PRESET.iso[0], rz: PRESET.iso[1], exploded: false, sel: null };

  /* ——— Données : uniquement ce que décrit l'architecture du dossier E6 ——— */
  var ZONES = {
    p1: { name: 'Projet 1 · Infrastructure principale', text: '10 VM sur 4 VLAN, derrière un pare-feu pfSense. Un poste élève joint au domaine permet de tester les accès.' },
    lab: { name: 'Projet 2 · Salle de formation', text: 'Réseau isolé du projet 1 : un serveur Debian 13 et un poste client, sur un pont dédié.' }
  };
  var SLABS = [
    { id: 'v10', x: -330, y: -110, w: 110, h: 210, c: 'admin', label: 'VLAN 10 · ADMIN' },
    { id: 'v20', x: -210, y: -110, w: 110, h: 210, c: 'srv', label: 'VLAN 20 · SERVEURS' },
    { id: 'v30', x: -90, y: -110, w: 110, h: 210, c: 'usr', label: 'VLAN 30 · UTILISATEURS' },
    { id: 'v40', x: 30, y: -110, w: 110, h: 210, c: 'dmz', label: 'VLAN 40 · DMZ' },
    { id: 'lab', x: 190, y: -110, w: 140, h: 210, c: 'lab', label: 'SALLE TP · isolée' }
  ];
  var VMS = [
    { slab: 'v10', lx: 33, ly: 40, s: 44, code: 'ADM', name: 'ADMIN-01', vm: '110', zone: 'VLAN 10 · Administration', c: 'admin',
      roles: ['Poste d\u2019administration', 'Automatisation avec Ansible', 'Journaux centralisés en TLS (Rsyslog)'], zoneKey: 'p1' },
    { slab: 'v20', lx: 8, ly: 36, s: 44, code: 'AD', name: 'SRV-AD01', vm: '101', zone: 'VLAN 20 · Serveurs', c: 'srv',
      roles: ['Annuaire Active Directory (AD DS) et DNS', 'Autorité de certification interne', 'Source de temps NTP'], link: ['active-directory.html', 'Voir la fiche Active Directory'], zoneKey: 'p1' },
    { slab: 'v20', lx: 58, ly: 36, s: 44, code: 'GLPI', name: 'GLPI-01', vm: '103', zone: 'VLAN 20 · Serveurs', c: 'srv',
      roles: ['Gestion de parc et suivi des tickets'], link: ['glpi-debian12.html', 'Voir la fiche GLPI'], zoneKey: 'p1' },
    { slab: 'v20', lx: 8, ly: 92, s: 44, code: 'ZBX', name: 'ZABBIX-01', vm: '105', zone: 'VLAN 20 · Serveurs', c: 'srv',
      roles: ['Supervision des machines et des services'], zoneKey: 'p1' },
    { slab: 'v20', lx: 58, ly: 92, s: 44, code: 'NXT', name: 'NEXTCLOUD-01', vm: '104', zone: 'VLAN 20 · Serveurs', c: 'srv',
      roles: ['Espace de collaboration et de partage de fichiers'], zoneKey: 'p1' },
    { slab: 'v30', lx: 33, ly: 40, s: 44, code: 'PC', name: 'PC-ELEVE01', vm: '102', zone: 'VLAN 30 · Utilisateurs', c: 'usr',
      roles: ['Poste Windows 11 joint au domaine', 'Sert à tester l\u2019accès à GLPI, Nextcloud et à l\u2019intranet'], zoneKey: 'p1' },
    { slab: 'v40', lx: 8, ly: 36, s: 44, code: 'HAP', name: 'HAPROXY 1', vm: '111', zone: 'VLAN 40 · DMZ', c: 'dmz',
      roles: ['Répartiteur de charge devant l\u2019intranet', 'Adresse virtuelle partagée avec la VM 112 (VRRP)'], zoneKey: 'p1' },
    { slab: 'v40', lx: 58, ly: 36, s: 44, code: 'HAP', name: 'HAPROXY 2', vm: '112', zone: 'VLAN 40 · DMZ', c: 'dmz',
      roles: ['Second répartiteur de l\u2019intranet', 'Prend le relais de la VM 111'], zoneKey: 'p1' },
    { slab: 'v40', lx: 8, ly: 92, s: 44, code: 'WEB', name: 'WEB 1', vm: '108', zone: 'VLAN 40 · DMZ', c: 'dmz',
      roles: ['Serveur web Nginx de l\u2019intranet'], zoneKey: 'p1' },
    { slab: 'v40', lx: 58, ly: 92, s: 44, code: 'WEB', name: 'WEB 2', vm: '109', zone: 'VLAN 40 · DMZ', c: 'dmz',
      roles: ['Second serveur web Nginx de l\u2019intranet'], zoneKey: 'p1' },
    { slab: 'lab', lx: 40, ly: 38, s: 60, code: 'SRV', name: 'SRV-INFRA-SALLE-FORMATION', vm: '200', zone: 'Salle de formation', c: 'lab',
      roles: ['Debian 13', 'DHCP et DNS (BIND9)', 'Annuaire OpenLDAP et partages Samba', 'Serveur web Apache et GLPI'], link: ['salle-formation-e6.html', 'Voir la fiche Salle de formation'], zoneKey: 'lab' },
    { slab: 'lab', lx: 40, ly: 118, s: 60, code: 'CLT', name: 'CLT-01-SALLE-FORMATION', vm: '201', zone: 'Salle de formation', c: 'lab',
      roles: ['Poste client Debian 13', 'Sert à valider l\u2019adressage, les noms et les partages'], zoneKey: 'lab' }
  ];
  var FW = { x: -110, y: -196, w: 220, h: 46, name: 'FW-01 · pfSense', vm: '100', zone: 'Périmètre', c: 'ink',
    roles: ['Routage entre les VLAN', 'NAT vers Internet', 'Filtrage des flux entre zones et isolation des deux projets'], link: ['mise-en-conformite-e6.html', 'Voir la fiche Mise en conformité'] };

  /* ——— Construction ——— */
  function cuboid(o) {
    var el = document.createElement('div');
    el.className = 'bx' + (o.cls ? ' ' + o.cls : '');
    el.style.cssText = 'left:' + o.x + 'px;top:' + o.y + 'px;width:' + o.w + 'px;height:' + o.h + 'px;--c:' + o.c + ';--z0:' + o.z0 + 'px;--z1:' + o.z1 + 'px;' + (o.mix ? '--mix:' + o.mix + ';' : '');
    var d = o.d, hd = d / 2;
    function f(cls, css) { var i = document.createElement('i'); i.className = cls; i.style.cssText = css; el.appendChild(i); return i; }
    var top = f('t', 'width:' + o.w + 'px;height:' + o.h + 'px;transform:translateZ(' + d + 'px)');
    f('s', 'left:0;top:' + (o.h - hd) + 'px;width:' + o.w + 'px;height:' + d + 'px;transform:translateZ(' + hd + 'px) rotateX(90deg)');
    f('n', 'left:0;top:' + (-hd) + 'px;width:' + o.w + 'px;height:' + d + 'px;transform:translateZ(' + hd + 'px) rotateX(90deg)');
    f('e', 'left:' + (o.w - hd) + 'px;top:0;width:' + d + 'px;height:' + o.h + 'px;transform:translateZ(' + hd + 'px) rotateY(90deg)');
    f('w', 'left:' + (-hd) + 'px;top:0;width:' + d + 'px;height:' + o.h + 'px;transform:translateZ(' + hd + 'px) rotateY(90deg)');
    el._top = top;
    scene.appendChild(el);
    return el;
  }
  function addText(top, cls, html) { var s = document.createElement('span'); s.className = cls; s.innerHTML = html; top.appendChild(s); return s; }

  var HOST = { x: -350, y: -210, w: 700, h: 420, d: 16 };
  var host = cuboid({ x: HOST.x, y: HOST.y, w: HOST.w, h: HOST.h, d: HOST.d, c: COL.host, mix: '45%', z0: 0, z1: 0 });
  addText(host._top, 'host-lbl', 'HÔTE PROXMOX VE · pve-sio · 13 machines virtuelles');

  var net = cuboid({ x: -70, y: -262, w: 140, h: 34, d: 6, c: COL.srv, mix: '14%', z0: 10, z1: 190, cls: 'flat' });
  addText(net._top, 'big', 'INTERNET<small>box domestique</small>');

  var SZ = {}; // z des dalles
  var slabEls = {};
  SLABS.forEach(function (s) {
    var b = cuboid({ x: s.x, y: s.y, w: s.w, h: s.h, d: 8, c: COL[s.c], mix: '20%', z0: HOST.d, z1: 80 });
    addText(b._top, 'lbl', s.label);
    slabEls[s.id] = s;
  });

  /* bus vmbr */
  var bus1 = cuboid({ x: -330, y: -134, w: 470, h: 14, d: 3, c: COL.srv, mix: '60%', z0: HOST.d, z1: 80 });
  addText(bus1._top, 'lbl', '<span style="font-size:9px;top:0;left:6px;position:relative;line-height:12px">vmbr1 · trunk VLAN 802.1Q</span>');
  var bus2 = cuboid({ x: 190, y: -134, w: 140, h: 14, d: 3, c: COL.lab, mix: '60%', z0: HOST.d, z1: 80 });
  addText(bus2._top, 'lbl', '<span style="font-size:9px;top:0;left:6px;position:relative;line-height:12px">vmbr2 · SALLE_TP</span>');

  /* pare-feu */
  var fwEl = cuboid({ x: FW.x, y: FW.y, w: FW.w, h: FW.h, d: 22, c: COL.ink, z0: HOST.d, z1: 150, cls: 'pick dark' });
  addText(fwEl._top, 'big', 'pfSense<small>VM 100 · routage · filtrage</small>');

  var items = [];
  function makePick(el, data) {
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', data.name + ', machine virtuelle ' + data.vm + ', ' + data.zone);
    el._data = data;
    items.push(el);
    el.addEventListener('pointerenter', function () { el.classList.add('is-hot'); });
    el.addEventListener('pointerleave', function () { el.classList.remove('is-hot'); });
    el.addEventListener('focus', function () { el.classList.add('is-hot'); });
    el.addEventListener('blur', function () { el.classList.remove('is-hot'); });
    el.addEventListener('click', function () { if (!moved) select(el); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(el); } });
  }
  makePick(fwEl, FW);

  VMS.forEach(function (v) {
    var s = slabEls[v.slab];
    var el = cuboid({ x: s.x + v.lx, y: s.y + v.ly, w: v.s, h: v.s, d: 26, c: COL[v.c], mix: '34%', z0: HOST.d + 8, z1: 96, cls: 'pick' });
    addText(el._top, 'big', v.code + '<small>' + v.vm + '</small>');
    makePick(el, v);
  });

  /* ——— Panneau ——— */
  function showDefault() {
    panel.style.setProperty('--pc', 'var(--accent)');
    panel.innerHTML = '';
    var k = document.createElement('div'); k.className = 'kick'; k.textContent = 'PLATEFORME E6 · VUE D\u2019ENSEMBLE'; panel.appendChild(k);
    var h = document.createElement('h3'); h.textContent = 'Une plateforme, deux projets'; panel.appendChild(h);
    var p = document.createElement('p'); p.textContent = 'Treize machines virtuelles tournent sur un seul hôte Proxmox. Le pare-feu pfSense relie et sépare les zones : quatre VLAN pour l\u2019infrastructure principale, un réseau isolé pour la salle de formation.'; panel.appendChild(p);
    var ul = document.createElement('ul');
    ['Cliquez sur un cube pour voir le rôle de la machine', 'Faites glisser la maquette pour la faire tourner', '« Éclater les couches » sépare l\u2019hôte, le pare-feu, les réseaux et les machines'].forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    panel.appendChild(ul);
    var n = document.createElement('p'); n.className = 'note'; n.textContent = 'L\u2019hôte, le stockage et le pare-feu sont uniques : la haute disponibilité de l\u2019intranet est applicative, pas physique.'; panel.appendChild(n);
  }
  function select(el) {
    items.forEach(function (i) { i.classList.remove('is-sel'); });
    el.classList.add('is-sel');
    var d = el._data; state.sel = el;
    panel.style.setProperty('--pc', COL[d.c]);
    panel.innerHTML = '';
    var z = document.createElement('span'); z.className = 'zone'; z.textContent = d.zone; panel.appendChild(z);
    var h = document.createElement('h3'); h.textContent = d.name; panel.appendChild(h);
    var k = document.createElement('div'); k.className = 'kick'; k.textContent = 'MACHINE VIRTUELLE ' + d.vm; panel.insertBefore(k, h);
    var ul = document.createElement('ul');
    d.roles.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    panel.appendChild(ul);
    if (d.link) { var a = document.createElement('a'); a.className = 'go'; a.href = d.link[0]; a.textContent = d.link[1]; panel.appendChild(a); }
    if (d.zoneKey && ZONES[d.zoneKey]) { var n = document.createElement('p'); n.className = 'note'; n.textContent = ZONES[d.zoneKey].name + ' : ' + ZONES[d.zoneKey].text; panel.appendChild(n); }
  }
  showDefault();

  /* ——— Caméra ——— */
  function applyCam() {
    scene.style.setProperty('--rx', state.rx + 'deg');
    scene.style.setProperty('--rz', state.rz + 'deg');
  }
  function fit() {
    var w = stage.clientWidth;
    var s = Math.max(.42, Math.min(1.12, w / 840));
    scene.style.setProperty('--s', s);
  }
  function go(name) {
    scene.classList.add('tween');
    state.rx = PRESET[name][0]; state.rz = PRESET[name][1];
    applyCam();
    setTimeout(function () { scene.classList.remove('tween'); }, 850);
  }
  var drag = null, moved = false;
  stage.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button > 0) return;
    drag = { x: e.clientX, y: e.clientY, rx: state.rx, rz: state.rz };
    moved = false; scene.classList.remove('tween');
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
    moved = true; stage.classList.add('is-drag');
    state.rz = drag.rz + dx * .4;
    state.rx = Math.max(2, Math.min(88, drag.rx - dy * .3));
    applyCam();
  });
  window.addEventListener('pointerup', function () {
    drag = null; stage.classList.remove('is-drag');
    setTimeout(function () { moved = false; }, 0);
  });
  stage.addEventListener('keydown', function (e) {
    if (e.target !== stage) return;
    var step = 6, used = true;
    if (e.key === 'ArrowLeft') state.rz -= step;
    else if (e.key === 'ArrowRight') state.rz += step;
    else if (e.key === 'ArrowUp') state.rx = Math.min(88, state.rx + step);
    else if (e.key === 'ArrowDown') state.rx = Math.max(2, state.rx - step);
    else used = false;
    if (used) { e.preventDefault(); applyCam(); }
  });

  /* ——— Boutons ——— */
  root.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-view')); }); });
  var ex = root.querySelector('[data-explode]');
  ex.addEventListener('click', function () {
    state.exploded = !state.exploded;
    scene.classList.toggle('is-exploded', state.exploded);
    ex.setAttribute('aria-pressed', String(state.exploded));
    ex.textContent = state.exploded ? 'Regrouper les couches' : 'Éclater les couches';
  });
  var rs = root.querySelector('[data-reset]');
  rs.addEventListener('click', function () {
    state.exploded = false; scene.classList.remove('is-exploded');
    ex.setAttribute('aria-pressed', 'false'); ex.textContent = 'Éclater les couches';
    items.forEach(function (i) { i.classList.remove('is-sel'); });
    showDefault(); go('iso');
  });

  /* ——— Onglets 3D / plan 2D ——— */
  var tabs = root.querySelectorAll('.m3d-tabs button');
  var p3 = root.querySelector('.m3d-3d'), p2 = root.querySelector('.m3d-plan');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      var is3 = t.getAttribute('data-tab') === '3d';
      tabs.forEach(function (x) { x.setAttribute('aria-selected', String(x === t)); });
      p3.hidden = !is3; p2.hidden = is3;
      if (is3) fit();
    });
  });

  window.addEventListener('resize', fit);
  fit();
  /* Entrée : une seule rotation d'accueil, sautée si l'utilisateur réduit les animations. */
  if (!reduce) {
    state.rx = 70; state.rz = -110; applyCam();
    requestAnimationFrame(function () { requestAnimationFrame(function () { go('iso'); }); });
  } else { applyCam(); }
})();
