/* ==========================================================
   Kids — LAGOINHA TRÊS CORAÇÕES
   TELA DO VOLUNTÁRIO
   Chamada da sala · observação · código · WhatsApp do pai
   ========================================================== */

var API = (typeof KIDS_API !== 'undefined') ? KIDS_API : '';
var CHAVE_EU = 'kids.vol.eu';
var CHAVE_SALA = 'kids.vol.sala';
var CHAVE_FUNCAO = 'kids.vol.funcao';
var CHAVE_SENHA = 'kids.vol.senhaEquipe';   // senha da equipe (recepção)
var CHAVE_TOKEN_VOL = 'kids.vol.token';      // entrada com a senha pessoal do voluntário
var funcaoAtual = '';
var FUNCOES = ['Discipulador', 'Apoio', 'Coordenação'];

var app = document.getElementById('app');
var eu = null;
var salaAtual = '';
var dadosSalas = [];
var dadosPessoas = [];
var SALAS_PADRAO = [
  { nome: 'Kids',     cor: '#F6C600', idade: '3 a 6 anos' },
  { nome: 'Juniores', cor: '#F25940', idade: '7 a 9 anos' },
  { nome: 'Link',     cor: '#1FA971', idade: '10 a 13 anos' }
];

var cultos = ['Culto Fé', 'Família Manhã', 'Família Noite', 'Outro'];
var cultoSugerido = '';
var cultoEscolhido = '';

/* ---------- ícones das salas ---------- */
function escurecer(hex, f) {
  var h = String(hex || '').replace('#', '');
  if (h.length !== 6) return hex;
  var r = Math.round(parseInt(h.slice(0, 2), 16) * f),
      g = Math.round(parseInt(h.slice(2, 4), 16) * f),
      b = Math.round(parseInt(h.slice(4, 6), 16) * f);
  return '#' + [r, g, b].map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
}
/* cor da faixa da sala; a sala mista usa as 3 cores do Kids */
function fundoDaSala(nome, cor) {
  var n = String(nome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (n.indexOf('kids') >= 0 && n.indexOf('junior') >= 0) {
    return 'linear-gradient(90deg,#F6C600 0 33.3%,#F25940 33.3% 66.6%,#3753D2 66.6%)';
  }
  return cor || '#3753D2';
}

function iconeSala(nome, cor) {
  var n = String(nome || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  var c = cor || '#3753D2', e = escurecer(c, 0.72);
  var svg = '';
  if (n.indexOf('link') >= 0) {
    /* raio em perspectiva: lateral colorida atrás, frente branca com borda */
    var raio = 'M27 3 L9 27 H21 L17 45 L39 18 H26 Z';
    svg = '<g transform="skewY(-6) translate(0 3)">' +
          [1, 2, 3, 4].map(function (k) {
            return '<path d="' + raio + '" transform="translate(' + k + ' ' + (k * 0.75) + ')" fill="' + e + '" stroke="' + e + '" stroke-width="3" stroke-linejoin="round"/>';
          }).join('') +
          '<path d="' + raio + '" fill="#fff" stroke="' + c + '" stroke-width="3.2" stroke-linejoin="round"/></g>';
  } else if (n.indexOf('kids') >= 0 && n.indexOf('junior') >= 0) {
    /* balão de ar quente: turma mista, viagem juntos */
    /* sala mista: as 3 cores do Kids (amarelo, vermelho e azul) */
    var corpo = 'M24 4C14.6 4 8 11 8 19.5c0 7 4.6 11.6 9.5 15.5h13C35.4 31.1 40 26.5 40 19.5 40 11 33.4 4 24 4Z';
    var gomo = 'M24 4c-4.8 0-7.8 7-7.8 15.5 0 6.6 1.6 11.6 3.6 15.5h8.4c2-3.9 3.6-8.9 3.6-15.5C31.8 11 28.8 4 24 4Z';
    svg = '<path d="' + corpo + '" fill="#3753D2"/>' +
          '<defs><clipPath id="kjEsq"><rect x="0" y="0" width="24" height="48"/></clipPath></defs>' +
          '<path d="' + corpo + '" fill="#F6C600" clip-path="url(#kjEsq)"/>' +
          '<path d="' + gomo + '" fill="#F25940"/>' +
          '<path d="' + corpo + '" fill="none" stroke="#1D1D1B" stroke-opacity=".18" stroke-width="1.2"/>' +
          '<path d="M18 35l1.6 4.5M30 35l-1.6 4.5" stroke="#5A4632" stroke-width="2" stroke-linecap="round"/>' +
          '<rect x="18.5" y="39" width="11" height="7" rx="2" fill="#8A6A4A"/>';
  } else if (n.indexOf('junior') >= 0) {
    /* foguete */
    svg = '<path d="M24 3c7 5 10.5 12.5 10.5 21.5V33h-21v-8.5C13.5 15.5 17 8 24 3Z" fill="' + c + '"/>' +
          '<circle cx="24" cy="19" r="4.6" fill="#fff" stroke="' + e + '" stroke-width="2"/>' +
          '<path d="M13.5 25 6 33.5V38l7.5-3.5ZM34.5 25 42 33.5V38l-7.5-3.5Z" fill="' + e + '"/>' +
          '<path d="M18.5 33h11l-1.8 5.5h-7.4Z" fill="' + e + '"/>' +
          '<path d="M21 40.5c0 2.5 1.4 4.5 3 6 1.6-1.5 3-3.5 3-6Z" fill="#F6C600"/>';
  } else if (n.indexOf('kids') >= 0) {
    /* estrela sorridente */
    svg = '<path d="M24 3.5l6.2 12.6 13.9 2-10 9.8 2.4 13.8L24 35.2l-12.5 6.5 2.4-13.8-10-9.8 13.9-2Z" fill="' + c + '" stroke="' + e + '" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<circle cx="19.6" cy="22" r="1.9" fill="#1D1D1B"/><circle cx="28.4" cy="22" r="1.9" fill="#1D1D1B"/>' +
          '<path d="M19.5 27.2c2.6 2.6 6.4 2.6 9 0" stroke="#1D1D1B" stroke-width="2" fill="none" stroke-linecap="round"/>';
  } else {
    return '<span class="sala-cor" style="background:' + c + '"></span>';
  }
  return '<span class="sala-ico" aria-hidden="true"><svg viewBox="0 0 48 48" width="48" height="48">' + svg + '</svg></span>';
}

/* Primeiro e último nome, igual à tela do pai. */
function nomeCurto(nome) {
  var p = String(nome || '').trim().split(/\s+/).filter(function (x) { return x; });
  if (!p.length) return '';
  if (p.length === 1) return p[0];
  return p[0] + ' ' + p[p.length - 1];
}

/* Na mesma lista, dois irmãos podem virar o mesmo "nome curto"
 * (Maria Clara Souza e Maria Eduarda Souza -> Maria Souza).
 * Nesse caso mostra também o segundo nome. */
function nomeNaLista(nome, lista) {
  var curto = nomeCurto(nome);
  var iguais = (lista || []).filter(function (x) { return nomeCurto(x.nome) === curto; }).length;
  if (iguais < 2) return curto;
  var p = String(nome || '').trim().split(/\s+/);
  return p.length > 2 ? p[0] + ' ' + p[1] + ' ' + p[p.length - 1] : String(nome || '').trim();
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function soDigitos(t) { return String(t || '').replace(/\D/g, ''); }

function bonito(t) {
  var d = soDigitos(t);
  if (d.length === 11) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  if (d.length === 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
  return d;
}

function comSenha(dados) {
  var d = {};
  Object.keys(dados || {}).forEach(function (k) { d[k] = dados[k]; });
  var se = ler(CHAVE_SENHA, '');
  if (se && !d.senhaEquipe) d.senhaEquipe = se;
  var tv = ler(CHAVE_TOKEN_VOL, '');
  if (tv && !d.tokenVol) d.tokenVol = tv;
  return d;
}
function erroDoMotor(o) {
  var e = new Error(o.erro);
  e.codigo = o.codigo || '';
  if (e.codigo === 'SENHA_EQUIPE') {
    try { localStorage.removeItem(CHAVE_SENHA); } catch (x) {}
  }
  if (e.codigo === 'LOGIN_VOL') {
    // senha pessoal apagada/trocada ou celular sem entrada: pede a senha de novo
    try { localStorage.removeItem(CHAVE_TOKEN_VOL); } catch (x) {}
    if (!erroDoMotor.pedindo) {
      erroDoMotor.pedindo = true;
      setTimeout(function () {
        erroDoMotor.pedindo = false;
        if (eu) telaSenhaVol(eu, 'Por segurança, digite a sua senha de novo.'); else telaQuem();
      }, 0);
    }
  }
  return e;
}
/* Se a fila do sistema estiver cheia (muita gente ao mesmo tempo),
   tenta de novo sozinho — check-in e cadastro não duplicam. */
function chamar(acao, dados, _tentativa) {
  return chamarUmaVez(acao, dados).catch(function (e) {
    var n = _tentativa || 1;
    if (e && e.codigo === 'FILA_CHEIA' && n < 3) {
      return new Promise(function (ok) { setTimeout(ok, 1500 * n); })
        .then(function () { return chamar(acao, dados, n + 1); });
    }
    throw e;
  });
}
function chamarUmaVez(acao, dados) {
  dados = comSenha(dados);
  var qs = 'api=' + encodeURIComponent(acao);
  if (dados) {
    Object.keys(dados).forEach(function (k) {
      qs += '&' + encodeURIComponent(k) + '=' + encodeURIComponent(dados[k] == null ? '' : dados[k]);
    });
  }
  qs += '&t=' + Date.now();

  return fetch(API + '?' + qs, { method: 'GET', cache: 'no-store' })
    .then(function (r) { return r.text(); }, semInternet)
    .then(function (t) {
      var o = JSON.parse(String(t).trim());
      if (o && o.erro) throw erroDoMotor(o);
      return o;
    });
}

/* POST — usado para a foto, que é base64 e não cabe na URL. */
/* Falha de rede vira uma mensagem que o pai entende (em vez de "Failed to fetch"). */
function semInternet() {
  throw new Error('Não consegui falar com o sistema. Confira a internet do celular e toque de novo.');
}
function postar(acao, parametros) {
  return fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ api: acao, parametros: comSenha(parametros) })
  })
  .then(function (r) { return r.text(); }, semInternet)
  .then(function (t) {
    var o = JSON.parse(String(t).trim());
    if (o && o.erro) throw erroDoMotor(o);
    return o;
  });
}

/* A foto falhou 4 vezes em 50 sob carga; tenta de novo antes de desistir. */
function postarComRetry(acao, parametros, tentativas) {
  tentativas = tentativas || 3;
  return new Promise(function (resolve, reject) {
    var n = 0;
    function tenta() {
      n++;
      postar(acao, parametros).then(resolve).catch(function (e) {
        if (n >= tentativas) { reject(e); return; }
        setTimeout(tenta, 700 * n);
      });
    }
    tenta();
  });
}

