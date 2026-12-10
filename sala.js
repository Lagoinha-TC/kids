/* ==========================================================
   Kids — tela do voluntário
   Lista as crianças da sala, faz a chamada e registra observação
   ========================================================== */

var API = (typeof KIDS_API !== 'undefined') ? KIDS_API : '';
var CHAVE_SALA = 'kids.sala';
var CHAVE_NOME = 'kids.voluntario';

var app = document.getElementById('app');
var salaAtual = '';

var SALAS = [
  { nome: 'Berçário', cor: '#8EC5E8' },
  { nome: 'Kids',     cor: '#F6C600' },
  { nome: 'Juniores', cor: '#F25940' },
  { nome: 'Link',     cor: '#3753D2' }
];

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function chamar(acao, dados) {
  var qs = 'api=' + encodeURIComponent(acao);
  if (dados) {
    Object.keys(dados).forEach(function (k) {
      qs += '&' + encodeURIComponent(k) + '=' + encodeURIComponent(dados[k] == null ? '' : dados[k]);
    });
  }
  qs += '&t=' + Date.now();

  return fetch(API + '?' + qs, { method: 'GET', cache: 'no-store' })
    .then(function (r) { return r.text(); })
    .then(function (t) {
      var o = JSON.parse(String(t).trim());
      if (o && o.erro) throw new Error(o.erro);
      return o;
    });
}

function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function ler(k, p) {
  try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : p; } catch (e) { return p; }
}

function aviso(msg, erro) {
  var c = document.getElementById('msg');
  if (!c) return;
  c.innerHTML = '<div class="aviso ' + (erro ? 'ruim' : 'bom') + '">' + esc(msg) + '</div>';
}

/* ---------- escolher sala ---------- */
function telaEscolha() {
  var h = '';
  h += '<div class="hero">';
  h += '<p class="hero-sub">Qual sala você está atendendo hoje?</p>';
  h += '</div>';

  h += '<div class="salas">';
  SALAS.forEach(function (s) {
    h += '<button class="sala-btn" data-sala="' + esc(s.nome) + '" ' +
         'style="border-color:' + s.cor + '">' +
         '<span class="sala-cor" style="background:' + s.cor + '"></span>' +
         '<span class="sala-nome">' + esc(s.nome) + '</span></button>';
  });
  h += '</div>';

  h += '<a class="voltar" href="index.html">← Área do responsável</a>';

  app.innerHTML = h;

  document.querySelectorAll('[data-sala]').forEach(function (b) {
    b.onclick = function () {
      salaAtual = b.getAttribute('data-sala');
      guardar(CHAVE_SALA, salaAtual);
      telaSala();
    };
  });
}

/* ---------- lista da sala ---------- */
function telaSala() {
  app.innerHTML = '<div class="carregando">Carregando…</div>';

  chamar('sala', { sala: salaAtual }).then(function (r) {
    var h = '';
    var cor = (SALAS.filter(function (s) { return s.nome === salaAtual; })[0] || {}).cor || '#3753D2';

    h += '<div class="sala-topo" style="background:' + cor + '">';
    h += '<div class="sala-nome-grande">' + esc(salaAtual) + '</div>';
    h += '<div class="sala-sub">' + esc(r.data) + '</div>';
    h += '</div>';

    h += '<div class="cards">';
    h += '<div class="card"><div class="n">' + r.total + '</div><div class="l">Check-ins</div></div>';
    h += '<div class="card"><div class="n">' + r.presentes + '</div><div class="l">Na sala</div></div>';
    h += '<div class="card"><div class="n">' + (r.total - r.presentes) + '</div><div class="l">Retiradas</div></div>';
    h += '</div>';

    h += '<div id="msg"></div>';

    if (!r.criancas.length) {
      h += '<div class="vazio">Nenhuma criança fez check-in nesta sala ainda.<br><br>' +
           'A lista aparece aqui conforme os pais chegam.</div>';
    } else {
      h += '<div class="lista">';
      r.criancas.forEach(function (c) {
        h += '<div class="crianca' + (c.saida ? ' saiu' : '') + '">';

        h += '<div class="crianca-topo">';
        h += '<div class="crianca-nome">' + esc(c.nome) + '</div>';
        h += '<div class="crianca-codigo">' + esc(c.codigo) + '</div>';
        h += '</div>';

        h += '<div class="crianca-info">';
        h += '<span>Entrada <b>' + esc(c.entrada) + '</b></span>';
        if (c.saida) h += '<span class="saiu-txt">Saiu <b>' + esc(c.saida) + '</b></span>';
        h += '</div>';

        h += '<div class="obs-bloco">';
        h += '<textarea class="obs" data-obs="' + esc(c.id) + '" rows="2" ' +
             'placeholder="Algo que observou neste culto (opcional)">' +
             esc(c.observacao) + '</textarea>';
        h += '<button class="btn-mini" data-salvar-obs="' + esc(c.id) + '">Salvar observação</button>';
        h += '</div>';

        if (!c.saida) {
          h += '<button class="btn-saida" data-saida="' + esc(c.id) + '">Registrar saída</button>';
        }

        h += '</div>';
      });
      h += '</div>';
    }

    h += '<a class="voltar" href="#" id="trocar">← Trocar de sala</a>';
    h += '<a class="voltar" href="index.html">Área do responsável →</a>';

    app.innerHTML = h;

    document.querySelectorAll('[data-salvar-obs]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-salvar-obs');
        var ta = document.querySelector('[data-obs="' + id + '"]');
        b.disabled = true;
        b.textContent = 'Salvando…';
        chamar('observacao', { id: id, observacao: ta.value })
          .then(function () {
            aviso('Observação salva.', false);
            b.disabled = false;
            b.textContent = 'Salvar observação';
          })
          .catch(function (e) {
            aviso(e.message, true);
            b.disabled = false;
            b.textContent = 'Salvar observação';
          });
      };
    });

    document.querySelectorAll('[data-saida]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-saida');
        if (!confirm('Registrar a saída desta criança?')) return;
        b.disabled = true;
        b.textContent = 'Registrando…';
        chamar('saida', { id: id })
          .then(function (r) {
            aviso('Saída registrada às ' + r.hora + '.', false);
            telaSala();
          })
          .catch(function (e) {
            aviso(e.message, true);
            b.disabled = false;
            b.textContent = 'Registrar saída';
          });
      };
    });

    var trocar = document.getElementById('trocar');
    if (trocar) trocar.onclick = function (e) {
      e.preventDefault();
      guardar(CHAVE_SALA, '');
      telaEscolha();
    };

  }).catch(function (e) {
    app.innerHTML = '<div class="erro-box">' + esc(e.message) + '</div>' +
      '<a class="voltar" href="#" id="volta">← Voltar</a>';
    var v = document.getElementById('volta');
    if (v) v.onclick = function (ev) { ev.preventDefault(); telaEscolha(); };
  });
}

/* ---------- início ---------- */
var salva = ler(CHAVE_SALA, '');
if (salva) { salaAtual = salva; telaSala(); }
else telaEscolha();
