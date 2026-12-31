// Simulador: um iPhone em volta do app de verdade. Num celular de verdade, abre o app direto.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, h = document.documentElement;
  if (innerWidth < 500) { location.replace('./'); return; }
  var tela = $('tela'), carregado = false, t1, t2;
  function medir() { h.style.setProperty('--z', Math.max(.55, Math.min(1.25, (innerHeight - 40) / 880)).toFixed(4)); }
  function relogio() {
    var d = new Date();
    $('hora').textContent = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    $('dia').textContent = d.getDate(); $('semana').textContent = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
  }
  function mostrarApp() { if (carregado && tela.classList.contains('aberto')) { clearTimeout(t2); t2 = setTimeout(function () { $('abertura').classList.add('some'); }, 650); } }
  function abrir() {
    clearTimeout(t1); $('janela').hidden = false; $('janela').getBoundingClientRect();
    tela.classList.add('aberto'); $('inicio').hidden = false; $('dica').hidden = true; mostrarApp();
  }
  function fechar() { tela.classList.remove('aberto'); $('inicio').hidden = true; t1 = setTimeout(function () { $('janela').hidden = true; }, 450); }
  $('quadro').addEventListener('load', function () { carregado = true; mostrarApp(); });
  $('abrir').addEventListener('click', abrir); $('inicio').addEventListener('click', fechar);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar(); });
  $('momentos').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    Array.prototype.forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b); });
    try { sessionStorage.setItem('ricalias-tela', 'inicio'); } catch (x) {}
    carregado = false; $('abertura').classList.remove('some'); $('quadro').contentWindow.location.replace(b.dataset.url); abrir();
  });
  addEventListener('resize', medir); medir(); relogio(); setInterval(relogio, 5000);
})();