function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function ler(k, p) {
  try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : p; } catch (e) { return p; }
}

function cultoLocal() {
  var d = new Date(), dia = d.getDay(), h = d.getHours();
  if (dia === 0) return h < 13 ? 'Família Manhã' : 'Família Noite';
  if (dia === 3) return 'Culto Fé';
  return 'Outro';
}

function nomeDia(d) {
  return ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][d.getDay()];
}

function aviso(msg, erro) {
  var c = document.getElementById('msg');
  if (!c) return;
  c.innerHTML = '<div class="aviso ' + (erro ? 'ruim' : 'bom') + '">' + esc(msg) + '</div>';
  c.scrollIntoView({ behavior: 'smooth', block: 'center' });
  clearTimeout(aviso.t);
  if (!erro) {
    var caixa = c.firstChild;
    aviso.t = setTimeout(function () {
      if (caixa && caixa.parentNode) {
        caixa.classList.add('sumindo');
        setTimeout(function () { if (caixa.parentNode) caixa.parentNode.removeChild(caixa); }, 400);
      }
    }, 5000);
  }
}
/* máscara de WhatsApp: vai formatando enquanto a pessoa digita */
function mascaraTel(t) {
  var d = soDigitos(t).slice(0, 11);
  if (d.length <= 2) return d.length ? '(' + d : '';
  if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
  if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
  return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
}
document.addEventListener('input', function (ev) {
  var el = ev.target;
  if (!el || el.type !== 'tel' || el.oninput) return;
  el.value = mascaraTel(el.value);
});


/* ---------- 1. quem é você ---------- */
function telaQuem() {
  document.body.classList.add('inicio');
  telaAtual = 'quem';
  if (!dadosPessoas.length) app.innerHTML = '<div class="carregando">Carregando…</div>';

  pegarInicio().then(function () {
    if (telaAtual !== 'quem') return;
    var r = { pessoas: dadosPessoas };
    var h = '';

    h += '<h1>Quem é você?</h1>';
    h += '<div class="sub">Toque no seu nome. Fica guardado neste celular.</div>';
    h += '<div id="msg"></div>';
    h += '<div class="lista-nomes">';

    (r.pessoas || []).forEach(function (p) {
      h += '<button class="nome-btn" data-nome="' + esc(p.nome) + '">' +
           '<span class="nome-av">' + avatarDe(p.nome, p.avatar, 44) + '</span>' +
           '<span class="nome-txt">' + esc(p.nome) + '</span>' +
           '<span class="nome-seta">›</span></button>';
    });

    h += '</div>';

    app.innerHTML = h;

    document.querySelectorAll('[data-nome]').forEach(function (b) {
      b.onclick = function () {
        document.body.classList.remove('inicio');
        telaSenhaVol(b.getAttribute('data-nome'));
      };
    });
  }).catch(function (e) {
    app.innerHTML = '<div class="erro-box">' + esc(e.message) + '</div>';
  });
}

/* ---------- avatar do voluntário ---------- */
function avatarDaPessoa(nome) {
  var p = dadosPessoas.filter(function (x) { return x.nome === nome; })[0];
  return p ? (p.avatar || '') : '';
}
function meuAvatar() { return avatarDaPessoa(eu); }

var avAtual = null;
var avAba = 'cabelo';
function telaAvatar() {
  if (!avAtual) avAtual = meuAvatar() ? avLer(meuAvatar()) : avSortear();
  avAjustarModelo(avAtual, avAtual.m || 0);     // nada de barba no feminino nem brinco no masculino
  var h = '';
  h += '<div class="fila-cabeca"><button class="voltar-fila" id="avVolta">←</button>' +
       '<div><div class="ola-rotulo">' + esc(String(eu || '').split(' ')[0]) + '</div>' +
       '<h1 class="ola">Meu avatar</h1></div></div>';
  h += '<div id="msg"></div>';
  h += '<div class="av-palco"><div class="av-grande" id="avGrande">' + desenharAvatar(avCodigo(avAtual), 112) + '</div>';
  h += '<div class="av-palco-txt"><b>Monte do seu jeito!</b><span>Toque nas opções abaixo.</span>' +
       '<button class="av-sortear" id="avSortear">🎲 Sortear um</button></div></div>';

  h += '<div class="av-modelo">' + ['👩 Feminino', '👨 Masculino'].map(function (t, i) {
    return '<button class="av-mod' + ((avAtual.m || 0) === i ? ' on' : '') + '" data-modelo="' + i + '">' + t + '</button>';
  }).join('') + '</div>';
  h += '<div class="av-abas">' + AV_ABAS.map(function (a) {
    return '<button class="av-aba' + (avAba === a[0] ? ' on' : '') + '" data-aba="' + a[0] + '">' + a[1] + '</button>';
  }).join('') + '</div>';

  AV_PARTES.forEach(function (pt) {
    if (pt.aba !== avAba || !avMostrar(pt, avAtual)) return;
    if (pt.gen && avOpcoesDe(pt, avAtual.m || 0).length <= 1) return;   // ex.: barba no feminino: some a seção
    h += '<div class="av-parte"><div class="av-parte-tit">' + esc(pt.tit) + '</div><div class="av-opcoes">';
    for (var i = 0; i < avQtd(pt); i++) {
      if (!avPermitido(pt, i, avAtual.m || 0)) continue;   // só o que combina com o modelo
      var on = avAtual[pt.k] === i ? ' on' : '';
      if (pt.cores) {
        h += '<button class="av-cor' + on + '" data-k="' + pt.k + '" data-i="' + i + '" style="background:' + pt.cores[i] + '" aria-label="cor ' + (i + 1) + '"></button>';
      } else {
        var o = {};
        Object.keys(avAtual).forEach(function (k) { o[k] = avAtual[k]; });
        o[pt.k] = i;
        if (pt.k === 'h') o.a = 0;          // para ver o cabelo, tira o enfeite da miniatura
        h += '<button class="av-op' + on + '" data-k="' + pt.k + '" data-i="' + i + '">' +
             desenharAvatar(avCodigo(o), 64, pt.zoom) + '<span>' + esc(pt.nomes[i]) + '</span></button>';
      }
    }
    h += '</div></div>';
  });
  h += '<div class="av-salvar-barra"><button class="btn btn-azul btn-largo" id="avSalvar">Salvar meu avatar</button></div>';

  var y = window.scrollY || 0;
  app.innerHTML = h;
  window.scrollTo(0, y);

  document.getElementById('avVolta').onclick = function () { avAtual = null; avAba = 'cabelo'; telaSalas(); };
  document.getElementById('avSortear').onclick = function () { avAtual = avSortear(avAtual.m || 0); telaAvatar(); };
  document.querySelectorAll('[data-modelo]').forEach(function (b) {
    b.onclick = function () {
      var m = parseInt(b.getAttribute('data-modelo'), 10);
      if (m === (avAtual.m || 0)) return;
      avAtual = avSortear(m);          // troca para um visual completo do outro modelo
      telaAvatar();
    };
  });
  document.querySelectorAll('[data-aba]').forEach(function (b) {
    b.onclick = function () { avAba = b.getAttribute('data-aba'); telaAvatar(); window.scrollTo(0, 0); };
  });
  document.querySelectorAll('[data-k]').forEach(function (b) {
    b.onclick = function () {
      avAtual[b.getAttribute('data-k')] = parseInt(b.getAttribute('data-i'), 10);
      telaAvatar();
    };
  });
  document.getElementById('avSalvar').onclick = salvarMeuAvatar;
}

function salvarMeuAvatar() {
  var b = document.getElementById('avSalvar');
  if (b) { b.disabled = true; b.textContent = 'Salvando…'; }
  var cod = avCodigo(avAtual);
  chamar('salvarAvatar', { nome: eu, avatar: cod }).then(function () {
    dadosPessoas.forEach(function (p) { if (p.nome === eu) p.avatar = cod; });
    if (!dadosPessoas.some(function (p) { return p.nome === eu; })) dadosPessoas.push({ nome: eu, avatar: cod });
    avAtual = null;
    telaSalas();
    aviso('Avatar salvo! 🎉', false);
  }).catch(function (e) {
    if (e && e.codigo === 'SENHA_EQUIPE') {
      telaSenhaEquipe('Para salvar o avatar, digite a senha da equipe (só na primeira vez).',
                      function () { telaAvatar(); setTimeout(salvarMeuAvatar, 50); }, 'Continuar');
      return;
    }
    if (b) { b.disabled = false; b.textContent = 'Salvar meu avatar'; }
    aviso(e.message, true);
  });
}

