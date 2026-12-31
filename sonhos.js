// Sonhos do grupo: lista, formulário e desenho automático.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, meus = {}, novo = null;
  try { meus = JSON.parse(localStorage.getItem('ricalias-sonhos2') || '{}') || {}; } catch (e) {}
  function guardar() { try { localStorage.setItem('ricalias-sonhos2', JSON.stringify(meus)); } catch (e) {} }
  function el(t, txt) { var e = document.createElement(t); if (txt != null) e.textContent = txt; return e; }
  // Nada sai do aparelho sozinho: o sonho vai inteiro dentro do link que a pessoa manda no grupo.
  function valido(s) {
    var c = s && s.cena;
    return c && typeof s.id === 'string' && typeof s.nome === 'string' && typeof s.sonho === 'string' && typeof c.titulo === 'string' && Array.isArray(c.pecas) &&
      DESENHO.fundos.indexOf(c.fundo) >= 0 && DESENHO.horas.indexOf(c.hora) >= 0 && c.pecas.every(function (p) { return DESENHO.pecas.indexOf(p) >= 0; }) &&
      { id: s.id.slice(0, 40), nome: s.nome.slice(0, 24), sonho: s.sonho.slice(0, 140), cena: { titulo: c.titulo.slice(0, 28), fundo: c.fundo, hora: c.hora, pecas: c.pecas.slice(0, 3) }, semente: s.semente >>> 0 };
  }
  function link(s) {
    var t = btoa(String.fromCharCode.apply(null, new TextEncoder().encode(JSON.stringify(s)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return new URL('./', location.href).href.split(/[?#]/)[0] + '#sonho=' + t;
  }
  function receber(t) {
    try {
      var s = valido(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); }))));
      if (!s) return; if (!meus[s.id] && Object.keys(meus).length < 200) { meus[s.id] = s; guardar(); } novo = s.id;
    } catch (e) {}
  }
  function mandar(s) {
    var texto = 'Meu sonho no Ricalias: ' + s.sonho, url = link(s);
    if (navigator.share) navigator.share({ text: texto, url: url }).catch(function () {});
    else open('https://wa.me/?text=' + encodeURIComponent(texto + ' ' + url), '_blank', 'noopener');
  }
  function botao(t, f) { var x = el('button', t); x.type = 'button'; x.className = 'apagar'; x.addEventListener('click', function () { f(x); }); return x; }
  function cartao(s) {
    var li = el('li'), f = el('figure'), im = el('img'), fc = el('figcaption');
    im.src = DESENHO.url(s.cena, s.semente); im.width = 600; im.height = 760; im.alt = '';
    fc.append(el('b', s.cena.titulo), el('i', s.nome), el('span', s.sonho));
    if (meus[s.id]) { var d = el('div'); d.className = 'acoessonho'; d.append(botao('Mandar no grupo', function () { mandar(s); }), botao('Apagar', function (x) { apagar(s, li, x); })); fc.append(d); }
    f.append(im, fc); li.append(f); li.dataset.id = s.id; return li;
  }
  function listar(doGrupo) {
    var vistos = {};
    doGrupo.forEach(function (s) { vistos[s.id] = 1; $('posters').prepend(cartao(s)); });
    Object.keys(meus).forEach(function (id) { var s = valido(meus[id]); if (s && !vistos[id]) $('posters').prepend(cartao(s)); });
    var li = novo && document.querySelector('#posters [data-id="' + CSS.escape(novo) + '"]'); if (li) { $('posters').prepend(li); TELAS.abrir('premio', 'sonhos'); }
  }
  function apagar(s, li, x) {
    if (x.dataset.certeza !== '1') { x.dataset.certeza = '1'; x.textContent = 'Toque de novo para apagar'; setTimeout(function () { x.dataset.certeza = ''; x.textContent = 'Apagar'; }, 4000); return; }
    delete meus[s.id]; guardar(); li.remove();
  }
  function limpo(t) { return t.normalize('NFC').replace(/\s+/g, ' ').trim(); }
  function enviar(e) {
    e.preventDefault();
    var nome = limpo($('sonhonome').value).slice(0, 24), sonho = limpo($('sonhotexto').value).slice(0, 140);
    $('sonhoerro').textContent = '';
    if (nome.length < 2 || sonho.length < 4) { $('sonhoerro').textContent = 'Escreva seu nome e o sonho.'; return; }
    var s = { id: Date.now().toString(36) + '-' + crypto.getRandomValues(new Uint32Array(1))[0].toString(16), nome: nome, sonho: sonho, cena: cenaPorPalavras(sonho), semente: crypto.getRandomValues(new Uint32Array(1))[0] };
    meus[s.id] = s; guardar();
    try { localStorage.setItem('ricalias-nome', nome); } catch (x) {}
    var li = cartao(s); li.className = 'novo'; $('posters').prepend(li);
    $('sonhotexto').value = ''; contar(); $('novosonho').close(); scrollTo({ top: 0, behavior: 'instant' });
  }
  function contar() { $('sonhoconta').textContent = $('sonhotexto').value.length + ' de 140'; }
  $('sonhoform').addEventListener('submit', enviar);
  $('sonhotexto').addEventListener('input', contar);
  $('sonhofechar').addEventListener('click', function () { $('novosonho').close(); });
  $('novosonho').addEventListener('click', function (e) { if (e.target === this) this.close(); });
  window.SONHOS = { receber: receber, pronto: function (doGrupo) {
    $('adicionar').addEventListener('click', function () {
      try { if (!$('sonhonome').value) $('sonhonome').value = localStorage.getItem('ricalias-nome') || ''; } catch (e) {}
      contar(); $('sonhoerro').textContent = ''; $('novosonho').showModal(); ($('sonhonome').value ? $('sonhotexto') : $('sonhonome')).focus();
    });
    listar(doGrupo || []);
  } };
})();
