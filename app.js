(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };

function abrir(r) { $('entrada').hidden = true; $('topo').innerHTML = r.topo; $('conteudo').innerHTML = r.resto; iniciar(r.bolao); TELAS.pronto(); SONHOS.pronto(r.sonhos); }
function pedir(msg) { $('entrada').hidden = false; $('erro').textContent = msg || ''; }
// O conteúdo vem cifrado (dados.json). A senha do grupo abre, e o aparelho guarda só a chave.
var CHAVE = 'ricalias-chave', b64 = function (t) { return Uint8Array.from(atob(t), function (c) { return c.charCodeAt(0); }); };
async function baixar() { var r = await fetch('dados.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('rede'); return r.json(); }
async function decifrar(d, k) { var t = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(d.iv) }, k, b64(d.dados)); return JSON.parse(new TextDecoder().decode(t)); }
async function carregar() {
  var g = null; try { g = localStorage.getItem(CHAVE); } catch (e) {}
  if (!g) return pedir('');
  var d; try { d = await baixar(); } catch (e) { return pedir('Sem conexão. Tente de novo.'); }
  var r; try { r = await decifrar(d, await crypto.subtle.importKey('raw', b64(g), 'AES-GCM', false, ['decrypt'])); } catch (e) { return pedir(''); }
  abrir(r);
}
async function entrar(senha) {
  $('entrar').disabled = true; $('erro').textContent = '';
  var d, r;
  try { d = await baixar(); } catch (e) { $('entrar').disabled = false; return pedir('Sem conexão. Tente de novo.'); }
  try {
    var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha.trim().normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    var k = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b64(d.sal), iterations: d.voltas }, base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
    r = await decifrar(d, k);
    try { localStorage.setItem(CHAVE, btoa(String.fromCharCode.apply(null, new Uint8Array(await crypto.subtle.exportKey('raw', k))))); } catch (e) {}
  } catch (e) { $('entrar').disabled = false; return pedir('Senha errada. Confira no grupo.'); }
  $('entrar').disabled = false; abrir(r);
}
$('form').addEventListener('submit', function (e) { e.preventDefault(); entrar($('senha').value); });
$('ver').addEventListener('click', function () { var m = $('senha').type === 'password'; $('senha').type = m ? 'text' : 'password'; this.textContent = m ? 'Esconder' : 'Mostrar'; this.setAttribute('aria-pressed', m); });
// Link com a senha depois do #: entra direto e tira a senha do endereço.
var convite = ''; try { convite = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
if (convite === 'numeros') convite = '';
if (convite.indexOf('sonho=') === 0) { SONHOS.receber(convite.slice(6)); convite = ''; history.replaceState(null, '', location.pathname + location.search); }
if (convite) { history.replaceState(null, '', location.pathname + location.search); entrar(convite); } else carregar(false);

function iniciar(B) {
  var teste = new URLSearchParams(location.search).get('teste');
  teste = /^\d{1,4}$/.test(teste || '') ? Number(teste) : null;
  var concurso = teste || B.concurso, inicio = Date.parse(B.sorteio);
  var chave = 'ricalias-' + concurso, buscando = false;
  var NOMES = { 6: 'sena', 5: 'quina', 4: 'quadra' };
  var oficial = teste ? null : B.resultado, marcas = [];
  try {
    var g = JSON.parse(localStorage.getItem(chave) || '{}');
    if (!oficial && g.oficial && validas(g.oficial.dezenas)) oficial = g.oficial;
    if (Array.isArray(g.marcas)) marcas = g.marcas.filter(function (n) { return n >= 1 && n <= 60; }).slice(0, 6);
  } catch (e) {}

  function guardar() { try { localStorage.setItem(chave, JSON.stringify({ oficial: oficial, marcas: marcas })); } catch (e) {} }
  function validas(d) {
    return Array.isArray(d) && d.length === 6 && new Set(d).size === 6 &&
      d.every(function (n) { return Number.isInteger(n) && n >= 1 && n <= 60; });
  }
  function dois(n) { return String(n).padStart(2, '0'); }
  function reais(v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
  function comb(n, k) { if (k < 0 || k > n) return 0; var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }
  function el(tag, classe, texto) { var e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; }

  // Um jogo com mais de 6 números ganha várias vezes: cada combinação de 6 conta.
  function premiosDoJogo(total, acertos) {
    var r = {};
    [6, 5, 4].forEach(function (f) { var q = comb(acertos, f) * comb(total - acertos, 6 - f); if (q) r[f] = q; });
    return r;
  }

  var nossos = new Set(); B.jogos.forEach(function (j) { j.n.forEach(function (n) { nossos.add(n); }); });
  for (var n = 1; n <= 60; n++) (function (n) {
    var b = el('button', nossos.has(n) ? 'nosso' : '', dois(n)); b.type = 'button'; b.dataset.n = n;
    b.addEventListener('click', function () {
      if (oficial) return;
      var i = marcas.indexOf(n);
      if (i >= 0) marcas.splice(i, 1);
      else if (marcas.length < 6) marcas.push(n);
      else { aviso2('Já são seis números. Toque em um marcado para trocar.'); return; }
      aviso2(''); guardar(); desenhar();
    });
    $('grade').appendChild(b);
  })(n);
  B.pessoas.slice().sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); }).forEach(function (p) {
    var li = el('li', '', p); if (B.duasCotas.indexOf(p) >= 0) { li.append(' '); li.append(el('small', '', '2 cotas')); }
    $('pessoas').appendChild(li);
  });
  // Quem recebe o quê: as cotas de quem divide passam 1/35 para a dona do jogo de fora, e o jogo dela se divide igual.
  function dividir(nosso, dela, real) {
    var de = (B.parceiros || [])[0], fora = B.foraDaDivisao || [], cotas = function (p) { return B.duasCotas.indexOf(p) >= 0 ? 2 : 1; };
    var juntas = B.pessoas.reduce(function (s, p) { return s + (fora.indexOf(p) < 0 ? cotas(p) : 0); }, 0), partes = juntas + 1, pote = nosso * juntas / B.cotas;
    var valor = function (v) { return !v ? (real ? 'R$ 0' : 'não recebe') : real ? reais(v) : Math.floor(v).toLocaleString('pt-BR'); };
    $('divisaobase').textContent = real ? 'Valores do resultado oficial.' : 'Exemplo em reais, com um prêmio de R$ 1 bilhão.';
    $('partes').textContent = '';
    B.pessoas.concat(de.quem).sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); }).forEach(function (p) {
      var ela = p === de.quem, so = fora.indexOf(p) >= 0, n = ela ? 1 : cotas(p), tr = el('tr'), th = el('th', '', p); th.scope = 'row';
      if (ela || so || n > 1) th.append(el('small', '', ela ? 'tem jogo próprio' : so ? 'não divide com a ' + de.quem : n + ' cotas'));
      tr.append(th, el('td', '', valor(so ? nosso * n / B.cotas : pote * n / partes)), el('td', '', so ? 'não recebe' : valor(dela * n / partes)));
      $('partes').append(tr);
    });
  }

  function aviso(t) { $('aviso').textContent = t; }
  function aviso2(t) { $('aviso2').textContent = t; }
  function bola(n, classe) { return el('span', 'bola' + (classe ? ' ' + classe : ''), dois(n)); }

  function valer() {
    var g = Number($('ganhadores').value);
    $('quantia').textContent = Math.floor(B.premioEstimado / B.cotas / g).toLocaleString('pt-BR');
    $('rotulo').textContent = g === 1 ? 'se a nossa for a única aposta a acertar a sena' : 'se ' + g + ' apostas acertarem a sena, com a nossa';
  }
  $('ganhadores').addEventListener('input', valer); valer();
  function plural(n, s, p) { return n + ' ' + (n === 1 ? s : p); }

  function relogio() {
    var m = Math.ceil(Math.max(0, inicio - Date.now()) / 60000), v = [[Math.floor(m / 1440), 'dia', 'dias'], [Math.floor(m % 1440 / 60), 'hora', 'horas'], [m % 60, 'minuto', 'minutos']];
    if (!v[0][0]) v.shift();
    var r = $('relogio'); r.textContent = '';
    v.forEach(function (x) { var d = el('div'); d.append(el('b', '', x[0]), el('span', '', x[0] === 1 ? x[1] : x[2])); r.append(d); });
  }

  function desenhar() {
    var dez = oficial ? oficial.dezenas.slice() : marcas.slice(), tem = dez.length > 0, completo = dez.length === 6;
    var antes = !teste && Date.now() < inicio;
    document.querySelectorAll('#grade button').forEach(function (b) {
      var s = dez.indexOf(Number(b.dataset.n)) >= 0;
      b.classList.toggle('sorteado', s); b.setAttribute('aria-pressed', s);
    });
    $('grade').classList.toggle('fixa', !!oficial);
    $('limpar').hidden = !!oficial || !tem;
    $('conferir').hidden = !!oficial || antes;

    var saiu = $('saiu'), assina = dez.join(); saiu.hidden = !tem;
    if (saiu.dataset.a !== assina) {
      saiu.dataset.a = assina; saiu.textContent = '';
      if (tem) for (var i = 0; i < 6; i++) saiu.appendChild(dez[i] ? bola(dez[i], nossos.has(dez[i]) ? 'hit' : '') : el('span', 'bola vazia'));
    }

    var melhor = 0, ganhou = { 6: 0, 5: 0, 4: 0 }; $('jogos').textContent = ''; $('principal').textContent = '';
    B.jogos.forEach(function (j, k) {
      var hits = j.n.filter(function (x) { return dez.indexOf(x) >= 0; }).length, p = premiosDoJogo(j.n.length, hits);
      melhor = Math.max(melhor, hits);
      [6, 5, 4].forEach(function (f) { ganhou[f] += p[f] || 0; });
      var ns = el('div', 'bolas'), txt = plural(hits, 'acerto', 'acertos') + (NOMES[hits] ? ', ' + NOMES[hits] + '!' : '');
      j.n.forEach(function (x) { ns.append(bola(x, dez.indexOf(x) >= 0 ? 'hit' : completo ? 'fora' : '')); });
      var preco = reais(j.preco).replace(',00', '');
      if (!k) { $('principal').append(el('p', tem ? 'acertos' + (hits >= 4 ? ' bom' : '') : '', tem ? txt : 'Jogo principal, ' + j.tipo.split(',')[0] + ', ' + preco), ns); return; }
      $('jogos').append(linha(j.tipo + ', ' + preco, hits, txt, ns));
    });
    function linha(nome, hits, txt, ns) {
      var d = el('div', 'jogo'), c = el('div', 'cab');
      c.append(el('span', '', nome)); if (tem) c.append(el('span', 'acertos' + (hits >= 4 ? ' bom' : ''), txt));
      d.append(c, ns); return d;
    }
    // Jogos de fora do bolão: aparecem à parte e não entram no valor por cota.
    var extra = [], extraBom = null, premioDela = 0; $('parceiros').textContent = '';
    (B.parceiros || []).forEach(function (j) {
      var hits = j.n.filter(function (x) { return dez.indexOf(x) >= 0; }).length, p = premiosDoJogo(j.n.length, hits), ns = el('div', 'bolas');
      j.n.forEach(function (x) { ns.append(bola(x, dez.indexOf(x) >= 0 ? 'hit' : completo ? 'fora' : '')); });
      $('parceiros').append(linha(j.nome + ', ' + reais(j.preco).replace(',00', ''), hits, plural(hits, 'acerto', 'acertos') + (NOMES[hits] ? ', ' + NOMES[hits] + '!' : ''), ns));
      if (!tem) return;
      var v = oficial && oficial.premios, soma = [6, 5, 4].reduce(function (s, f) { return s + (p[f] || 0) * (v ? v[f] || 0 : 0); }, 0);
      premioDela += soma;
      extra.push('O jogo ' + j.dona + ' teve ' + plural(hits, 'acerto', 'acertos') + (soma ? ', prêmio total de ' + reais(soma) : '') + '.');
      if (hits >= 4 && completo) extraBom = 'O jogo ' + j.dona + ' ' + (teste ? 'teria dado ' : 'deu ') + NOMES[hits] + '!';
    });

    var pv = oficial && oficial.premios, nosso = pv ? [6, 5, 4].reduce(function (s, f) { return s + ganhou[f] * (pv[f] || 0); }, 0) : 0;
    if (nosso || premioDela) dividir(nosso, premioDela, true); else dividir(B.premioEstimado, B.premioEstimado, false);

    var st, de;
    if (completo) {
      st = teste ? (melhor >= 4 ? 'Teria dado ' + NOMES[melhor] : 'Não teria dado nada') : melhor >= 4 ? 'Ganhamos na ' + NOMES[melhor] + '!' : 'Não foi dessa vez';
      de = (oficial ? 'Resultado oficial do concurso ' + concurso + '. ' : 'Com os números que você marcou. Falta o resultado oficial. ') +
        'Nosso melhor jogo teve ' + plural(melhor, 'acerto', 'acertos') + '.';
    } else if (tem) {
      st = plural(dez.length, 'número marcado', 'números marcados');
      de = 'Nosso melhor jogo tem ' + plural(melhor, 'acerto', 'acertos') + ' até agora.';
    } else if (teste) { st = 'Concurso ' + teste; de = 'Buscando o resultado na Caixa.'; }
    else if (antes) { st = 'Falta pouco'; de = 'Sorteio na sexta, 1º de janeiro, às 11h.'; }
    else { st = 'Hora do sorteio'; de = 'Toque nos números conforme saírem. O resultado oficial entra sozinho quando a Caixa publicar.'; }
    if (extra.length) de += ' ' + extra.join(' ');
    if (extraBom && melhor < 4) st = extraBom;
    if ($('status').textContent !== st) $('status').textContent = st;
    if ($('detalhe').textContent !== de) $('detalhe').textContent = de;
    var conta = antes && !tem; $('relogio').hidden = !conta; $('irmarcar').classList.toggle('contando', conta); $('status').hidden = conta; if (conta) relogio();
    $('irmarcar').textContent = antes || oficial ? 'Ver nossos números' : 'Marcar os números';
    $('irmarcar').dataset.seg = antes || oficial ? 'jogos' : 'marcar';
    $('h-jogos').textContent = 'Nossos jogos';
    $('resumo').textContent = oficial ? 'O sorteio' : tem ? plural(dez.length, 'número marcado', 'números marcados') : 'Marque durante o sorteio';
    $('dica').textContent = tem ? 'Nosso melhor jogo tem ' + plural(melhor, 'acerto', 'acertos') + '.' : 'Toque em cada número que sair.';
    if (window.CEU) CEU.festa(completo && melhor >= 4 ? 4 : completo ? .5 : 1);

    var pr = $('premio'); pr.hidden = !(completo && melhor >= 4); pr.textContent = '';
    if (!pr.hidden) {
      var partes = [6, 5, 4].filter(function (f) { return ganhou[f]; }).map(function (f) { return plural(ganhou[f], NOMES[f], NOMES[f] + 's'); });
      var v = oficial && oficial.premios, ok = v && [6, 5, 4].every(function (f) { return !ganhou[f] || v[f] > 0; });
      if (ok) {
        var total = [6, 5, 4].reduce(function (s, f) { return s + ganhou[f] * (v[f] || 0); }, 0);
        pr.append(el('strong', '', reais(total / B.cotas)), el('span', '', 'para cada cota. ' + partes.join(', ') + '. Total de ' + reais(total) + ', dividido por ' + B.cotas + ' cotas, antes da parte ' + B.parceiros[0].dona + '. O valor de cada uma está na aba Divisão.'));
      } else pr.append(el('strong', 'texto', partes.join(', ')), el('span', '', 'O valor por cota aparece quando a Caixa publicar os prêmios.'));
    }
  }

  function lerCaixa(j) {
    if (Number(j.numero) !== concurso) return null;
    var p = {}; (j.listaRateioPremio || []).forEach(function (x) { p[7 - x.faixa] = Number(x.valorPremio) || 0; });
    return { dezenas: (j.listaDezenas || []).map(Number), premios: p };
  }
  function lerEspelho(j) {
    if (Number(j.concurso) !== concurso) return null;
    var p = {}; (j.premiacoes || []).forEach(function (x) { p[7 - x.faixa] = Number(x.valorPremio) || 0; });
    return { dezenas: (j.dezenas || []).map(Number), premios: p };
  }
  async function pegar(url, ler) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 9000);
    try {
      var r = await fetch(url, { signal: c.signal, cache: 'no-store', credentials: 'omit' });
      if (!r.ok) return null;
      var x = ler(await r.json()); return x && validas(x.dezenas) ? x : null;
    } catch (e) { return null; } finally { clearTimeout(t); }
  }
  function temValores() { return oficial && oficial.premios && oficial.premios[4] > 0; }
  async function buscar(manual) {
    if (buscando || temValores()) return;
    buscando = true; $('conferir').disabled = true; if (manual) aviso('Buscando...');
    var x = await pegar('https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena/' + concurso, lerCaixa) ||
            await pegar('https://loteriascaixa-api.herokuapp.com/api/megasena/' + concurso, lerEspelho);
    buscando = false; $('conferir').disabled = false;
    if (x) { oficial = x; guardar(); aviso(''); desenhar(); }
    else if (manual || teste) aviso(!teste && Date.now() < inicio ? 'O sorteio ainda não aconteceu.' : 'O resultado ainda não está disponível. Enquanto isso, marque os números sorteados.');
  }

  $('conferir').addEventListener('click', function () { buscar(true); });
  $('limpar').addEventListener('click', function () { marcas = []; aviso2(''); guardar(); desenhar(); });
  $('teste').hidden = !teste;
  desenhar();
  function ciclo() {
    if (document.hidden) return;
    if (!oficial && !marcas.length) desenhar();
    if (teste || Date.now() >= inicio) buscar(false);
  }
  ciclo(); setInterval(ciclo, 60000);
  document.addEventListener('visibilitychange', ciclo);
}
})();