/* ---------- 2. escolher a sala ---------- */
function telaSalas() {
  telaAtual = 'salas';
  var h = '';

  var meuCod = meuAvatar();
  h += '<div class="cabeca-meu">';
  h += '<button class="meu-av" id="meuAvatar" aria-label="Montar o meu avatar">' +
       avatarDe(eu, meuCod, 58) + '<span class="meu-av-lapis">✏️</span></button>';
  h += '<div class="cabeca-meu-txt"><div class="ola-rotulo">Voluntário</div>';
  h += '<h1 class="ola">' + esc(String(eu || '').split(' ')[0]) + '</h1></div>';
  h += '<button class="btn btn-claro btn-trocar" id="trocarEu">Trocar</button>';
  h += '</div>';
  h += '<div id="msg"></div>';
  if (!meuCod) {
    h += '<button class="convite-av" id="criarAvatar"><span>🎨</span>' +
         '<b>Monte o seu avatar!</b><i>Cabelo, óculos, chapéu de pirata, coroa… escolha o seu jeito.</i></button>';
  }

  h += '<div class="painel-form bloco-culto">';
  h += '<div class="dia-hoje">' + esc(nomeDia(new Date())) + '</div>';
  h += '<label for="selCulto">Culto de hoje</label>';
  h += '<select id="selCulto">';
  cultos.forEach(function (c) {
    var sel = (c === cultoEscolhido || (!cultoEscolhido && c === cultoSugerido)) ? ' selected' : '';
    h += '<option value="' + esc(c) + '"' + sel + '>' + esc(c) + '</option>';
  });
  h += '</select>';
  h += '</div>';

  h += '<button class="fila-btn" id="irFila">' +
       '<span class="fila-ico">' +
         '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" ' +
         'stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
         '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>' +
         '<circle cx="9" cy="7" r="4"/>' +
         '<path d="M20 8v6M23 11h-6"/></svg>' +
       '</span>' +
       '<span class="fila-txt"><b>Recepção do Kids</b>' +
       '<i>Check-in e cadastro das crianças que estão chegando</i></span>' +
       '<span class="fila-seta">›</span></button>';

  h += '<div class="sub">Qual é a sua função hoje?</div>';
  h += '<div class="funcoes" id="funcoes">';
  FUNCOES.forEach(function (f) {
    h += '<button class="funcao-btn' + (f === funcaoAtual ? ' on' : '') +
         '" data-funcao="' + esc(f) + '">' + esc(f) + '</button>';
  });
  h += '</div>';

  h += '<div class="sub">Qual classe você está atendendo?</div>';

  h += '<div class="salas">';
  dadosSalas.forEach(function (s) {
    h += '<button class="sala-btn" data-sala="' + esc(s.nome) + '">' +
         iconeSala(s.nome, s.cor) +
         '<span class="sala-nome">' + esc(s.nome) + '</span>' +
         '<span class="sala-idade">' + esc(s.idade || '') + '</span></button>';
  });
  h += '</div>';

  app.innerHTML = h;

  document.getElementById('trocarEu').onclick = function () {
    guardar(CHAVE_EU, '');
    try { localStorage.removeItem(CHAVE_TOKEN_VOL); } catch (x) {}
    eu = null;
    telaQuem();
  };
  document.getElementById('meuAvatar').onclick = function () { telaAvatar(); };
  var conv = document.getElementById('criarAvatar');
  if (conv) conv.onclick = function () { telaAvatar(); };
  // entrou direto (nome já guardado): busca a equipe para mostrar o avatar
  if (!dadosPessoas.length) {
    pegarInicio().then(function () {
      var cod = meuAvatar();
      var b = document.getElementById('meuAvatar');
      if (b && cod) {
        b.innerHTML = desenharAvatar(cod, 58) + '<span class="meu-av-lapis">✏️</span>';
        var c = document.getElementById('criarAvatar');
        if (c) c.parentNode.removeChild(c);
      }
    }).catch(function () {});
  }

  var sel = document.getElementById('selCulto');
  if (sel) {
    cultoEscolhido = sel.value;
    sel.onchange = function () { cultoEscolhido = sel.value; };
  }

  document.querySelectorAll('[data-funcao]').forEach(function (b) {
    b.onclick = function () {
      funcaoAtual = b.getAttribute('data-funcao');
      guardar(CHAVE_FUNCAO, funcaoAtual);
      document.querySelectorAll('[data-funcao]').forEach(function (x) {
        x.classList.toggle('on', x.getAttribute('data-funcao') === funcaoAtual);
      });
    };
  });

  document.getElementById('irFila').onclick = function () { telaFila(); };

  document.querySelectorAll('[data-sala]').forEach(function (b) {
    b.onclick = function () {
      salaAtual = b.getAttribute('data-sala');
      guardar(CHAVE_SALA, salaAtual);
      telaSala();
    };
  });
}

/* ---------- 3. a sala ---------- */
function registrarMinhaPresencaNaAula() {
  if (!eu || !salaAtual) return;
  chamar('aula', {
    sala: salaAtual, culto: cultoEscolhido || cultoSugerido,
    voluntarios: eu, funcoes: eu + '=' + (funcaoAtual || '')
  }).catch(function () {});
}

function telaSala() {
  registrarMinhaPresencaNaAula();
  app.innerHTML = '<div class="carregando" id="carregandoSala">Carregando…</div>';
  chamar('sala', { sala: salaAtual, culto: cultoEscolhido || cultoSugerido || '' })
    .then(function (r) {
      // se a pessoa já foi para outra tela enquanto carregava, não puxa de volta
      if (!document.getElementById('carregandoSala')) return;
      pintarSala(r);
    })
    .catch(function (e) {
      if (!document.getElementById('carregandoSala')) return;
      erroSala(e);
    });
  ligarAtualizacao();
}

/* Recarrega a lista da sala sem a tela "Carregando…" e sem perder a
 * posição da rolagem: o voluntário confere 30 crianças seguidas no
 * celular e não pode voltar ao topo a cada toque. */
function recarregarSala(msg) {
  var y = window.scrollY || 0;
  chamar('sala', { sala: salaAtual, culto: cultoEscolhido || cultoSugerido || '' })
    .then(function (r) {
      if (!document.querySelector('.sala-topo')) return;   // saiu da sala: não puxa de volta
      pintarSala(r);
      window.scrollTo(0, y);
      if (msg) aviso(msg, false);
    })
    .catch(function (e) {
      if (e && e.codigo === 'SENHA_EQUIPE') return erroSala(e);
      aviso(e.message, true);
    });
}

function erroSala(e) {
  if (e && e.codigo === 'SENHA_EQUIPE') {
    telaSenhaEquipe(ler(CHAVE_SENHA, '') ? 'A senha da equipe mudou. Digite a nova.' : '',
                    telaSala, 'Abrir a lista da sala');
    return;
  }
  app.innerHTML = '<div class="erro-box">' + esc(e.message) + '</div>' +
    '<a class="voltar" href="#" id="volta">← Voltar</a>';
  var v = document.getElementById('volta');
  if (v) v.onclick = function (ev) { ev.preventDefault(); telaSalas(); };
}

/* Texto escuro em fundo claro (amarelo do Kids), branco em fundo escuro.
 * Regra de contraste das diretrizes de acessibilidade (WCAG). */
function corDoTexto(hex) {
  var h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h.replace(/(.)/g, '$1$1');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return '#fff';
  var lin = function (v) { v = v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  var L = 0.2126 * lin(parseInt(h.substr(0, 2), 16)) + 0.7152 * lin(parseInt(h.substr(2, 2), 16)) +
          0.0722 * lin(parseInt(h.substr(4, 2), 16));
  return L > 0.4 ? '#1D1D1B' : '#fff';
}

function pintarSala(r) {
  criancasDaSala = r.criancas || [];
  var cor = (dadosSalas.filter(function (s) { return s.nome === salaAtual; })[0] || {}).cor || '#3753D2';
  var h = '';

    /* cabeçalho branco com o ícone da sala: a cor da sala fica só no
     * detalhe (faixa e ícone), nunca atrás do texto — o amarelo do Kids
     * não dá leitura boa com letra em cima. */
    h += '<div class="sala-topo">';
    h += '<div class="sala-faixa" style="background:' + fundoDaSala(salaAtual, cor) + '"></div>';
    h += iconeSala(salaAtual, cor);
    h += '<div class="sala-topo-txt">';
    h += '<div class="sala-nome-grande">' + esc(salaAtual) + '</div>';
    h += '<div class="sala-sub">' + esc(r.data) + (r.culto ? ' · <b>' + esc(r.culto) + '</b>' : '') + '</div>';
    h += '</div></div>';

    // ---- quem está na aula hoje ----
    h += '<div class="painel-form bloco-aula">';
    h += '<label>Quem está na aula hoje</label>';
    h += '<div class="aula-chips" id="aulaChips"></div>';
    h += '<button class="link-cad" id="marcarAula">+ marcar quem está comigo</button>';
    h += '<div class="aula-lista" id="aulaLista" style="display:none"></div>';
    h += '</div>';

    h += '<div class="cards">';
    h += '<div class="card"><div class="n">' + r.total + '</div><div class="l">Check-ins</div></div>';
    h += '<div class="card"><div class="n">' + r.presentes + '</div><div class="l">Na sala</div></div>';
    h += '<div class="card"><div class="n">' + (r.total - r.presentes) + '</div><div class="l">Retiradas</div></div>';
    h += '</div>';

    h += '<div class="fechar-barra">';
    h += '<div class="fechar-txt">No fim do culto, confira a sala e finalize a aula.</div>';
    h += '<button class="btn-fechar-sala" id="btnFechar">Finalizar aula</button>';
    h += '</div>';

    h += '<div id="msg"></div>';

    if (!r.criancas.length) {
      h += '<div class="vazio">Nenhuma criança fez check-in nesta sala ainda.<br><br>' +
           'A lista aparece aqui conforme os pais chegam.</div>';
    } else {
      h += '<div class="lista">';
      r.criancas.forEach(function (c) {
        h += '<div class="crianca' + (c.saida ? ' saiu' : '') + '">';

        // rosto em cima, nome embaixo, código embaixo do nome
        h += '<div class="ficha">';
        if (c.foto) {
          h += '<img class="ficha-foto" src="data:image/jpeg;base64,' + esc(c.foto) + '" alt="">';
        } else {
          h += '<div class="ficha-foto ficha-sem">sem foto</div>';
        }
        h += '<div class="ficha-nome">' + esc(nomeNaLista(c.nome, r.criancas)) + '</div>';
        h += '<div class="ficha-sala">' + esc(c.sala) +
             (c.idade !== null && c.idade !== undefined ? ' · ' + c.idade + ' ano' + (c.idade === 1 ? '' : 's') : '') +
             '</div>';
        h += '<div class="ficha-cod">' + esc(c.codigo) + '</div>';
        h += '<div class="ficha-leg">código de hoje</div>';
        h += '<div class="ficha-resp">' +
             esc(c.responsavel || 'Responsável não informado') + '</div>';
        h += '</div>';

        if (c.necessidade) h += '<div class="alerta-saude">⚠ ' + esc(c.necessidade) + '</div>';

        h += '<div class="crianca-info">';
        h += '<span>Check-in <b>' + esc(c.entrada) + '</b></span>';
        if (c.conferidoEm) h += '<span class="conf-ok">✓ na sala ' + esc(c.conferidoEm) + '</span>';
        if (c.saida) h += '<span class="saiu-txt">Saiu <b>' + esc(c.saida) + '</b></span>';
        h += '</div>';

        // ---- conferir a presença na porta ----
        if (!c.saida) {
          if (!c.conferidoEm) {
            h += '<button class="btn-conferir" data-conf="' + esc(c.id) + '">' +
                 '<span class="conf-ico">✓</span> Chegou — confirmar presença</button>';
          } else {
            h += '<button class="btn-conferido" data-desconf="' + esc(c.id) + '">' +
                 'Presente' + (c.conferidoPor ? ' · ' + esc(String(c.conferidoPor).split(' ')[0]) : '') +
                 ' <span class="desconf">desfazer</span></button>';
          }
        }

        // ---- contato do pai ----
        if (c.telefone) {
          h += '<div class="contato-pai">';
          h += '<div class="contato-info">';
          h += '<div class="contato-rot">Responsável</div>';
          h += '<div class="contato-nome">' + esc(c.responsavel || 'não informado') + '</div>';
          h += '<div class="contato-tel">' + esc(bonito(c.telefone)) + '</div>';
          h += '</div>';
          h += '<a class="btn-zap" target="_blank" rel="noopener" ' +
               'href="https://wa.me/55' + esc(c.telefone) + '?text=' +
               encodeURIComponent(mensagemPai(c)) + '">';
          h += '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">' +
               '<path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.03c-.24.68-1.4 1.3-1.94 1.35-.5.05-.97.23-3.27-.68-2.77-1.09-4.5-3.94-4.64-4.13-.13-.19-1.1-1.47-1.1-2.8 0-1.33.7-1.98.95-2.25.24-.27.53-.34.71-.34.18 0 .36 0 .52.01.17.01.39-.06.61.47.23.55.78 1.9.85 2.04.07.14.11.3.02.49-.09.19-.14.3-.27.47-.14.16-.29.36-.41.48-.14.14-.28.29-.12.57.16.27.71 1.17 1.52 1.9 1.05.93 1.93 1.22 2.2 1.36.27.14.43.12.59-.07.16-.19.68-.79.86-1.06.18-.27.36-.22.61-.13.24.09 1.55.73 1.82.86.27.14.45.2.51.32.07.11.07.68-.17 1.36z"/></svg>';
          h += '<span>Chamar no WhatsApp</span></a>';
          h += '</div>';
          if (c.telefoneAtualizado) {
            h += '<div class="nota-tel">Número informado hoje no check-in</div>';
          }
        } else {
          h += '<div class="sem-tel">Sem WhatsApp registrado</div>';
        }

        // ---- observação ----
        h += '<div class="obs-bloco">';
        h += '<textarea class="obs" data-obs="' + esc(c.id) + '" rows="2" ' +
             'placeholder="O que aconteceu com a criança neste culto (opcional)">' +
             esc(c.observacao) + '</textarea>';
        h += '<button class="btn-mini" data-salvar-obs="' + esc(c.id) + '">Salvar observação</button>';
        h += '</div>';

        // ---- histórico de observações (cultos anteriores) ----
        h += '<button class="link-historico" data-hist="' + esc(c.id) + '">' +
             'Ver histórico de observações</button>';
        h += '<div class="hist-box" id="hist-' + esc(c.id) + '" style="display:none"></div>';

        if (!c.saida) {
          // chamado ao responsável: banheiro, choro, mal-estar
          if (c.chamado) {
            h += '<div class="chamado-aberto">';
            h += '<div class="chamado-tit">Responsável acionado</div>';
            h += '<div class="chamado-lin">' + esc(c.chamado.motivo) +
                 ' · chamado às ' + esc(c.chamado.chamadoEm) + '</div>';
            if (c.chamado.paiAvisou === 'Sim') {
              h += '<div class="chamado-ok">✓ Pai avisou que está indo às ' +
                   esc(c.chamado.avisoEm) + '</div>';
              if (c.chamado.resposta) {
                h += '<div class="chamado-resp">“' + esc(c.chamado.resposta) + '”</div>';
              }
              h += '<button class="btn-chegou" data-chegou="' + esc(c.id) + '">' +
                   'Já atendi / chegou</button>';
            } else {
              h += '<div class="chamado-espera">Aguardando o pai confirmar…</div>';
            }
            h += '</div>';
          } else {
            h += '<button class="btn-chamar" data-chamar="' + esc(c.id) + '">' +
                 'Chamar o responsável</button>';
          }
          h += '<button class="btn-saida" data-saida="' + esc(c.id) + '">Registrar saída</button>';
        }

        h += '</div>';
      });
      h += '</div>';
    }

    h += '<a class="voltar" href="#" id="trocarSala">← Trocar de sala</a>';

    app.innerHTML = h;

    document.querySelectorAll('[data-salvar-obs]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-salvar-obs');
        var ta = document.querySelector('[data-obs="' + id + '"]');
        b.disabled = true;
        b.textContent = 'Salvando…';
        chamar('observacao', { id: id, observacao: ta.value, quem: eu || '' })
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

    document.querySelectorAll('[data-hist]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-hist');
        var caixa = document.getElementById('hist-' + id);
        if (!caixa) return;
        if (caixa.style.display === 'block') {
          caixa.style.display = 'none';
          b.textContent = 'Ver histórico de observações';
          return;
        }
        caixa.style.display = 'block';
        caixa.innerHTML = '<div class="hist-carregando">Carregando…</div>';
        b.textContent = 'Esconder histórico';
        chamar('historico', { id: id }).then(function (r) {
          caixa.innerHTML = montarHistorico(r.observacoes || []);
        }).catch(function (e) {
          caixa.innerHTML = '<div class="hist-vazio">' + esc(e.message) + '</div>';
        });
      };
    });

    var bf = document.getElementById('btnFechar');
    if (bf) bf.onclick = function () { telaEncerramento(); };

    document.querySelectorAll('[data-conf]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-conf');
        b.disabled = true;
        b.textContent = 'Confirmando…';
        chamar('confirmarPresenca', { id: id, quem: eu })
          .then(function () { recarregarSala(); })
          .catch(function (e) { b.disabled = false; aviso(e.message, true); });
      };
    });

    document.querySelectorAll('[data-desconf]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm('Desfazer a presença desta criança?')) return;
        chamar('desfazerPresenca', { id: b.getAttribute('data-desconf') })
          .then(function () { recarregarSala(); })
          .catch(function (e) { aviso(e.message, true); });
      };
    });

    document.querySelectorAll('[data-chamar]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-chamar');
        abrirMotivo(id, b);
      };
    });

    document.querySelectorAll('[data-chegou]').forEach(function (b) {
      b.onclick = function () { abrirFechamento(b.getAttribute('data-chegou'), b); };
    });

    document.querySelectorAll('[data-saida]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-saida');
        if (!confirm('Registrar a saída desta criança?')) return;
        b.disabled = true;
        b.textContent = 'Registrando…';
        chamar('saida', { id: id })
          .then(function (r) {
            recarregarSala('Saída registrada às ' + r.hora + '.');
          })
          .catch(function (e) {
            aviso(e.message, true);
            b.disabled = false;
            b.textContent = 'Registrar saída';
          });
      };
    });

    montarBlocoAula(r);

    var trocar = document.getElementById('trocarSala');
    if (trocar) trocar.onclick = function (e) {
      e.preventDefault();
      guardar(CHAVE_SALA, '');
      telaSalas();
    };
}


/* ---------- quem está na aula ---------- */
function montarBlocoAula(r) {
  var chips = document.getElementById('aulaChips');
  var btn = document.getElementById('marcarAula');
  var lista = document.getElementById('aulaLista');
  if (!chips) return;

  var culto = r.culto || cultoEscolhido || cultoSugerido || '';
  var atuais = [];

  function pinta() {
    if (!atuais.length) {
      chips.innerHTML = '<span class="aula-vazio">Ninguém marcado ainda</span>';
    } else {
      chips.innerHTML = atuais.map(function (n) {
        return '<span class="chip">' + avatarDe(n, avatarDaPessoa(n), 22) + esc(n) +
               '<button class="chip-x" data-tirar="' + esc(n) + '" aria-label="remover">×</button></span>';
      }).join('');
      chips.querySelectorAll('[data-tirar]').forEach(function (x) {
        x.onclick = function () {
          var alvo = x.getAttribute('data-tirar');
          atuais = atuais.filter(function (n) { return n !== alvo; });
          gravar();
        };
      });
    }
  }

  function gravar() {
    // manda a função de cada um (Meire=Apoio;Ana=Discipulador)
    var funcoes;
    try { funcoes = JSON.parse(localStorage.getItem('kids.vol.funcoes') || '{}'); } catch (e) { funcoes = {}; }
    if (eu && funcaoAtual) funcoes[eu] = funcaoAtual;
    try { localStorage.setItem('kids.vol.funcoes', JSON.stringify(funcoes)); } catch (e) {}
    var pares = atuais.map(function (n) { return n + '=' + (funcoes[n] || ''); }).join(';');

    chamar('aula', { sala: r.sala, culto: culto, voluntarios: atuais.join(';'), funcoes: pares })
      .then(function () { pinta(); })
      .catch(function (e) { aviso(e.message, true); });
  }

  chamar('aulaHoje', { sala: r.sala, culto: culto }).then(function (a) {
    atuais = a.voluntarios || [];
    pinta();
  }).catch(function () { pinta(); });

  btn.onclick = function () {
    if (lista.style.display === 'block') { lista.style.display = 'none'; return; }

    var h = '<div class="aula-todos">';
    dadosPessoas.forEach(function (p) {
      var marcado = atuais.indexOf(p.nome) !== -1;
      h += '<button class="aula-pessoa' + (marcado ? ' on' : '') + '" data-add="' + esc(p.nome) + '">' +
           '<span class="check">' + (marcado ? '✓' : '') + '</span>' +
           avatarDe(p.nome, p.avatar, 26) +
           '<span>' + esc(p.nome) + '</span></button>';
    });
    h += '</div>';
    lista.innerHTML = h;
    lista.style.display = 'block';

    lista.querySelectorAll('[data-add]').forEach(function (b) {
      b.onclick = function () {
        var n = b.getAttribute('data-add');
        var i = atuais.indexOf(n);
        if (i === -1) atuais.push(n); else atuais.splice(i, 1);
        b.classList.toggle('on');
        b.querySelector('.check').textContent = b.classList.contains('on') ? '✓' : '';
        gravar();
      };
    });
  };
}

/* Guarda a última lista carregada, para o chamado achar telefone e nome. */
var criancasDaSala = [];

function criancaPorId(id) {
  for (var i = 0; i < criancasDaSala.length; i++) {
    if (criancasDaSala[i].id === id) return criancasDaSala[i];
  }
  return null;
}

/* Motivo do chamado: banheiro, choro, mal-estar ou outro.
 * O motivo vai para a planilha e aparece na tela do pai.
 */
var MOTIVOS = ['Precisa ir ao banheiro', 'Está chorando', 'Não está se sentindo bem', 'Outro'];

function abrirMotivo(id, botao) {
  var h = '<div class="modal-fundo" id="mFundo"><div class="modal-caixa">';
  h += '<div class="modal-tit">Por que está chamando o responsável?</div>';
  MOTIVOS.forEach(function (m, i) {
    h += '<button class="modal-op" data-motivo="' + esc(m) + '">' + esc(m) + '</button>';
  });
  h += '<button class="modal-cancel" id="mCancela">Cancelar</button>';
  h += '</div></div>';
  var d = document.createElement('div');
  d.innerHTML = h;
  document.body.appendChild(d.firstChild);

  function fecha() { var f = document.getElementById('mFundo'); if (f) f.remove(); }

  document.getElementById('mCancela').onclick = fecha;
  document.getElementById('mFundo').onclick = function (e) {
    if (e.target.id === 'mFundo') fecha();
  };

  document.querySelectorAll('[data-motivo]').forEach(function (op) {
    op.onclick = function () {
      var motivo = op.getAttribute('data-motivo');
      if (motivo === 'Outro') {
        motivo = prompt('Descreva o motivo:', '');
        if (!motivo) return;
      }
      fecha();
      botao.disabled = true;
      botao.textContent = 'Chamando…';
      chamar('chamar', { id: id, motivo: motivo, quem: eu || 'Voluntário' })
        .then(function (r) {
          aviso('Responsável acionado às ' + r.hora + '.', false);
          // abre o WhatsApp com a mensagem pronta, tranquila
          var c = criancaPorId(id);
          if (c && c.telefone) {
            window.open('https://wa.me/55' + c.telefone + '?text=' +
              encodeURIComponent(mensagemChamado(c, motivo)), '_blank');
          }
          recarregarSala();
        })
        .catch(function (e) {
          aviso(e.message, true);
          botao.disabled = false;
          botao.textContent = 'Chamar o responsável';
        });
    };
  });
}

/* Fechar o chamado registrando o que o responsável respondeu.
 * A resposta dele vem pelo WhatsApp; o voluntário anota aqui para
 * ficar no histórico — o sistema não lê a conversa do WhatsApp.
 */
function abrirFechamento(id, botao) {
  var h = '<div class="modal-fundo" id="mFundo"><div class="modal-caixa">';
  h += '<div class="modal-tit">Registrar o atendimento</div>';
  h += '<label class="modal-rot">O que o responsável respondeu?</label>';
  h += '<input class="modal-input" id="mResp" placeholder="Ex.: já estou descendo">';
  h += '<label class="modal-rot">Observação <span class="opc">opcional</span></label>';
  h += '<input class="modal-input" id="mObs" placeholder="Ex.: levou ao banheiro e voltou">';
  h += '<button class="btn-chegou" id="mConfirma">Confirmar atendimento</button>';
  h += '<button class="modal-cancel" id="mCancela">Cancelar</button>';
  h += '</div></div>';
  var d = document.createElement('div');
  d.innerHTML = h;
  document.body.appendChild(d.firstChild);

  function fecha() { var f = document.getElementById('mFundo'); if (f) f.remove(); }
  document.getElementById('mCancela').onclick = fecha;
  document.getElementById('mFundo').onclick = function (e) {
    if (e.target.id === 'mFundo') fecha();
  };

  document.getElementById('mConfirma').onclick = function () {
    var resp = document.getElementById('mResp').value.trim();
    var obs = document.getElementById('mObs').value.trim();
    var junto = [resp, obs].filter(function (x) { return x; }).join(' · ');
    fecha();
    botao.disabled = true;
    botao.textContent = 'Registrando…';
    chamar('fecharChamado', { id: id, observacao: junto || 'Atendido pela equipe' })
      .then(function (r) {
        recarregarSala('Atendido em ' + r.minutos + ' min. Registrado.');
      })
      .catch(function (e) {
        aviso(e.message, true);
        botao.disabled = false;
        botao.textContent = 'Já atendi / chegou';
      });
  };
}

/* Histórico de observações de uma criança, por culto e por quem registrou. */
function montarHistorico(lista) {
  if (!lista.length) {
    return '<div class="hist-vazio">Nenhuma observação anterior registrada.</div>';
  }
  var h = '<div class="hist-lista">';
  lista.forEach(function (o) {
    h += '<div class="hist-item">';
    h += '<div class="hist-topo">';
    h += '<span class="hist-data">' + esc(o.data || '') + '</span>';
    if (o.culto) h += '<span class="hist-culto">' + esc(o.culto) + '</span>';
    h += '</div>';
    h += '<div class="hist-texto">' + esc(o.observacao || '') + '</div>';
    if (o.registradoPor) {
      h += '<div class="hist-quem">por ' + esc(o.registradoPor) + '</div>';
    }
    h += '</div>';
  });
  h += '</div>';
  return h;
}

function mensagemPai(c) {
  var nome = nomeCurto(c.nome);
  return 'Olá! Aqui é da sala ' + (c.sala || '') + ' da Lagoinha Kids. ' +
         'Está tudo bem com ' + nome + '. ' +
         'Poderia, por gentileza, passar aqui na sala para falar com a gente? ' +
         'Obrigado!';
}

/* Mensagem do chamado: tranquila, sem alarmar o responsável. */
function mensagemChamado(c, motivo) {
  var nome = nomeCurto(c.nome);
  var m = String(motivo || '');
  var corpo;
  if (m === 'Precisa ir ao banheiro') {
    corpo = nome + ' precisa ir ao banheiro.';
  } else if (m === 'Está chorando') {
    corpo = nome + ' está um pouco choroso(a) e ficaria melhor com você por perto.';
  } else if (m === 'Não está se sentindo bem') {
    corpo = nome + ' não está se sentindo bem.';
  } else {
    corpo = 'precisamos falar com você sobre ' + nome + '.';
  }
  return 'Olá! Aqui é da sala ' + (c.sala || '') + ' da Lagoinha Kids. ' +
         'Está tudo bem, mas ' + corpo + ' ' +
         'Poderia, por gentileza, passar aqui na sala? Obrigado!';
}

/* ---------- atualização automática ---------- */
var relogioSala = null;
function ligarAtualizacao() {
  if (relogioSala) clearInterval(relogioSala);
  relogioSala = setInterval(function () {
    if (document.hidden) return;
    if (!eu || !salaAtual) return;
    // só atualiza se a pessoa ainda está NA LISTA DA SALA. Antes o relógio
    // continuava rodando em outras telas (avatar, recepção...) e puxava a
    // pessoa de volta para a sala no meio do que ela estava fazendo.
    if (!document.querySelector('.sala-topo')) return;
    // só recarrega se não houver campo em edição
    var ativo = document.activeElement;
    if (ativo && (ativo.tagName === 'TEXTAREA' || ativo.tagName === 'INPUT')) return;
    chamar('sala', { sala: salaAtual, culto: cultoEscolhido || cultoSugerido || '' })
      .then(function (r) { if (document.querySelector('.sala-topo')) pintarSala(r); })
      .catch(function () {});
  }, 45000);
}

/* ---------- início ---------- */
eu = ler(CHAVE_EU, null);
salaAtual = ler(CHAVE_SALA, '');

/* Abertura rápida:
   1) mostra na hora o que ficou guardado neste celular (equipe, salas, cultos);
   2) ao mesmo tempo pede tudo ao motor NUM pedido só ('inicio');
   3) se algo mudou, redesenha a tela de nomes / de salas sem ninguém perceber. */
var CHAVE_INICIO = 'kids.vol.inicio';
var telaAtual = '';
var _inicioPromessa = null;

function aplicarInicio(r) {
  if (!r) return;
  if (r.cultos && r.cultos.length) cultos = r.cultos;
  if (r.sugerido) cultoSugerido = r.sugerido;
  if (r.salas && r.salas.length) dadosSalas = r.salas;
  if (r.pessoas) dadosPessoas = r.pessoas;
}
function buscarInicio() {
  return chamar('inicio').catch(function () {
    // motor antigo: dois pedidos AO MESMO TEMPO (não um depois do outro)
    return Promise.all([chamar('cultos'), chamar('equipe')]).then(function (v) {
      return { cultos: v[0].cultos, sugerido: v[0].sugerido, salas: v[1].salas, pessoas: v[1].pessoas };
    });
  });
}
/* devolve logo se já tem dados; senão espera o motor */
function pegarInicio() {
  if (dadosPessoas.length) return Promise.resolve();
  return _inicioPromessa || buscarInicio().then(aplicarInicio);
}

function abrir() {
  funcaoAtual = ler(CHAVE_FUNCAO, '') || '';
  cultoSugerido = cultoLocal();
  var guardado = ler(CHAVE_INICIO, null);
  if (guardado) {
    aplicarInicio(guardado);
    if (!guardado.sugerido || guardado.dia !== new Date().toDateString()) cultoSugerido = cultoLocal();
  }
  var antes = JSON.stringify(guardado && { s: guardado.salas, p: guardado.pessoas, c: guardado.cultos });

  _inicioPromessa = buscarInicio().then(function (r) {
    r.dia = new Date().toDateString();
    guardar(CHAVE_INICIO, r);
    var mudou = JSON.stringify({ s: r.salas, p: r.pessoas, c: r.cultos }) !== antes;
    aplicarInicio(r);
    _inicioPromessa = null;
    if (mudou) {
      // só redesenha se a pessoa ainda estiver nessa tela (e não no meio de outra coisa)
      if (telaAtual === 'quem' && document.querySelector('.lista-nomes')) telaQuem();
      else if (telaAtual === 'salas' && document.querySelector('.cabeca-meu') && !document.getElementById('avGrande')) {
        var y = window.scrollY || 0; telaSalas(); window.scrollTo(0, y);
      }
    }
  }).catch(function (e) {
    _inicioPromessa = null;
    if (!dadosPessoas.length) throw e;
  });

  if (!dadosSalas.length) dadosSalas = SALAS_PADRAO;
  if (!eu) { telaQuem(); return; }
  if (!ler(CHAVE_TOKEN_VOL, '')) { telaSenhaVol(eu); return; }   // ainda não entrou com a senha pessoal
  if (salaAtual) telaSala(); else telaSalas();
}

abrir();

/* ==========================================================
   RECEBER NA FILA
   O voluntário acha a família, faz o check-in e — se for
   a primeira vez — faz o cadastro ali mesmo, com a foto.
   ========================================================== */
var filaAchados = [];
var filaTimer = null;
var filaTermo = '';

function cabecaFila() {
  return '<div class="fila-cabeca">' +
    '<button class="voltar-fila" id="voltaFila">←</button>' +
    '<div><div class="ola-rotulo">Lagoinha Kids</div>' +
    '<h1 class="ola">Recepção</h1></div>' +
    '<div class="fila-eu">' + esc(String(eu || '').split(' ')[0]) + '</div>' +
    '</div>';
}

/* A recepção mexe em dados de qualquer família: só com a senha da equipe. */
function telaFila() {
  if (!ler(CHAVE_SENHA, '')) { telaSenhaEquipe(); return; }
  telaFilaBusca();
}

/* depois: para onde ir quando a senha estiver certa (padrão: recepção).
 * botao: texto do botão. Usado também para abrir a lista da sala. */
function telaSenhaEquipe(msg, depois, botao) {
  botao = botao || 'Entrar na recepção';
  var h = depois
    ? '<div class="fila-cabeca"><button class="voltar-fila" id="voltaFila">←</button>' +
      '<div><div class="ola-rotulo">' + esc(salaAtual || 'Sala') + '</div>' +
      '<h1 class="ola">Senha da equipe</h1></div></div>'
    : cabecaFila();
  h += '<div id="msg"></div>';
  h += '<div class="painel-form">';
  h += '<label for="senhaEq">Senha da equipe</label>';
  h += '<input id="senhaEq" type="password" autocomplete="off" autocapitalize="characters">';
  h += '<div class="fila-dica">É pedida uma vez neste celular.</div>';
  h += '</div>';
  h += '<button class="btn btn-azul" id="senhaOk">' + esc(botao) + '</button>';
  app.innerHTML = h;
  if (msg) aviso(msg, true);
  document.getElementById('voltaFila').onclick = function () { telaSalas(); };
  var inp = document.getElementById('senhaEq');
  inp.focus();
  inp.onkeydown = function (e) { if (e.key === 'Enter') document.getElementById('senhaOk').click(); };
  document.getElementById('senhaOk').onclick = function () {
    var v = inp.value.trim();
    if (!v) { aviso('Digite a senha da equipe.', true); return; }
    var b = document.getElementById('senhaOk');
    b.disabled = true; b.textContent = 'Conferindo…';
    chamar('senhaEquipe', { senhaEquipe: v }).then(function () {
      guardar(CHAVE_SENHA, v);
      if (depois) depois(); else telaFilaBusca();
    }).catch(function (e) {
      b.disabled = false; b.textContent = botao;
      aviso(e.message, true);
    });
  };
}

/* Qualquer chamada da recepção que voltar "senha errada" (a senha foi
 * trocada na Config) cai aqui e pede de novo. */
function erroNaFila(e) {
  if (e && e.codigo === 'SENHA_EQUIPE') { telaSenhaEquipe('A senha da equipe mudou. Digite a nova.'); return true; }
  return false;
}

function telaFilaBusca() {
  var h = cabecaFila();
  h += '<div id="msg"></div>';
  h += '<div class="fila-culto">Culto: <b>' + esc(cultoEscolhido || cultoSugerido || '—') + '</b></div>';

  h += '<div class="painel-form">';
  h += '<label for="buscaFila">Nome da criança</label>';
  h += '<input id="buscaFila" type="search" autocomplete="off" ' +
       'placeholder="Digite o nome…" value="' + esc(filaTermo) + '">';
  h += '</div>';

  h += '<div id="filaRes"></div>';

  h += '<div class="fila-sep"><span>não achou?</span></div>';
  h += '<button class="btn btn-azul fila-novo" id="filaNovo">' +
       '+ Cadastrar criança nova</button>';

  app.innerHTML = h;

  document.getElementById('voltaFila').onclick = function () { telaSalas(); };
  document.getElementById('filaNovo').onclick = function () { telaCadastroFila(''); };

  var inp = document.getElementById('buscaFila');
  inp.oninput = function () {
    filaTermo = inp.value;
    clearTimeout(filaTimer);
    filaTimer = setTimeout(function () { buscarFila(filaTermo); }, 450);
  };
  inp.focus();
  if (filaTermo.length >= 3) buscarFila(filaTermo);
}

function buscarFila(termo) {
  var box = document.getElementById('filaRes');
  if (!box) return;

  if (String(termo || '').trim().length < 3) {
    box.innerHTML = '<div class="fila-dica">Digite pelo menos 3 letras do nome.</div>';
    return;
  }

  box.innerHTML = '<div class="carregando">Procurando…</div>';

  chamar('buscarFila', { termo: termo }).then(function (r) {
    filaAchados = r.achou || [];
    if (!filaAchados.length) {
      box.innerHTML = '<div class="fila-dica">Ninguém com esse nome. ' +
        'Se for a primeira vez, use <b>Cadastrar criança nova</b>.</div>';
      return;
    }
    var h = '';
    filaAchados.forEach(function (c) {
      var pend = (c.falta && c.falta.length);
      h += '<div class="fila-card' + (pend ? ' pend' : '') + '" data-fila="' + esc(c.id) + '">';
      h += '<div class="fila-nome">' + esc(nomeNaLista(c.nome, filaAchados)) + '</div>';
      h += '<div class="fila-sala">' + esc(c.sala) + (c.idade ? ' · ' + c.idade + ' ano' + (c.idade > 1 ? 's' : '') : '') + '</div>';
      if (pend) {
        h += '<div class="fila-falta">Falta a foto do rosto — toque para tirar agora</div>';
      }
      h += '</div>';
    });
    box.innerHTML = h;

    document.querySelectorAll('[data-fila]').forEach(function (b) {
      b.onclick = function () { abrirFila(b.getAttribute('data-fila')); };
    });
  }).catch(function (e) {
    if (erroNaFila(e)) return;
    box.innerHTML = '<div class="erro-box">' + esc(e.message) + '</div>';
  });
}

function abrirFila(id) {
  var c = filaAchados.filter(function (x) { return x.id === id; })[0];
  if (!c) return;

  var h = cabecaFila();
  h += '<div id="msg"></div>';
  h += '<div class="fila-ficha">';
  h += '<div class="fila-ficha-nome">' + esc(nomeCurto(c.nome)) + '</div>';
  h += '<div class="fila-ficha-sala">' + esc(c.sala) + '</div>';
  h += '</div>';

  if (c.falta && c.falta.indexOf('foto') >= 0) {
    h += '<div class="fila-aviso">Para fazer o check-in, precisa da foto do rosto.</div>';
    h += '<button class="btn btn-azul" id="filaFoto">Tirar a foto agora</button>';
    h += '<button class="btn btn-claro" id="filaVolta">← Voltar</button>';
    app.innerHTML = h;
    document.getElementById('filaVolta').onclick = function () { telaFila(); };
    document.getElementById('filaFoto').onclick = function () {
      tirarFoto({ rotulo: 'Foto do rosto' }).then(function (dataUrl) {
        return postarComRetry('foto', { id: c.id, foto: dataUrl }, 3);
      }).then(function () {
        // recarrega a ficha: agora ela está completa e pede o WhatsApp do dia
        return chamar('buscarFila', { termo: c.nome });
      }).then(function (r) {
        filaAchados = r.achou || [];
        abrirFila(c.id);
      }).catch(function (e) {
        if (!/Cancelado/i.test(e.message)) aviso(e.message, true);
      });
    };
    return;
  }

  // confere o rosto antes de liberar
  h += '<div class="fila-rosto" id="filaRosto"><div class="carregando">Carregando a foto…</div></div>';
  h += '<div class="fila-dica centro">Confira se é a mesma criança da foto.</div>';

  // quem trouxe hoje (tia, avó, vizinha…) — fica registrado no check-in
  h += '<div class="painel-form">';
  h += '<label for="filaQuem">Quem trouxe hoje</label>';
  h += '<input id="filaQuem" autocomplete="off" placeholder="Nome de quem está trazendo">';
  h += '<label for="filaPar">Parentesco</label>';
  h += '<input id="filaPar" list="listaPar" autocomplete="off" placeholder="Mãe, pai, tia, avó…">';
  h += '<datalist id="listaPar"><option value="Mãe"><option value="Pai"><option value="Avó">' +
       '<option value="Avô"><option value="Tia"><option value="Tio"><option value="Irmã">' +
       '<option value="Irmão"><option value="Madrinha"><option value="Padrinho"><option value="Amiga da família"></datalist>';
  // pede o WhatsApp do dia: obrigatório e prevalece sobre o do cadastro
  h += '<label for="filaTel">WhatsApp de quem trouxe</label>';
  h += '<input id="filaTel" type="tel" inputmode="numeric" placeholder="(35) 99999-9999">';
  h += '<div class="fila-dica">Serve para chamar quem trouxe se a criança precisar.</div>';
  h += '</div>';
  h += '<button class="btn btn-azul" id="filaOk">Fazer check-in</button>';
  h += '<button class="btn btn-claro" id="filaVolta">← Voltar</button>';

  app.innerHTML = h;

  var tel = document.getElementById('filaTel');
  tel.oninput = function () {
    var v = soDigitos(tel.value).slice(0, 11);
    tel.value = bonito(v);
  };
  document.getElementById('filaQuem').focus();

  chamar('lerFoto', { id: c.id, quem: eu || '' }).then(function (r) {
    var box = document.getElementById('filaRosto');
    if (!box) return;
    box.innerHTML = r.foto
      ? '<img src="data:image/jpeg;base64,' + esc(String(r.foto).replace(/^data:[^,]+,/, '')) + '" alt="">'
      : '<div class="fila-dica">Sem foto no cadastro.</div>';
  }).catch(function (e) {
    if (erroNaFila(e)) return;
    var box = document.getElementById('filaRosto');
    if (box) box.innerHTML = '<div class="fila-dica">Não consegui carregar a foto.</div>';
  });

  document.getElementById('filaVolta').onclick = function () { telaFila(); };
  document.getElementById('filaOk').onclick = function () {
    var quem = document.getElementById('filaQuem').value.trim();
    var parentesco = document.getElementById('filaPar').value.trim();
    var t = soDigitos(tel.value);
    if (!quem) { aviso('Informe quem trouxe a criança hoje.', true); return; }
    if (!parentesco) { aviso('Informe o parentesco de quem trouxe.', true); return; }
    if (t.length < 10) { aviso('Informe o WhatsApp com DDD.', true); return; }
    fazerCheckinFila(c.id, t, quem, parentesco);
  };
}

function fazerCheckinFila(id, telefone, trazidoPor, parentesco) {
  var botao = document.getElementById('filaOk');
  if (botao) { botao.disabled = true; botao.textContent = 'Registrando…'; }

  var par = { id: id, culto: cultoEscolhido || cultoSugerido, quem: eu || '' };
  if (telefone) par.telefone = telefone;
  if (trazidoPor) { par.trazidoPor = trazidoPor; par.parentescoTrouxe = parentesco || ''; }

  chamar('checkin', par).then(function (r) {
    r.trazidoPor = trazidoPor || '';
    r.parentescoTrouxe = parentesco || '';
    telaFilaPronto(r);
  }).catch(function (e) {
    if (botao) { botao.disabled = false; botao.textContent = 'Fazer check-in'; }
    if (erroNaFila(e)) return;
    aviso(e.message, true);
  });
}

/* Mensagem pronta para os pais quando outra pessoa trouxe.
 * Começa por "está tudo bem" — nunca assustar. */
function linkAvisoPais(r) {
  var tel = soDigitos(r.whatsResponsavel);
  if (tel.length < 10) return '';
  if (tel.length <= 11) tel = '55' + tel;
  var txt = 'Olá' + (r.responsavel ? ', ' + String(r.responsavel).split(' ')[0] : '') + '! ' +
    'Está tudo bem 😊 ' + nomeCurto(r.nome) + ' fez check-in no Lagoinha Kids hoje' +
    (r.trazidoPor ? ', trazida(o) por ' + r.trazidoPor + (r.parentescoTrouxe ? ' (' + r.parentescoTrouxe + ')' : '') : '') +
    '. Sala: ' + (r.sala || '') + '. Código do dia para a retirada: ' + (r.codigo || '') + '.';
  return 'https://wa.me/' + tel + '?text=' + encodeURIComponent(txt);
}

function telaFilaPronto(r) {
  var h = cabecaFila();
  h += '<div class="fila-pronto">';
  h += '<div class="fila-ok-ico">✓</div>';
  h += '<div class="fila-pronto-txt">Check-in feito</div>';
  h += '</div>';

  h += '<div class="fila-cod">';
  h += '<div class="fila-cod-nome">' + esc(nomeCurto(r.nome)) + '</div>';
  h += '<div class="fila-cod-sala">' + esc(r.sala) + '</div>';
  h += '<div class="fila-cod-num">' + esc(r.codigo) + '</div>';
  h += '<div class="fila-cod-leg">Mostre este código a quem trouxe</div>';
  h += '</div>';

  var link = linkAvisoPais(r);
  if (link) {
    h += '<a class="btn btn-verde" id="filaAvisa" href="' + esc(link) + '" target="_blank" rel="noopener">' +
         'Avisar ' + esc(String(r.responsavel || 'o responsável').split(' ')[0]) + ' no WhatsApp</a>';
  }

  h += '<button class="btn btn-azul" id="filaOutro">Fazer outro check-in</button>';
  h += '<button class="btn btn-claro" id="filaSair">← Voltar às salas</button>';

  app.innerHTML = h;

  document.getElementById('filaOutro').onclick = function () {
    filaTermo = '';
    telaFila();
  };
  document.getElementById('filaSair').onclick = function () { telaSalas(); };
}

/* ---------- cadastro feito na fila ---------- */
var cf = null;

function telaCadastroFila(nomeInicial) {
  cf = { nome: nomeInicial || '', nascimento: '', responsavel: '', telefone: '', foto: '' };

  var h = cabecaFila();
  h += '<div id="msg"></div>';
  h += '<div class="sub">Cadastro rápido — a criança já sai com o check-in feito.</div>';

  h += '<div class="painel-form">';
  h += '<label for="cfNome">Nome completo da criança</label>';
  h += '<input id="cfNome" type="text" autocomplete="off" value="' + esc(cf.nome) + '">';
  h += '<label for="cfNasc" style="margin-top:14px">Data de nascimento</label>';
  h += '<input id="cfNasc" type="date">';
  h += '</div>';

  h += '<div class="painel-form">';
  h += '<label for="cfResp">Nome do responsável</label>';
  h += '<input id="cfResp" type="text" autocomplete="off">';
  h += '<label for="cfTel" style="margin-top:14px">WhatsApp do responsável</label>';
  h += '<input id="cfTel" type="tel" inputmode="numeric" placeholder="(35) 99999-9999">';
  h += '</div>';

  h += '<div class="panpel-form"></div>';
  h += '<div class="fila-foto-cx" id="cfFotoCx">';
  h += '<div class="fila-foto-vazia">Toque para tirar a foto do rosto</div>';
  h += '</div>';
  h += '<div class="fila-dica">A foto é obrigatória e fica comprimida automaticamente.</div>';

  h += '<label class="fila-check"><input type="checkbox" id="cfImg">';
  h += '<span>Autorizo o uso da imagem nas atividades da igreja</span></label>';

  h += '<button class="btn btn-azul" id="cfOk">Salvar e fazer check-in</button>';
  h += '<button class="btn btn-claro" id="cfVolta">← Voltar</button>';

  app.innerHTML = h;

  var tel = document.getElementById('cfTel');
  tel.oninput = function () {
    tel.value = bonito(soDigitos(tel.value).slice(0, 11));
  };

  podeTirarFoto();
  function podeTirarFoto() {
    document.getElementById('cfFotoCx').onclick = function () {
      tirarFoto({ rotulo: 'Foto do rosto' }).then(function (dataUrl) {
        cf.foto = dataUrl;
        var cx = document.getElementById('cfFotoCx');
        cx.innerHTML = '<img class="fila-foto" src="' + dataUrl + '" alt="">';
        cx.classList.add('tem');
      }).catch(function (e) {
        if (!/Cancelado/i.test(e.message)) aviso(e.message, true);
      });
    };
  }

  document.getElementById('cfVolta').onclick = function () { telaFila(); };
  document.getElementById('cfOk').onclick = function () { salvarCadastroFila(); };
}

function salvarCadastroFila() {
  var nome = document.getElementById('cfNome').value.trim();
  var nasc = document.getElementById('cfNasc').value;
  var resp = document.getElementById('cfResp').value.trim();
  var tel = soDigitos(document.getElementById('cfTel').value);
  var img = document.getElementById('cfImg').checked;

  if (nome.split(/\s+/).length < 2) { aviso('Informe o nome completo da criança.', true); return; }
  if (!nasc) { aviso('Informe a data de nascimento.', true); return; }
  if (!resp) { aviso('Informe o nome do responsável.', true); return; }
  if (tel.length < 10) { aviso('Informe o WhatsApp com DDD.', true); return; }
  if (!cf.foto) { aviso('A foto do rosto é obrigatória.', true); return; }
  if (!img) { aviso('É preciso autorizar (ou não) o uso da imagem.', true); return; }

  var b = document.getElementById('cfOk');
  b.disabled = true; b.textContent = 'Salvando…';

  // POST: a foto do rosto é grande demais para ir no endereço (GET falha no celular)
  postar('cadastrar', {
    responsavel: resp, telefone: tel,
    parentesco: 'Responsável', ciencia: 'Sim', lgpd: 'Sim',
    visitante: 'Sim',
    filhos: JSON.stringify([{
      nome: nome, nascimento: nasc,
      imagem: 'Sim', foto: cf.foto
    }])
  }).then(function (r) {
    var id = r.criados[0].id;
    return chamar('checkin', {
      id: id, telefone: tel, culto: cultoEscolhido || cultoSugerido
    });
  }).then(function (r) {
    telaFilaPronto(r);
  }).catch(function (e) {
    b.disabled = false; b.textContent = 'Salvar e fazer check-in';
    if (erroNaFila(e)) return;
    aviso(e.message, true);
  });
}

/* ==========================================================
   ENCERRAMENTO DA AULA
   Checklist + recado para a liderança. Só libera quando
   todas as crianças tiverem saída e todos os itens forem
   conferidos. Nada é perdido se a página recarregar.
   ========================================================== */
var CHAVE_ENC = 'kids.vol.encerrando';

function telaEncerramento() {
  app.innerHTML = '<div class="carregando">Carregando…</div>';
  chamar('situacaoEncerramento', { sala: salaAtual, culto: cultoEscolhido || cultoSugerido })
    .then(function (r) {
      if (r.jaEncerrada) { pintarJaEncerrada(r); return; }
      pintarEncerramento(r);
    })
    .catch(function (e) {
      app.innerHTML = '<div class="erro-box">' + esc(e.message) + '</div>' +
        '<a class="voltar" href="#" id="voltaEnc">← Voltar</a>';
      var v = document.getElementById('voltaEnc');
      if (v) v.onclick = function (ev) { ev.preventDefault(); telaSala(); };
    });
}

function pintarEncerramento(r) {
  var guardado = ler(CHAVE_ENC, null) || {};
  var mesmaAula = guardado.sala === r.sala && guardado.culto === r.culto && guardado.data === r.data;
  var marcados = mesmaAula ? (guardado.itens || []) : [];
  var obs = mesmaAula ? (guardado.obs || '') : '';

  var h = '';
  h += '<div class="enc-cabeca">';
  h += '<button class="voltar-fila" id="voltaEnc">←</button>';
  h += '<div class="enc-sala">' + esc(r.sala) + ' · ' + esc(r.culto) + '</div>';
  h += '</div>';

  h += '<h1 class="enc-tit">Vamos finalizar?</h1>';
  h += '<p class="enc-sub">Antes de sair, confira se está tudo em ordem na sala.</p>';
  h += '<div id="msg"></div>';

  /* ---- pendências de checkout ---- */
  if (!r.podeEncerrar) {
    h += '<div class="enc-bloqueio">';
    h += '<div class="enc-bloq-tit">Falta registrar a saída de ' +
         r.pendentes.length + ' criança' + (r.pendentes.length > 1 ? 's' : '') + '</div>';
    r.pendentes.forEach(function (c) {
      h += '<div class="enc-bloq-lin">' + esc(nomeCurto(c.nome)) + '</div>';
    });
    h += '<div class="enc-bloq-leg">Volte para a sala e registre a saída antes de encerrar.</div>';
    h += '<button class="btn btn-claro" id="encVoltarSala">Voltar para a sala</button>';
    h += '</div>';
    app.innerHTML = h;
    document.getElementById('voltaEnc').onclick = function () { telaSala(); };
    document.getElementById('encVoltarSala').onclick = function () { telaSala(); };
    return;
  }

  /* ---- checklist com progresso ---- */
  h += '<div class="enc-prog">';
  h += '<div class="enc-prog-txt"><b id="encConta">0</b> de ' + r.itens.length + ' itens conferidos</div>';
  h += '<div class="enc-barra"><span id="encBarra"></span></div>';
  h += '</div>';

  h += '<div class="enc-lista">';
  r.itens.forEach(function (it, i) {
    var on = marcados.indexOf(it) !== -1;
    h += '<label class="enc-item' + (on ? ' on' : '') + '">' +
         '<input type="checkbox" class="enc-ck" data-item="' + esc(it) + '"' +
         (on ? ' checked' : '') + '>' +
         '<span class="enc-item-txt">' + esc(it) + '</span></label>';
  });
  h += '</div>';

  /* ---- recado para a liderança ---- */
  h += '<div class="enc-secao">';
  h += '<div class="enc-secao-tit">Alguma situação que a liderança precisa saber?</div>';
  h += '<p class="enc-secao-sub">Aconteceu algo durante a aula? Quer deixar algum recado, ' +
       'sugestão ou comunicar alguma ocorrência?</p>';
  h += '<textarea id="encObs" class="enc-obs" rows="4" ' +
       'placeholder="Escreva sua mensagem aqui...">' + esc(obs) + '</textarea>';
  h += '<div class="enc-opc">Opcional — pode finalizar sem escrever nada.</div>';
  h += '</div>';

  h += '<button class="btn btn-azul enc-btn" id="encOk" disabled>Finalizar aula</button>';
  h += '<div class="enc-leg">Você está encerrando como <b>' + esc(eu || '') + '</b>' +
       (funcaoAtual ? ' · ' + esc(funcaoAtual) : '') + '</div>';

  app.innerHTML = h;

  var btn = document.getElementById('encOk');
  var conta = document.getElementById('encConta');
  var barra = document.getElementById('encBarra');
  var campoObs = document.getElementById('encObs');

  function atualiza() {
    var lista = [];
    document.querySelectorAll('.enc-ck').forEach(function (ck) {
      var lab = ck.parentNode;
      lab.classList.toggle('on', ck.checked);
      if (ck.checked) lista.push(ck.getAttribute('data-item'));
    });
    conta.textContent = lista.length;
    barra.style.width = Math.round(lista.length / r.itens.length * 100) + '%';
    btn.disabled = lista.length < r.itens.length;
    guardar(CHAVE_ENC, { sala: r.sala, culto: r.culto, data: r.data,
                         itens: lista, obs: campoObs.value });
  }

  document.querySelectorAll('.enc-ck').forEach(function (ck) { ck.onchange = atualiza; });
  campoObs.oninput = atualiza;
  atualiza();

  document.getElementById('voltaEnc').onclick = function () { telaSala(); };
  btn.onclick = function () { mandarEncerramento(r); };
}

function mandarEncerramento(r) {
  var marcados = [];
  document.querySelectorAll('.enc-ck').forEach(function (ck) {
    if (ck.checked) marcados.push(ck.getAttribute('data-item'));
  });
  var obs = (document.getElementById('encObs') || {}).value || '';
  var btn = document.getElementById('encOk');
  btn.disabled = true; btn.textContent = 'Encerrando…';

  chamar('fecharAula', {
    sala: r.sala, culto: r.culto, quem: eu, funcao: funcaoAtual,
    itens: marcados.join(';'), observacao: obs
  }).then(function (res) {
    guardar(CHAVE_ENC, '');
    telaAulaEncerrada(res);
  }).catch(function (e) {
    btn.disabled = false; btn.textContent = 'Finalizar aula';
    // se alguém encerrou antes, mostra o estado real
    if (/já foi encerrada/i.test(e.message)) { telaEncerramento(); return; }
    aviso(e.message, true);
  });
}

function telaAulaEncerrada(res) {
  var h = '';
  h += '<div class="enc-fim">';
  h += '<div class="enc-fim-ico">✓</div>';
  h += '<h1 class="enc-fim-tit">Aula finalizada!</h1>';
  h += '<p class="enc-fim-sub">Obrigado por servir!</p>';
  h += '<p class="enc-fim-txt">Cada detalhe importa. Obrigado por cuidar das nossas ' +
       'crianças e fazer parte dessa missão!</p>';
  h += '<p class="enc-fim-ate">Até o próximo culto! ❤️</p>';
  h += '<div class="enc-status">Aula encerrada</div>';
  h += '</div>';

  h += '<div class="enc-resumo">';
  h += '<div class="enc-res-lin"><span>Sala</span><b>' + esc(res.sala || '') + '</b></div>';
  h += '<div class="enc-res-lin"><span>Culto</span><b>' + esc(res.culto || '') + '</b></div>';
  h += '<div class="enc-res-lin"><span>Crianças</span><b>' + esc(String(res.criancas || 0)) + '</b></div>';
  h += '<div class="enc-res-lin"><span>Encerramento</span><b>' + esc(res.hora || '') + '</b></div>';
  h += '</div>';

  /* envio para a liderança: só mostramos o que realmente aconteceu */
  var lideres = (res.lideres && res.lideres.length) ? res.lideres
    : (res.whatsappLideranca ? [{ nome: 'liderança', whatsapp: String(res.whatsappLideranca) }] : []);
  if (lideres.length) {
    lideres.forEach(function (l) {
      var link = 'https://wa.me/55' + l.whatsapp + '?text=' + encodeURIComponent(res.relatorio || '');
      h += '<a class="btn btn-zap-lider" href="' + link + '" target="_blank" rel="noopener">' +
           'Enviar o relatório para ' + esc(l.nome) + '</a>';
    });
    h += '<div class="enc-leg">Abre o WhatsApp com a mensagem pronta — toque em enviar. ' +
         (lideres.length > 1 ? 'Pode enviar para um ou para os dois.' : '') + '</div>';
  } else {
    h += '<div class="enc-aviso">O relatório ficou salvo na planilha, mas o WhatsApp da ' +
         'liderança ainda não está configurado. Avise a coordenação.</div>';
  }

  if (res.enviadoPorEmail) {
    h += '<div class="enc-ok-envio">✓ Relatório enviado por e-mail para ' + esc(res.enviadoPorEmail) + '</div>';
  }
  if (res.emailErro) {
    h += '<div class="enc-aviso">O e-mail não saiu: ' + esc(res.emailErro) + '</div>';
  }

  h += '<button class="btn btn-claro" id="encSair">Voltar às salas</button>';
  app.innerHTML = h;

  document.getElementById('encSair').onclick = function () { telaSalas(); };
}

function pintarJaEncerrada(r) {
  var f = r.fechamento || {};
  var h = '';
  h += '<div class="enc-fim">';
  h += '<div class="enc-fim-ico fim">✓</div>';
  h += '<h1 class="enc-fim-tit">Aula já encerrada</h1>';
  h += '<p class="enc-fim-sub">' + esc(r.sala) + ' · ' + esc(r.culto) + '</p>';
  h += '<div class="enc-status">Aula encerrada</div>';
  h += '</div>';
  h += '<div class="enc-resumo">';
  h += '<div class="enc-res-lin"><span>Encerrada por</span><b>' + esc(f.quem || '—') + '</b></div>';
  h += '<div class="enc-res-lin"><span>Função</span><b>' + esc(f.funcao || '—') + '</b></div>';
  h += '<div class="enc-res-lin"><span>Horário</span><b>' + esc(f.hora || '—') + '</b></div>';
  h += '<div class="enc-res-lin"><span>Crianças</span><b>' + esc(String(f.criancas || 0)) + '</b></div>';
  h += '</div>';
  if (f.observacao) {
    h += '<div class="enc-obs-ver"><div class="enc-obs-rot">Recado à liderança</div>' +
         esc(f.observacao) + '</div>';
  }
  h += '<button class="btn btn-claro" id="encSair2">Voltar às salas</button>';
  app.innerHTML = h;
  document.getElementById('encSair2').onclick = function () { telaSalas(); };
}

function pintarFechado(r) {
  telaAulaEncerrada(r || {});
}


/* ==========================================================
   SENHA PESSOAL DO VOLUNTÁRIO
   1º acesso: senha da equipe + cria a sua senha de 6 números.
   Depois: só a sua senha. Este celular fica conectado.
   ========================================================== */
function telaSenhaVol(nome, msg, modo) {
  telaAtual = 'senhaVol';
  document.body.classList.remove('inicio');
  var pessoa = dadosPessoas.filter(function (x) { return x.nome === nome; })[0];
  if (!modo) modo = (pessoa && pessoa.temSenha === false) ? 'criar' : 'entrar';
  var temEq = !!ler(CHAVE_SENHA, '');
  var primeiro = String(nome || '').split(' ')[0];

  var h = '<div class="fila-cabeca"><button class="voltar-fila" id="volVolta">←</button>' +
          '<div><div class="ola-rotulo">' + (modo === 'criar' ? 'Primeiro acesso' : 'Voluntário') + '</div>' +
          '<h1 class="ola">Olá, ' + esc(primeiro) + '! 👋</h1></div></div>';
  h += '<div id="msg"></div>';
  h += '<div class="painel-form">';
  if (modo === 'criar') {
    h += '<p class="vol-explica">Crie a <b>sua senha de 6 números</b>. Ela é só sua: assim ninguém entra no seu nome.</p>';
    if (!temEq) {
      h += '<label class="rotulo-grande" for="volEq">Senha da equipe</label>' +
           '<input id="volEq" type="password" autocomplete="off" autocapitalize="characters" placeholder="a que a coordenação passou">';
    }
    h += campoPinVol('volPin', '👇 Crie a sua senha (6 números)', 'new-password');
    h += campoPinVol('volPin2', 'Repita a senha', 'new-password');
    h += '<button class="btn btn-azul btn-largo" id="volOk">Criar minha senha ›</button>';
  } else {
    h += campoPinVol('volPin', '👇 Digite a sua senha de 6 números', 'current-password');
    h += '<button class="btn btn-azul btn-largo" id="volOk">Entrar ›</button>';
    h += '<p class="vol-explica">Este celular fica conectado. Não precisa digitar todo culto.</p>';
  }
  h += '</div>';
  h += modo === 'criar'
    ? '<button class="link-mini" id="volTroca">Já criei a minha senha</button>'
    : '<button class="link-mini" id="volEsqueci">Esqueci a minha senha</button>';

  app.innerHTML = h;
  if (msg) aviso(msg, true);
  ['volPin', 'volPin2'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.oninput = function () { el.value = soDigitos(el.value).slice(0, 6); };
  });
  var primeiroCampo = document.getElementById(modo === 'criar' && !temEq ? 'volEq' : 'volPin');
  if (primeiroCampo) primeiroCampo.focus();

  document.getElementById('volVolta').onclick = function () {
    guardar(CHAVE_EU, ''); eu = null; telaQuem();
  };
  var troca = document.getElementById('volTroca');
  if (troca) troca.onclick = function () { telaSenhaVol(nome, '', 'entrar'); };
  var esq = document.getElementById('volEsqueci');
  if (esq) esq.onclick = function () {
    aviso('Peça à coordenação para apagar a sua senha na planilha (aba Equipe). Depois é só entrar de novo e criar outra.', false);
  };

  var ok = document.getElementById('volOk');
  var pinEl = document.getElementById('volPin');
  pinEl.onkeydown = function (e) { if (e.key === 'Enter' && modo === 'entrar') ok.click(); };
  ok.onclick = function () {
    var pin = pinEl.value;
    if (!/^\d{6}$/.test(pin)) return aviso('A senha tem 6 números.', true);
    var dados = { nome: nome, pin: pin };
    var eqDigitada = '';
    if (modo === 'criar') {
      if (document.getElementById('volPin2').value !== pin) return aviso('As duas senhas não estão iguais.', true);
      if (!temEq) {
        eqDigitada = document.getElementById('volEq').value.trim();
        if (!eqDigitada) return aviso('Digite a senha da equipe.', true);
        dados.senhaEquipe = eqDigitada;
      }
    }
    var txt = ok.textContent;
    ok.disabled = true; ok.textContent = 'Conferindo…';
    chamar(modo === 'criar' ? 'volCriarSenha' : 'volEntrar', dados).then(function (r) {
      if (eqDigitada) guardar(CHAVE_SENHA, eqDigitada);
      guardar(CHAVE_TOKEN_VOL, r.tokenVol);
      eu = r.nome || nome;
      guardar(CHAVE_EU, eu);
      dadosPessoas.forEach(function (x) { if (x.nome === eu) x.temSenha = true; });
      if (salaAtual) telaSala(); else telaSalas();
      if (modo === 'criar') setTimeout(function () { aviso('Senha criada! Este celular fica conectado. 🎉', false); }, 50);
    }).catch(function (e) {
      ok.disabled = false; ok.textContent = txt;
      if (e.codigo === 'SEM_SENHA_VOL') { telaSenhaVol(nome, 'Primeiro acesso: crie a sua senha.', 'criar'); return; }
      if (e.codigo === 'JA_TEM_SENHA_VOL') { telaSenhaVol(nome, e.message, 'entrar'); return; }
      pinEl.value = '';
      aviso(e.message, true);
    });
  };
}
function campoPinVol(id, rotulo, auto) {
  return '<label class="rotulo-grande" for="' + id + '">' + rotulo + '</label>' +
    '<input id="' + id + '" class="campo-pin" type="password" inputmode="numeric" ' +
    'pattern="[0-9]*" maxlength="6" autocomplete="' + (auto || 'off') + '" placeholder="••••••">';
}
