/* ==========================================================
   LAGOINHA KIDS — PAIS E RESPONSÁVEIS
   ----------------------------------------------------------
   Lagoinha Três Corações · Lagoinha Kids

   Tela 1: dois caminhos (já sou cadastrado · sou visitante)
   Tela 2: cadastro em etapas (responsive · visitante)
   Tela 3: área da família (check-in, check-out, códigos, edição)
   ========================================================== */

var API = (typeof KIDS_API !== 'undefined') ? KIDS_API : '';
var CHAVE_TEL = 'kids.pai.telefone';
var CHAVE_FAM = 'kids.pai.familia';
var CHAVE_COD = 'kids.pai.codigo';
var CHAVE_TOKEN = 'kids.pai.token';   // "lembrar este celular" depois do PIN

var app = document.getElementById('app');
var cultos = ['Culto Fé', 'Família Manhã', 'Família Noite', 'Outro'];
var cultoSugerido = '';
var cultoEscolhido = '';

/* estado do cadastro em etapas */
var cad = null;

/* ==========================================================
   AUXILIARES
   ========================================================== */
/* Nome para exibir: só o primeiro e o último.
 * "Júlia Ramalho de Souza" -> "Júlia Souza"
 * O nome completo continua no cadastro e na planilha.
 */
function nomeCurto(nome) {
  var p = String(nome || '').trim().split(/\s+/).filter(function (x) { return x; });
  if (!p.length) return '';
  if (p.length === 1) return p[0];
  // "Júlia Souza Júnior" fica "Júlia Souza Júnior", não "Júlia Júnior"
  if (p.length > 2 && /^(j[uú]nior|jr\.?|filho|filha|neto|neta|sobrinho|segundo|terceiro)$/i.test(p[p.length - 1])) {
    return p[0] + ' ' + p[p.length - 2] + ' ' + p[p.length - 1];
  }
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
function comToken(dados) {
  var d = {};
  Object.keys(dados || {}).forEach(function (k) { d[k] = dados[k]; });
  var tk = ler(CHAVE_TOKEN, '');
  if (tk && !d.token) d.token = tk;
  return d;
}
function erroDoMotor(o) {
  var e = new Error(o.erro);
  e.codigo = o.codigo || '';
  if (e.codigo === 'LOGIN') {
    // o celular perdeu o acesso (PIN trocado ou sessão vencida)
    limpar();
    setTimeout(function () { telaEntrar('Por segurança, entre de novo com o seu WhatsApp e a sua senha.'); }, 0);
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
  dados = comToken(dados);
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
function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function ler(k, p) {
  try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : p; } catch (e) { return p; }
}
function limpar() {
  try {
    localStorage.removeItem(CHAVE_FAM);
    localStorage.removeItem(CHAVE_COD);
    localStorage.removeItem(CHAVE_TOKEN);
  } catch (e) {}
}

/* mesmas regras do motor: 6 números, sem sequência óbvia */
function problemaDoPin(pin, conf) {
  if (!/^\d{6}$/.test(pin)) return 'A senha precisa ter 6 números.';
  if (/^(\d)\1{5}$/.test(pin) || '0123456789'.indexOf(pin) >= 0 || '9876543210'.indexOf(pin) >= 0) {
    return 'Essa senha é fácil demais (ex.: 123456 ou 111111). Escolha outra.';
  }
  if (conf !== undefined && pin !== conf) return 'As duas senhas não são iguais.';
  return '';
}
function campoPin(id, rotulo, auto) {
  return '<label class="rotulo-grande" for="' + id + '">' + rotulo + '</label>' +
    '<input id="' + id + '" class="campo-pin" type="password" inputmode="numeric" ' +
    'pattern="[0-9]*" maxlength="6" autocomplete="' + (auto || 'off') + '" placeholder="••••••">';
}
function soSeisDigitos(id) {
  var el = document.getElementById(id);
  if (el) el.oninput = function () { el.value = soDigitos(el.value).slice(0, 6); };
}
function entrouNaConta(r, tel) {
  guardar(CHAVE_TOKEN, r.token);
  guardar(CHAVE_FAM, r.familia);
  if (tel) guardar(CHAVE_TEL, tel);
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

function hojeISO() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function nomeDia(d) {
  return ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][d.getDay()];
}
function cultoLocal() {
  var d = new Date(), dia = d.getDay(), h = d.getHours();
  if (dia === 0) return h < 13 ? 'Família Manhã' : 'Família Noite';
  if (dia === 3) return 'Culto Fé';
  return 'Outro';
}
function idadeEm(iso) {
  if (!iso) return null;
  var p = iso.split('-');
  var n = new Date(+p[0], +p[1] - 1, +p[2]);
  var h = new Date();
  var a = h.getFullYear() - n.getFullYear();
  var m = h.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && h.getDate() < n.getDate())) a--;
  return a >= 0 ? a : null;
}
function salaDaIdade(i) {
  if (i === null) return '';
  if (i < 3) return 'Abaixo de 3 anos';
  if (i <= 6) return 'Kids';
  if (i <= 9) return 'Juniores';
  if (i <= 13) return 'Link';
  return 'Acima de 13 anos';
}
/* cultos: usa na hora o que ficou guardado no celular e atualiza por trás */
var CHAVE_CULTOS = 'kids.cultos';
function carregarCultos() {
  cultoSugerido = cultoLocal();
  var g = ler(CHAVE_CULTOS, null);
  if (g && g.cultos && g.cultos.length) cultos = g.cultos;
  return chamar('cultos').then(function (r) {
    if (r.cultos && r.cultos.length) { cultos = r.cultos; guardar(CHAVE_CULTOS, { cultos: r.cultos }); }
    if (r.sugerido) cultoSugerido = r.sugerido;
  }).catch(function () {});
}

/* ==========================================================
   TELA 1 — DOIS CAMINHOS
   ========================================================== */
function telaInicio() {
  var h = '';
  h += '<div class="hero">';
  h += '<h1 class="hero-tit">Bem-vindo ao Lagoinha Kids</h1>';
  h += '<p class="hero-sub">Faça o check-in do seu filho antes do culto. É rápido.</p>';
  h += '</div>';
  h += '<div id="msg"></div>';

  h += '<button class="caminho" id="btnCad">' +
       '<span class="caminho-ico">✓</span>' +
       '<span class="caminho-txt">' +
       '<span class="caminho-tit">Já tenho cadastro</span>' +
       '<span class="caminho-sub">Entrar com meu WhatsApp e fazer o check-in</span>' +
       '</span></button>';

  h += '<button class="caminho" id="btnVis">' +
       '<span class="caminho-ico">+</span>' +
       '<span class="caminho-txt">' +
       '<span class="caminho-tit">Não tenho cadastro</span>' +
       '<span class="caminho-sub">Fazemos o cadastro da sua família agora</span>' +
       '</span></button>';

  h += '<p class="rodape-inicio">Igreja Batista da Lagoinha · Três Corações</p>';

  app.innerHTML = h;
  document.getElementById('btnCad').onclick = function () { telaEntrar(); };
  document.getElementById('btnVis').onclick = function () { iniciarCadastro(true); };
}

/* ==========================================================
   FLUXO — JÁ SOU CADASTRADO
   ========================================================== */
function telaEntrar(mensagem) {
  var h = '';
  h += cabeca('Já tenho cadastro', telaInicio);
  h += '<div id="msg"></div>';

  h += '<div class="painel-form">';
  h += '<label for="tel" class="rotulo-grande">👇 Digite aqui o seu WhatsApp</label>';
  h += '<input id="tel" class="campo-grande" type="tel" inputmode="numeric" placeholder="(35) 99999-9999" autocomplete="tel" value="' +
       esc(bonito(ler(CHAVE_TEL, ''))) + '">';
  h += '<div class="acoes-form"><button class="btn btn-azul btn-grande" id="btnIr">Continuar ›</button></div>';
  h += '</div>';

  app.innerHTML = h;
  if (mensagem) aviso(mensagem, true);
  var campo = document.getElementById('tel');
  campo.focus();
  document.getElementById('btnIr').onclick = function () {
    var t = soDigitos(campo.value);
    if (t.length < 10) return aviso('Informe o WhatsApp com DDD.', true);
    var b = document.getElementById('btnIr');
    b.disabled = true; b.textContent = 'Procurando…';
    chamar('entrar', { telefone: t }).then(function (r) {
      if (!r.encontrou) {
        b.disabled = false; b.textContent = 'Continuar ›';
        aviso('Não encontrei esse número. Se for a primeira vez, volte e use "Não tenho cadastro".', true);
        return;
      }
      guardar(CHAVE_TEL, t);
      if (r.temPin) telaPin(t, r.nome);
      else telaLiberarPin(t, false);
    }).catch(function (e) {
      b.disabled = false; b.textContent = 'Continuar ›';
      aviso(e.message, true);
    });
  };
}

/* WhatsApp encontrado e com PIN: pede o PIN */
function telaPin(tel, nome) {
  var h = '';
  h += cabeca('Digite a sua senha', function () { telaEntrar(); });
  h += '<div id="msg"></div>';
  h += '<div class="painel-form">';
  if (nome) {
    h += '<div class="ola-pai">Olá, ' + esc(nome) + '! 👋</div>';
    h += '<div class="ola-pai-tel">' + esc(bonito(tel)) + '</div>';
  } else {
    h += '<div class="pin-tel">' + esc(bonito(tel)) + '</div>';
  }
  h += campoPin('pin', '👇 Digite a sua senha de 6 números', 'current-password');
  h += '<div class="acoes-form"><button class="btn btn-azul btn-grande" id="btnPin">Entrar ›</button></div>';
  h += '<p class="dica">Este celular fica conectado. Você não precisa digitar a senha todo domingo.</p>';
  h += '</div>';
  h += '<button class="link-mini" id="esqueci">Esqueci a minha senha</button>';

  app.innerHTML = h;
  soSeisDigitos('pin');
  var campo = document.getElementById('pin');
  campo.focus();
  campo.onkeydown = function (e) { if (e.key === 'Enter') document.getElementById('btnPin').click(); };
  document.getElementById('esqueci').onclick = function () { telaLiberarPin(tel, true); };
  document.getElementById('btnPin').onclick = function () {
    var pin = campo.value;
    if (!/^\d{6}$/.test(pin)) return aviso('Digite os 6 números da sua senha.', true);
    var b = document.getElementById('btnPin');
    b.disabled = true; b.textContent = 'Conferindo…';
    chamar('login', { telefone: tel, pin: pin }).then(function (r) {
      entrouNaConta(r, tel);
      // o motor novo já manda os dados da família junto (um pedido a menos)
      if (r.dados && r.dados.familia && r.dados.criancas) pintarFamilia(r.dados, true);
      else telaFamilia(r.familia, '', true);
    }).catch(function (e) {
      b.disabled = false; b.textContent = 'Entrar ›';
      campo.value = '';
      if (e.codigo === 'SEM_PIN') { telaLiberarPin(tel, false); return; }
      aviso(e.message, true);
    });
  };
}

/* Primeiro acesso (cadastro antigo, sem PIN): o próprio pai cria o PIN.
 * Esqueci o PIN: um voluntário do Kids digita a senha da equipe. */
function telaLiberarPin(tel, esqueci) {
  var h = '';
  h += cabeca(esqueci ? 'Criar uma senha nova' : 'Primeiro acesso', function () { telaEntrar(); });
  h += '<div id="msg"></div>';
  h += '<div class="aviso-neutro">' +
       (esqueci
         ? 'Para criar uma senha nova, <b>chame um voluntário do Kids</b>. Ele digita a senha da equipe aqui.'
         : 'Seu cadastro já existe. <b>Crie agora a sua senha</b> de 6 números: é com ela que você vai entrar daqui pra frente.') +
       '</div>';
  h += '<div class="painel-form">';
  h += '<div class="pin-tel">' + esc(bonito(tel)) + '</div>';
  if (esqueci) {
    h += '<label for="senhaEq">Senha da equipe <span class="campo-nota">(o voluntário digita)</span></label>';
    h += '<input id="senhaEq" type="password" autocomplete="off" autocapitalize="characters">';
  }
  h += campoPin('pin1', '👇 Crie a sua senha de 6 números', 'new-password');
  h += campoPin('pin2', 'Repita a senha', 'new-password');
  h += '<p class="dica">Não use datas de aniversário nem sequências como 123456.</p>';
  h += '<div class="acoes-form"><button class="btn btn-azul" id="btnLib">Salvar senha e entrar</button></div>';
  h += '</div>';

  app.innerHTML = h;
  soSeisDigitos('pin1'); soSeisDigitos('pin2');
  document.getElementById(esqueci ? 'senhaEq' : 'pin1').focus();
  document.getElementById('btnLib').onclick = function () {
    var campoSenha = document.getElementById('senhaEq');
    var senha = campoSenha ? campoSenha.value.trim() : '';
    var p1 = document.getElementById('pin1').value;
    var p2 = document.getElementById('pin2').value;
    if (esqueci && !senha) return aviso('O voluntário precisa digitar a senha da equipe.', true);
    var prob = problemaDoPin(p1, p2);
    if (prob) return aviso(prob, true);
    var b = document.getElementById('btnLib');
    b.disabled = true; b.textContent = 'Salvando…';
    var pedido = esqueci
      ? chamar('definirPin', { telefone: tel, pin: p1, senhaEquipe: senha })
      : chamar('primeiroPin', { telefone: tel, pin: p1 });
    pedido.then(function (r) {
      entrouNaConta(r, tel);
      telaFamilia(r.familia, '', true);
    }).catch(function (e) {
      b.disabled = false; b.textContent = 'Salvar senha e entrar';
      if (e.codigo === 'JA_TEM_PIN') { telaPin(tel); setTimeout(function () { aviso(e.message, true); }, 30); return; }
      aviso(e.message, true);
    });
  };
}

/* Dentro da conta: o próprio responsável troca o PIN */
function telaTrocarPin(idFamilia) {
  var h = '';
  h += cabeca('Trocar a minha senha', function () { telaFamilia(idFamilia, '', false); });
  h += '<div id="msg"></div>';
  h += '<div class="painel-form">';
  h += campoPin('pinA', 'Senha atual', 'current-password');
  h += campoPin('pinN1', 'Senha nova (6 números)', 'new-password');
  h += campoPin('pinN2', 'Repita a senha nova', 'new-password');
  h += '<div class="acoes-form"><button class="btn btn-azul" id="btnTroca">Trocar senha</button></div>';
  h += '<p class="dica">Os outros celulares conectados à sua família vão pedir a senha nova.</p>';
  h += '</div>';
  app.innerHTML = h;
  soSeisDigitos('pinA'); soSeisDigitos('pinN1'); soSeisDigitos('pinN2');
  document.getElementById('btnTroca').onclick = function () {
    var atual = document.getElementById('pinA').value;
    var n1 = document.getElementById('pinN1').value;
    var n2 = document.getElementById('pinN2').value;
    if (!/^\d{6}$/.test(atual)) return aviso('Digite a senha atual.', true);
    var prob = problemaDoPin(n1, n2);
    if (prob) return aviso(prob, true);
    var b = document.getElementById('btnTroca');
    b.disabled = true; b.textContent = 'Trocando…';
    chamar('trocarPin', { pinAtual: atual, pinNovo: n1 }).then(function (r) {
      guardar(CHAVE_TOKEN, r.token);
      app.innerHTML = cabeca('Trocar a minha senha', function () { telaFamilia(idFamilia, '', false); }) +
        '<div class="aviso bom">Senha trocada! Os outros celulares da família vão pedir a senha nova.</div>' +
        '<button class="btn btn-azul btn-largo btn-grande" id="voltaFam">Ver minhas crianças ›</button>';
      document.getElementById('voltaFam').onclick = function () { telaFamilia(idFamilia, '', false); };
    }).catch(function (e) {
      b.disabled = false; b.textContent = 'Trocar senha';
      aviso(e.message, true);
    });
  };
}

/* ==========================================================
   ÁREA DA FAMÍLIA
   ========================================================== */
function telaFamilia(idFamilia, codigo, primeiraVez) {
  app.innerHTML = '<div class="carregando">Carregando…</div>';

  chamar('familia', { id: idFamilia, codigo: codigo || '' }).then(function (r) {
    pintarFamilia(r, primeiraVez);
  }).catch(function (e) {
    app.innerHTML = '<div class="erro-box">' + esc(e.message) + '</div>' +
      '<a class="voltar" href="#" id="inicio">← Início</a>';
    var i = document.getElementById('inicio');
    if (i) i.onclick = function (ev) { ev.preventDefault(); telaInicio(); };
  });
}

/* O rosto é o centro do bloco de retirada. */
/* Mesma regra do motor: o que falta para liberar o check-in. */
function textoPendencia(falta, nome) {
  var n = nome || 'esta criança';
  if (falta.indexOf('foto') >= 0) {
    return 'Falta a foto do rosto de ' + n + '. Sem ela não dá para fazer o check-in.';
  }
  if (falta.indexOf('nascimento') >= 0) return 'Falta a data de nascimento de ' + n + '.';
  return 'O cadastro está incompleto.';
}

function cartaoRosto(c) {
  var h = '<div class="rosto-grande trocavel-rosto" data-foto="' + esc(c.id) + '">';
  if (c.foto) {
    h += '<img src="data:image/jpeg;base64,' + esc(c.foto) + '" alt="">';
  } else {
    h += '<div class="rosto-grande-vazio">sem foto</div>';
  }
  h += '</div>';
  return h;
}

/* O voluntário pediu a presença do responsável.
 * O pai vê o motivo e toca em "Estou indo" — isso volta para a planilha.
 */
function painelChamado(c) {
  var ch = c.chamado;
  var jaAvisou = String(ch.paiAvisou || '').toLowerCase() === 'sim';
  var h = '<div class="chamado-painel' + (jaAvisou ? ' avisado' : '') + '">';
  h += '<div class="chamado-ico">!</div>';
  h += '<div class="chamado-corpo">';
  h += '<div class="chamado-titulo">A equipe está chamando você</div>';
  h += '<div class="chamado-motivo">' + esc(ch.motivo || 'Motivo não informado') + '</div>';
  h += '<div class="chamado-hora">Chamado às ' + esc(ch.chamadoEm || '') +
       (ch.chamadoPor ? ' por ' + esc(ch.chamadoPor) : '') + '</div>';

  if (jaAvisou) {
    h += '<div class="chamado-confirmado">✓ Você avisou que está indo às ' +
         esc(ch.avisoEm || '') + '</div>';
    h += '<div class="chamado-dica">Desça até a sala ' + esc(c.sala || '') +
         '. A equipe está esperando por você.</div>';
  } else {
    h += '<button class="btn-estou-indo" data-indo="' + esc(c.id) + '">' +
         'Estou indo</button>';
    h += '<div class="chamado-dica">Toque para avisar a equipe de que você já está a caminho.</div>';
  }
  h += '</div></div>';
  return h;
}

function pintarFamilia(r, primeiraVez) {
  var f = r.familia;
  idFamiliaAtual = f.id || idFamiliaAtual;
  var sel = {};
  r.criancas.forEach(function (c) { sel[c.id] = !c.presente && !c.saida; });

  function conteudo() {
    var h = '';

    h += '<div class="ola-bloco">';
    h += '<div class="ola-rotulo">' + (primeiraVez ? 'Bem-vindo' : 'Minha família') + '</div>';
    h += '<h1 class="ola">' + esc(String(f.responsavel || '').split(' ')[0]) + '</h1>';
    h += '<div class="ola-sub">' + esc(bonito(f.telefone)) +
         (f.visitante ? ' · primeira visita' : '') +
         (f.visitas > 1 ? ' · ' + f.visitas + ' visitas' : '') + '</div>';
    h += '</div>';

    h += '<div id="msg"></div>';

    /* ---- crianças ---- */
    r.criancas.forEach(function (c) {
      var classe = c.saida ? 'fora' : (c.presente ? 'dentro' : 'novo');
      h += '<div class="cartao ' + classe + '">';

      // Quando a criança está na sala (ou já saiu), o bloco de retirada
      // mostra rosto, nome e sala — não repetir aqui em cima.
      if (!c.presente && !c.saida) {
        h += '<div class="cartao-topo">';
        h += '<div class="rosto-box trocavel" data-foto="' + esc(c.id) + '">';
        if (c.foto) {
          h += '<img class="rosto" src="data:image/jpeg;base64,' + esc(c.foto) + '" alt="">';
        } else {
          h += '<div class="rosto vazio-rosto"></div>';
          h += '<div class="rosto-vazio-txt">foto</div>';
        }
        h += '</div>';
        h += '<div class="cartao-dados">';
        h += '<div class="cartao-nome">' + esc(nomeNaLista(c.nome, r.criancas)) + '</div>';
        h += '<div class="sala-info">' + esc(c.sala) +
             (c.idade !== null && c.idade !== undefined ? ' · ' + c.idade + ' anos' : '') + '</div>';
        h += '<div class="foto-dica">' + (c.foto ? 'Toque na foto para trocar' : 'Toque no espaço para pôr a foto') + '</div>';
        h += '</div>';
        h += '</div>';
      }

      if (c.necessidadeTexto) {
        h += '<div class="alerta-saude">⚠ ' + esc(c.necessidadeTexto) + '</div>';
      }

      if (c.saida) {
        h += '<div class="bloco-saida">';
        h += cartaoRosto(c);
        h += '<div class="saida-nome">' + esc(nomeCurto(c.nome)) + '</div>';
        h += '<div class="saida-resp">Responsável: <b>' + esc(f.responsavel || '') + '</b></div>';
        h += '<div class="saida-cod">' + esc(c.codigo) + '</div>';
        h += '<div class="estado">Retirado às <b>' + esc(c.saida) + '</b></div>';
        h += '</div>';
      } else if (c.presente) {
        // ---- bloco de retirada: foto, criança, responsável e código ----
        h += '<div class="bloco-saida">';
        h += cartaoRosto(c);

        h += '<div class="saida-nome">' + esc(nomeCurto(c.nome)) + '</div>';
        h += '<div class="saida-sala">' + esc(c.sala) +
             (c.idade !== null && c.idade !== undefined ? ' · ' + c.idade + ' anos' : '') + '</div>';

        h += '<div class="saida-resp">Responsável: <b>' + esc(f.responsavel || '') + '</b></div>';

        h += '<div class="saida-cod-rot">Código da criança</div>';
        h += '<div class="saida-cod">' + esc(c.codigo) + '</div>';

        h += '<div class="estado">Na sala desde <b>' + esc(c.entrada) + '</b></div>';

        h += '<button class="btn-saida-pai" data-sair="' + esc(c.id) + '">' +
             'Fazer check-out</button>';
        h += '<div class="saida-leg">Mostre o código ao voluntário na saída</div>';
        h += '</div>';

        // ---- chamado do voluntário ----
        if (c.chamado) h += painelChamado(c);
      } else if (c.falta && c.falta.length) {
        h += '<div class="pendente">';
        h += '<div class="pendente-ico">!</div>';
        h += '<div class="pendente-txt">' + esc(textoPendencia(c.falta, nomeCurto(c.nome))) + '</div>';
        h += '</div>';
        if (c.falta.indexOf('foto') >= 0) {
          h += '<button class="btn-resolver" data-resolver="' + esc(c.id) + '">' +
               'Enviar foto do rosto agora</button>';
        }
        h += '<div class="pendente-leg">Assim que enviar, o check-in libera.</div>';
      } else {
        h += '<label class="check-linha">' +
             '<input type="checkbox" data-sel="' + esc(c.id) + '"' +
             (sel[c.id] ? ' checked' : '') + '>' +
             '<span>Vai ao culto hoje</span></label>';
      }

      h += '</div>';
    });

    /* ---- check-in ---- */
    var temNovo = r.criancas.some(function (c) { return !c.presente && !c.saida; });
    if (temNovo) {
      h += '<div class="bloco-checkin">';
      h += '<div class="checkin-tit">Check-in de hoje · ' + esc(nomeDia(new Date())) + '</div>';
      h += blocoCulto();
      h += '<div class="painel-form">';
      h += '<label for="telDia">📱 WhatsApp para falarmos com você durante o culto</label>';
      h += '<input id="telDia" type="tel" inputmode="numeric" placeholder="(35) 99999-9999" value="' +
           esc(bonito(f.telefone)) + '">';
      h += '<p class="dica">Se acontecer algo com a criança, é neste número que vamos chamar você.</p>';
      h += '</div>';
      h += '<button class="btn-checkin" id="btnCheckin">✓ Confirmar check-in</button>';
      h += '</div>';
    }

    /* ---- atualizar dados (fica embaixo: o principal é o check-in) ---- */
    h += '<div class="bloco-ajustes">';
    h += '<div class="ajustes-tit">⚙️ Atualizar dados</div>';
    r.criancas.forEach(function (c) {
      h += '<button class="ajuste-linha" data-editar="' + esc(c.id) + '">Dados de ' +
           esc(nomeNaLista(c.nome, r.criancas)) + '<span>›</span></button>';
    });
    h += '<button class="ajuste-linha" id="btnFamilia">Pessoas autorizadas a buscar<span>›</span></button>';
    h += '<button class="ajuste-linha" id="btnSenha">Trocar a minha senha<span>›</span></button>';
    h += '</div>';

    h += '<a class="voltar" href="#" id="sair">← Sair</a>';
    return h;
  }

  function pintar() {
    app.innerHTML = conteudo();
    ligarCulto();
    ligar();
  }

  function ligar() {
    document.querySelectorAll('[data-sel]').forEach(function (ck) {
      ck.onchange = function () { sel[ck.getAttribute('data-sel')] = ck.checked; };
    });
    document.querySelectorAll('[data-foto]').forEach(function (b) {
      b.onclick = function () {
        escolherFoto(b.getAttribute('data-foto'), function () {
          telaFamilia(f.id, '', false);
        });
      };
    });
    document.querySelectorAll('[data-editar]').forEach(function (b) {
      b.onclick = function () { telaCrianca(b.getAttribute('data-editar')); };
    });
    document.querySelectorAll('[data-resolver]').forEach(function (b) {
      b.onclick = function () {
        escolherFoto(b.getAttribute('data-resolver'), function () {
          telaFamilia(f.id, '', false);
        });
      };
    });

    document.querySelectorAll('[data-indo]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-indo');
        b.disabled = true;
        b.textContent = 'Avisando…';
        chamar('estouIndo', { id: id, resposta: 'Estou indo' })
          .then(function (r) {
            telaFamilia(f.id, '', false);
          })
          .catch(function (e) {
            aviso(e.message, true);
            b.disabled = false;
            b.textContent = 'Estou indo';
          });
      };
    });

    document.querySelectorAll('[data-sair]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm('Confirmar a retirada?')) return;
        b.disabled = true;
        b.textContent = 'Registrando…';
        chamar('checkout', { id: b.getAttribute('data-sair'), quem: f.responsavel, parentesco: f.parentesco })
          .then(function (o) {
            aviso('Saída registrada às ' + o.hora + '. Bom culto!', false);
            telaFamilia(f.id, '', false);
          })
          .catch(function (e) { aviso(e.message, true); b.disabled = false; b.textContent = 'Retirar agora'; });
      };
    });

    var ck = document.getElementById('btnCheckin');
    if (ck) ck.onclick = function () {
      var tel = soDigitos(document.getElementById('telDia').value);
      if (tel.length < 10) return aviso('Informe o WhatsApp para o check-in.', true);

      var ids = Object.keys(sel).filter(function (k) { return sel[k]; });
      if (!ids.length) return aviso('Escolha pelo menos uma criança.', true);

      ck.disabled = true;
      ck.textContent = 'Registrando…';
      chamar('checkinVarias', {
        ids: ids.join(','), telefone: tel,
        culto: cultoEscolhido || cultoSugerido
      }).then(function (res) {
        guardar(CHAVE_TEL, tel);
        var jaEram = (res.criancas || []).some(function (c) { return c.jaEstava; });
        telaCodigos(res.criancas, res.erros, jaEram);
      }).catch(function (e) {
        aviso(e.message, true);
        ck.disabled = false;
        ck.textContent = '✓ Confirmar check-in';
      });
    };

    document.getElementById('btnFamilia').onclick = function () { telaFamiliaEditar(f.id); };
    document.getElementById('btnSenha').onclick = function () { telaTrocarPin(f.id); };
    document.getElementById('sair').onclick = function (e) {
      e.preventDefault();
      limpar();
      telaInicio();
    };
  }

  pintar();
}

/* ==========================================================
   TELA DE CÓDIGOS (check-in concluído)
   ========================================================== */
function telaCodigos(criancas, erros, jaEram) {
  var h = '';
  h += '<div class="sucesso-topo">';
  h += '<div class="sucesso-ico">✓</div>';
  h += '<h1 class="sucesso-tit">Check-in feito!</h1>';
  h += '<p class="sucesso-sub">Confira o código de cada criança. É ele que o voluntário ' +
       'confere na entrada e na saída.</p>';
  h += '</div>';

  if (erros && erros.length) {
    h += '<div class="aviso ruim">' + esc(erros[0]) + '</div>';
  }

  if (jaEram) {
    h += '<div class="aviso-neutro">Quem já estava com check-in feito hoje não foi ' +
         'registrado de novo — o código continua o mesmo.</div>';
  }

  criancas.forEach(function (c) {
    h += '<div class="tela-codigo">';
    h += '<div class="cod-nome">' + esc(nomeNaLista(c.nome, criancas)) + '</div>';
    h += '<div class="cod-sala">' + esc(c.sala) + '</div>';
    h += '<div class="cod-rot">CÓDIGO</div>';
    h += '<div class="cod-grande">' + esc(c.codigo) + '</div>';
    h += '</div>';
  });

  /* o que fazer agora, em destaque: muitos pais ficam parados nesta tela */
  h += '<div class="instrucoes">';
  h += '<div class="instrucoes-tit">📍 E agora?</div>';
  h += '<ol>';
  h += '<li>Depois do <b>Momento da Oferta</b>, leve a criança até a sala do Kids, no <b>2º subsolo</b>.</li>';
  h += '<li>Na porta, <b>mostre o código</b> ao voluntário. Ele confere e recebe a criança.</li>';
  h += '<li>Na saída, mostre o <b>mesmo código</b> para buscar.</li>';
  h += '</ol>';
  h += '</div>';

  h += '<button class="btn btn-azul btn-largo btn-grande" id="ok">Ver minhas crianças ›</button>';
  h += '<p class="voltar-leg">Lá você acompanha a criança durante o culto e faz o check-out na saída.</p>';

  app.innerHTML = h;
  document.getElementById('ok').onclick = function (e) {
    e.preventDefault();
    telaFamilia(ler(CHAVE_FAM, ''), '', false);
  };
}

/* ==========================================================
   EDITAR DADOS DA FAMÍLIA + AUTORIZADOS
   ========================================================== */
function telaFamiliaEditar(idFamilia, msgOk) {
  app.innerHTML = '<div class="carregando">Carregando…</div>';
  chamar('familia', { id: idFamilia }).then(function (r) {
    var f = r.familia;
    var h = '';
    h += cabeca('Pessoas autorizadas a buscar', function () { telaFamilia(idFamilia, '', false); });
    h += '<div id="msg"></div>';
    h += '<p class="dica dica-topo">Você já pode buscar. Aqui ficam as outras pessoas que podem buscar cada criança na saída.</p>';

    /* autorizados por criança */
    r.criancas.forEach(function (c) {
      h += '<div class="painel-form">';
      h += '<div class="aut-pergunta">Além de você, quem pode buscar <b>' + esc(nomeCurto(c.nome)) + '</b> na sala do Kids?</div>';
      h += '<div class="auts" id="auts-' + esc(c.id) + '">';
      (c.autorizados || []).forEach(function (a) {
        h += linhaAutorizado(c.id, a.nome, a.telefone, a.parentesco);
      });
      h += '</div>';
      h += '<div class="novo-aut" data-nova="' + esc(c.id) + '">';
      h += '<div class="aut-dica">👇 Dados da pessoa que pode buscar</div>';
      h += '<label class="aut-rot">Nome completo da pessoa</label>';
      h += '<input class="aut-nome" placeholder="Ex.: Teresa Souza Lima">';
      h += '<label class="aut-rot">WhatsApp da pessoa</label>';
      h += '<input class="aut-tel" type="tel" inputmode="numeric" placeholder="(35) 99999-9999">';
      h += '<label class="aut-rot">O que ela é da criança?</label>';
      h += '<input class="aut-par" placeholder="Ex.: avó, tio, madrinha">';
      h += '<button class="btn-mini-aut" data-addaut="' + esc(c.id) + '">+ Adicionar esta pessoa</button>';
      h += '</div>';
      h += '</div>';
    });

    app.innerHTML = h;
    if (msgOk) aviso(msgOk, false);


    document.querySelectorAll('[data-addaut]').forEach(function (b) {
      b.onclick = function () {
        var idC = b.getAttribute('data-addaut');
        var box = document.querySelector('[data-nova="' + idC + '"]');
        var nome = box.querySelector('.aut-nome').value.trim();
        if (!nome) return aviso('Informe o nome de quem pode buscar.', true);
        chamar('salvarAutorizado', {
          familia: idFamilia, crianca: idC, nome: nome,
          telefone: soDigitos(box.querySelector('.aut-tel').value),
          parentesco: box.querySelector('.aut-par').value.trim()
        }).then(function () {
          aviso('Adicionado.', false);
          telaFamiliaEditar(idFamilia);
        }).catch(function (e) { aviso(e.message, true); });
      };
    });

    document.querySelectorAll('[data-delaut]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm('Remover esta pessoa?')) return;
        chamar('excluirAutorizado', {
          familia: idFamilia, nome: b.getAttribute('data-delaut')
        }).then(function () {
          telaFamiliaEditar(idFamilia);
        }).catch(function (e) { aviso(e.message, true); });
      };
    });

  }).catch(function (e) {
    app.innerHTML = '<div class="erro-box">' + esc(e.message) + '</div>';
  });
}

function linhaAutorizado(idCrianca, nome, tel, par) {
  return '<div class="aut-linha">' +
    '<div class="aut-info">' +
    '<div class="aut-nome-txt">' + esc(nome) + '</div>' +
    '<div class="aut-sub">' + esc(bonito(tel)) + (par ? ' · ' + esc(par) : '') + '</div>' +
    '</div>' +
    '<button class="aut-x" data-delaut="' + esc(nome) + '">×</button>' +
    '</div>';
}

/* ==========================================================
   EDITAR UMA CRIANÇA
   ========================================================== */
function telaCrianca(idCrianca) {
  app.innerHTML = '<div class="carregando">Carregando…</div>';
  var idFamilia = ler(CHAVE_FAM, '');

  chamar('familia', { id: idFamilia }).then(function (r) {
    var c = r.criancas.filter(function (x) { return x.id === idCrianca; })[0];
    if (!c) throw new Error('Criança não encontrada.');

    var h = cabeca('Editar ' + nomeCurto(c.nome), function () {
      telaFamilia(idFamilia, '', false);
    });
    h += '<div id="msg"></div>';
    h += '<div class="painel-form">';

    h += '<div class="cod-bloco">Código permanente: <b>' + esc(c.codigo) + '</b></div>';
    h += '<div class="crianca-nome-edit">' + esc(nomeCurto(c.nome)) + '</div>';
    h += '<div class="sala-info">' + esc(c.sala) + ' · ' + esc(c.nascimento) + '</div>';

    h += blocoSimNao('aler', 'Possui alguma alergia?', c.alergia,
      'Qual alergia?', c.qualAlergia);
    h += blocoSimNao('rest', 'Possui restrição alimentar?', c.restricao,
      'Qual restrição?', c.qualRestricao);
    h += blocoNecessidade('ed', { necessidade: c.necessidade,
        categoria: c.categoria, qualNecessidade: c.qualNecessidade });

    h += '<label for="orient">Orientação para os professores <span class="opc">opcional</span></label>';
    h += '<textarea id="orient" rows="2" placeholder="Ex.: gosta de ficar perto da professora">' +
         esc(c.orientacao) + '</textarea>';

    h += '<div class="bloco-imagem">';
    h += '<div class="img-tit">Autorização para uso de imagem</div>';
    h += '<div class="img-opcoes">' +
         '<label class="opt"><input type="radio" name="img" value="Sim"' +
         (c.imagem === 'Sim' ? ' checked' : '') + '> Sim, autorizo</label>' +
         '<label class="opt"><input type="radio" name="img" value="Não"' +
         (c.imagem === 'Não' ? ' checked' : '') + '> Não autorizo</label></div>';
    h += '<p class="img-txt">A falta de autorização não impede a participação da criança.</p>';
    h += '</div>';

    h += '<div class="acoes-form"><button class="btn btn-azul" id="salvarC">Salvar</button></div>';
    h += '</div>';

    app.innerHTML = h;
    ligarSimNao();

    document.getElementById('salvarC').onclick = function () {
      var img = document.querySelector('input[name="img"]:checked');
      chamar('atualizarCrianca', {
        id: c.id,
        alergia: valorSimNao('aler'),
        qualAlergia: valorDetalhe('aler'),
        restricao: valorSimNao('rest'),
        qualRestricao: valorDetalhe('rest'),
        necessidade: valorSimNao('need'),
        categoria: (function () {
          var b = document.querySelector('[data-sn="need"] .f-cat');
          return b ? b.value : '';
        })(),
        qualNecessidade: (function () {
          var b = document.querySelector('[data-sn="need"] .f-qualnec');
          return b ? b.value.trim() : '';
        })(),
        orientacao: document.getElementById('orient').value.trim(),
        imagem: img ? img.value : ''
      }).then(function () {
        aviso('Dados da criança salvos.', false);
        telaFamilia(idFamilia, '', false);
      }).catch(function (e) { aviso(e.message, true); });
    };
  }).catch(function (e) {
    app.innerHTML = '<div class="erro-box">' + esc(e.message) + '</div>' +
      '<a class="voltar" href="#" id="v">← Voltar</a>';
    var v = document.getElementById('v');
    if (v) v.onclick = function (ev) { ev.preventDefault(); telaFamilia(idFamilia, '', false); };
  });
}

/* bloco Sim/Não com detalhe condicional */
function blocoSimNao(prefixo, pergunta, valor, rotuloDetalhe, detalhe) {
  var sim = String(valor || '').toLowerCase() === 'sim';
  var nao = String(valor || '').toLowerCase() === 'nao' || String(valor || '') === 'Não';
  var h = '';
  h += '<div class="sn" data-sn="' + prefixo + '">';
  h += '<div class="sn-pergunta">' + esc(pergunta) + '</div>';
  h += '<div class="sn-opcoes">';
  h += '<label class="opt"><input type="radio" name="' + prefixo + '" value="Não"' +
       (nao ? ' checked' : '') + '> Não</label>';
  h += '<label class="opt"><input type="radio" name="' + prefixo + '" value="Sim"' +
       (sim ? ' checked' : '') + '> Sim</label>';
  h += '</div>';
  h += '<div class="sn-detalhe" style="display:' + (sim ? 'block' : 'none') + '">' +
       '<input class="sn-input" placeholder="' + esc(rotuloDetalhe) + '" value="' +
       esc(detalhe || '') + '">' +
       '</div>';
  h += '</div>';
  return h;
}
/* Necessidade específica: Sim/Não -> tipo (lista) -> detalhe.
 * Lista também alimenta a orientação que o voluntário vê no cartão.
 */
var TIPOS_NECESSIDADE = [
  'Asma / bronquite',
  'Alergia alimentar',
  'Restrição alimentar (dieta)',
  'Cardiopatia',
  'Autismo (TEA)',
  'TDAH',
  'Deficiência física',
  'Deficiência auditiva',
  'Deficiência visual',
  'Convulsão / epilepsia',
  'Diabetes',
  'Medicação de uso contínuo',
  'Baixa imunidade',
  'Outra'
];

function blocoNecessidade(i, c) {
  var sim = String(c.necessidade || '').toLowerCase() === 'sim';
  var h = '';
  h += '<div class="sn" data-sn="ne' + i + '">';
  h += '<div class="sn-pergunta">Alguma necessidade específica que a equipe precise saber?</div>';
  h += '<div class="sn-opcoes">';
  h += '<label class="opt"><input type="radio" name="ne' + i + '" value="Não"' +
       (sim ? '' : ' checked') + '> Não</label>';
  h += '<label class="opt"><input type="radio" name="ne' + i + '" value="Sim"' +
       (sim ? ' checked' : '') + '> Sim</label>';
  h += '</div>';
  h += '<div class="sn-detalhe" style="display:' + (sim ? 'block' : 'none') + '">';
  h += '<label class="sn-rot">Qual?</label>';
  h += '<select class="sn-input f-cat">';
  h += '<option value="">Escolha o tipo</option>';
  TIPOS_NECESSIDADE.forEach(function (t) {
    h += '<option value="' + esc(t) + '"' +
         (c.categoria === t ? ' selected' : '') + '>' + esc(t) + '</option>';
  });
  h += '</select>';
  h += '<label class="sn-rot">Detalhe para o professor <span class="opc">opcional</span></label>';
  h += '<input class="sn-input f-qualnec" placeholder="Ex.: usa bombinha, evitar esforço" value="' +
       esc(c.qualNecessidade || '') + '">';
  h += '</div>';
  h += '</div>';
  return h;
}

function ligarSimNao() {
  document.querySelectorAll('[data-sn]').forEach(function (box) {
    var prefixo = box.getAttribute('data-sn');
    var det = box.querySelector('.sn-detalhe');
    box.querySelectorAll('input[type=radio]').forEach(function (r) {
      r.onchange = function () {
        det.style.display = (r.value === 'Sim' && r.checked) ? 'block' : 'none';
      };
    });
  });
}
function valorSimNao(prefixo) {
  var r = document.querySelector('input[name="' + prefixo + '"]:checked');
  return r ? r.value : 'Não';
}
function valorDetalhe(prefixo) {
  var box = document.querySelector('[data-sn="' + prefixo + '"]');
  if (!box) return '';
  var i = box.querySelector('.sn-input');
  return i ? i.value.trim() : '';
}

/* ==========================================================
   CADASTRO EM ETAPAS (visitante / família nova)
   ========================================================== */
function iniciarCadastro(visitante) {
  cad = {
    visitante: !!visitante,
    etapa: 1,
    responsavel: '', telefone: '', email: '', parentesco: '',
    ciencia: '', lgpd: 'Sim',
    criancas: []
  };
  novaCrianca();
  telaCadastro();
}

function novaCrianca() {
  cad.criancas.push({
    nome: '', nascimento: '',
    alergia: 'Não', qualAlergia: '',
    restricao: 'Não', qualRestricao: '',
    necessidade: 'Não', qualNecessidade: '', categoria: '',
    orientacao: '',
    imagem: '',
    foto: '',
    autorizados: []
  });
}

function progresso(etapa, total) {
  var h = '<div class="progresso">';
  for (var i = 1; i <= total; i++) {
    h += '<span class="ponto' + (i <= etapa ? ' on' : '') + '"></span>';
  }
  h += '</div>';
  return h;
}

function telaCadastro() {
  var h = '';

  h += cabeca(cad.visitante ? 'Cadastro da família' : 'Meus dados', function () {
    if (cad.etapa === 1) { telaInicio(); return; }
    cad.etapa--;
    telaCadastro();
  });

  h += progresso(cad.etapa, 4);
  h += '<div id="msg"></div>';

  if (cad.etapa === 1) {
    h += '<div class="etapa-tit">Quem é o responsável?</div>';
    h += '<div class="etapa-sub">É o adulto que responde pela criança. Assim conseguimos falar com você se ela precisar.</div>';
    h += '<div class="painel-form">';
    h += '<label for="resp" class="rotulo-grande">👇 O SEU nome completo</label>';
    h += '<div class="campo-explica">Pai, mãe ou responsável. O nome da criança vem no próximo passo.</div>';
    h += '<input id="resp" value="' + esc(cad.responsavel) + '" autocomplete="name">';
    h += '<label for="tel">Telefone / WhatsApp <span class="campo-nota">(responsável)</span></label>';
    h += '<input id="tel" type="tel" inputmode="numeric" value="' + esc(cad.telefone) +
         '" placeholder="(00) 00000-0000">';
    h += '<label for="par">Parentesco com a criança</label>';
    h += '<input id="par" value="' + esc(cad.parentesco) + '" placeholder="Mãe, pai, avó, tutor...">';
    h += '</div>';
    if (!ler(CHAVE_TOKEN, '')) {
      h += '<div class="painel-form">';
      h += '<div class="filho-titulo">Crie a sua senha</div>';
      h += '<p class="dica">Com o seu WhatsApp e esta senha você entra na área da família. ' +
           'Ninguém mais vê os dados das suas crianças.</p>';
      h += campoPin('pin1', '👇 Senha de 6 números', 'new-password');
      h += campoPin('pin2', 'Repita a senha', 'new-password');
      h += '</div>';
      setTimeout(function () {
        soSeisDigitos('pin1'); soSeisDigitos('pin2');
        if (cad.pin) {
          document.getElementById('pin1').value = cad.pin;
          document.getElementById('pin2').value = cad.pin;
        }
      }, 0);
    }
    h += '<div class="acoes-form"><button class="btn btn-azul" id="prox">Continuar</button></div>';
  }

  else if (cad.etapa === 2) {
    h += '<div class="etapa-tit">Quem são as crianças?</div>';
    h += '<div class="etapa-sub">Este é o cadastro da família — cadastre <b>todas as crianças</b>' +
         ' que frequentam o Lagoinha Kids. Cada uma recebe seu próprio código.</div>';

    cad.criancas.forEach(function (c, i) {
      h += '<div class="painel-form bloco-filho" data-filho="' + i + '">';
      h += '<div class="filho-titulo">Criança ' + (i + 1) + '</div>';
      h += blocoFoto(c.foto, 'f-foto', i, true);
      h += '<label>Nome completo <span class="campo-nota">(da criança)</span></label>' +
           '<input class="f-nome" value="' + esc(c.nome) + '">';
      h += '<label>Data de nascimento <span class="campo-nota">(da criança)</span></label>' +
           '<input class="f-nasc" type="date" max="' + hojeISO() + '" value="' + esc(c.nascimento) + '">';
      h += '<div class="idade-calc"></div>';
      h += blocoSimNao('al' + i, 'Possui alguma alergia?', c.alergia, 'Qual alergia?', c.qualAlergia);
      h += blocoSimNao('re' + i, 'Possui restrição alimentar?', c.restricao, 'Qual restrição?', c.qualRestricao);
      h += blocoNecessidade(i, c);
      h += '<label>Orientação para os professores <span class="opc">opcional</span></label>';
      h += '<textarea class="f-orient" rows="2" placeholder="Ex.: tem medo do escuro">' + esc(c.orientacao) + '</textarea>';
      if (cad.criancas.length > 1) {
        h += '<button class="link-mini perigo" data-remover="' + i + '">Remover esta criança</button>';
      }
      h += '</div>';
    });

    h += '<button class="btn btn-claro btn-largo" id="add">+ Adicionar outra criança</button>';
    h += '<div class="acoes-form"><button class="btn btn-azul" id="prox">Continuar</button></div>';

    setTimeout(function () {
      cad.criancas.forEach(function (c, i) {
        ligarFoto(i, function (dataUrl) {
          salvarEtapa2(true);      // guarda o que já foi digitado
          c.foto = dataUrl;
          telaCadastro();
        });
      });
    }, 0);
  }

  else if (cad.etapa === 3) {
    h += '<div class="etapa-tit">Quem mais pode buscar?</div>';
    h += '<div class="etapa-sub">Se outra pessoa às vezes busca a criança (avó, tio, padrinho…), coloque aqui. ' +
         'Na saída, o voluntário confere se ela está autorizada.</div>';

    h += '<div class="aviso-ok-resp">✅ Você, <b>' + esc(cad.responsavel.split(' ')[0] || 'responsável') +
         '</b>, já pode buscar. Não precisa se colocar aqui.</div>';

    cad.criancas.forEach(function (c, i) {
      h += '<div class="painel-form bloco-filho" data-aut="' + i + '">';
      h += '<div class="aut-pergunta">Além de você, quem pode buscar <b>' +
           esc(nomeCurto(c.nome) || ('a criança ' + (i + 1))) + '</b> na sala do Kids?</div>';
      h += '<div class="auts">';
      c.autorizados.forEach(function (a, j) {
        h += '<div class="aut-linha"><div class="aut-info">' +
             '<div class="aut-nome-txt">' + esc(a.nome) + '</div>' +
             '<div class="aut-sub">' + esc(bonito(a.telefone)) +
             (a.parentesco ? ' · ' + esc(a.parentesco) : '') + '</div></div>' +
             '<button class="aut-x" data-del="' + i + ':' + j + '">×</button></div>';
      });
      h += '</div>';
      h += '<div class="novo-aut">';
      h += '<div class="aut-dica">👇 Dados da pessoa que pode buscar</div>';
      h += '<label class="aut-rot">Nome completo da pessoa</label>';
      h += '<input class="a-nome" placeholder="Ex.: Teresa Souza Lima">';
      h += '<label class="aut-rot">WhatsApp da pessoa</label>';
      h += '<input class="a-tel" type="tel" inputmode="numeric" placeholder="(35) 99999-9999">';
      h += '<label class="aut-rot">O que ela é da criança?</label>';
      h += '<input class="a-par" placeholder="Ex.: avó, tio, madrinha">';
      h += '<button class="btn-mini-aut" data-add="' + i + '">+ Adicionar esta pessoa</button>';
      h += '</div>';
      h += '<p class="dica">Não é obrigatório. Se só você busca, é só tocar em Continuar.</p>';
      h += '</div>';
    });

    h += '<div class="acoes-form"><button class="btn btn-azul" id="prox">Continuar</button></div>';
  }

  else {
    h += '<div class="etapa-tit">Termos e autorizações</div>';
    h += '<div class="etapa-sub">Leia com atenção. A resposta fica registrada no cadastro.</div>';

    /* lanche: primeira informação da página */
    h += '<div class="aviso-lanche">';
    h += '<div class="lanche-tit">Sobre o lanche</div>';
    h += '<p class="lanche-txt">Nas aulas da classe é servido um lanche. Normalmente é uma ' +
         'rosquinha ou um biscoito, acompanhado de suco ou refrigerante.</p>';
    h += '<p class="lanche-txt">Se a criança tem <b>restrição alimentar</b> ou alergia, ' +
         'informe no cadastro dela — a equipe da sala recebe esse aviso.</p>';
    h += '</div>';

    /* imagem por criança */
    cad.criancas.forEach(function (c, i) {
      h += '<div class="painel-form" data-img="' + i + '">';
      h += '<div class="filho-titulo">' + esc(nomeCurto(c.nome) || ('Criança ' + (i + 1))) +
           ' <span class="obrig">obrigatório</span></div>';
      h += '<div class="sn-pergunta">Você autoriza o uso da imagem da criança nas condições abaixo?</div>';
      h += '<p class="img-txt">Durante as atividades do Lagoinha Kids, promovidas pela Igreja Batista da Lagoinha em Três Corações, poderão ser realizados registros em foto e vídeo com o objetivo de documentar e divulgar as atividades da igreja. As imagens poderão ser utilizadas exclusivamente nas redes sociais e materiais institucionais da igreja, sempre com respeito à integridade e identidade das crianças envolvidas, sem fins comerciais.</p>';
      h += '<div class="img-opcoes">' +
           '<label class="opt"><input type="radio" name="img' + i + '" value="Sim"' +
           (c.imagem === 'Sim' ? ' checked' : '') + '> Sim, autorizo</label>' +
           '<label class="opt"><input type="radio" name="img' + i + '" value="Não"' +
           (c.imagem === 'Não' ? ' checked' : '') + '> Não autorizo</label></div>';
      h += '<p class="img-txt">A ausência de autorização não impede a participação da criança.</p>';
      h += '</div>';
    });

    /* ciência de contato */
    h += '<div class="painel-form">';
    h += '<div class="filho-titulo">Contato com o responsável</div>';
    h += '<p class="img-txt">Durante as atividades do Lagoinha Kids, nossa equipe poderá entrar em contato com o responsável caso a criança precise de auxílio para ir ao banheiro, apresente algum desconforto, necessite de atenção especial ou ocorra qualquer outra situação que exija a presença ou orientação dos pais ou responsáveis.</p>';
    h += '<p class="img-txt">Por isso, é importante que o responsável permaneça acessível pelo telefone informado durante todo o período em que a criança estiver sob os cuidados da nossa equipe.</p>';
    h += '<div class="sn-pergunta">Estou ciente de que poderei ser acionado(a) pela equipe do Lagoinha Kids durante as atividades, caso seja necessária minha presença ou orientação em relação à criança.</div>';
    h += '<div class="img-opcoes"><label class="opt"><input type="radio" name="ciencia" value="Sim"> Sim, estou ciente</label></div>';
    h += '</div>';

    /* privacidade */
    h += '<div class="painel-form">';
    h += '<div class="filho-titulo">Consentimento e privacidade</div>';
    h += '<p class="img-txt">Os dados informados aqui são usados apenas para o cuidado da criança no Ministério Kids: identificação, contato com o responsável, informações de saúde e autorização de retirada. Não são compartilhados fora da equipe autorizada. As informações de alergias e necessidades específicas ficam restritas aos professores da turma e à coordenação.</p>';
    h += '<p class="img-txt">Você pode consultar e atualizar esses dados a qualquer momento entrando com seu WhatsApp e a sua senha.</p>';
    h += '<div class="img-opcoes"><label class="opt"><input type="radio" name="lgpd" value="Sim"> Li e concordo com o uso dos dados para essa finalidade</label></div>';
    h += '</div>';

    h += '<div class="acoes-form"><button class="btn btn-azul" id="finalizar">Finalizar cadastro e fazer check-in</button></div>';
  }

  app.innerHTML = h;
  ligarSimNao();
  ligarEtapa();
}

function ligarEtapa() {
  var prox = document.getElementById('prox');
  if (prox) prox.onclick = function () { avancar(); };

  var add = document.getElementById('add');
  if (add) add.onclick = function () {
    salvarEtapa2(true);
    novaCrianca();
    telaCadastro();
  };

  document.querySelectorAll('[data-remover]').forEach(function (b) {
    b.onclick = function () {
      var i = parseInt(b.getAttribute('data-remover'), 10);
      salvarEtapa2(true);
      cad.criancas.splice(i, 1);
      telaCadastro();
    };
  });

  document.querySelectorAll('[data-add]').forEach(function (b) {
    b.onclick = function () {
      var i = parseInt(b.getAttribute('data-add'), 10);
      var box = b.parentNode;
      var nome = box.querySelector('.a-nome').value.trim();
      if (!nome) return aviso('Informe o nome de quem pode buscar.', true);
      cad.criancas[i].autorizados.push({
        nome: nome,
        telefone: soDigitos(box.querySelector('.a-tel').value),
        parentesco: box.querySelector('.a-par').value.trim()
      });
      lerEtapa3();
      telaCadastro();
    };
  });

  document.querySelectorAll('[data-del]').forEach(function (b) {
    b.onclick = function () {
      var p = b.getAttribute('data-del').split(':');
      cad.criancas[parseInt(p[0], 10)].autorizados.splice(parseInt(p[1], 10), 1);
      lerEtapa3();
      telaCadastro();
    };
  });

  var fin = document.getElementById('finalizar');
  if (fin) fin.onclick = finalizarCadastro;

  /* calcula idade ao digitar a data */
  document.querySelectorAll('.f-nasc').forEach(function (inp) {
    var alvo = inp.parentNode.querySelector('.idade-calc');
    var mostra = function () {
      var i = idadeEm(inp.value);
      if (i === null) { alvo.textContent = ''; return; }
      alvo.innerHTML = '<b>' + i + ' ano' + (i === 1 ? '' : 's') + '</b> · turma <b>' +
        salaDaIdade(i) + '</b>';
    };
    inp.onchange = mostra;
    if (inp.value) mostra();
  });
}

function salvarEtapa1() {
  cad.responsavel = document.getElementById('resp').value.trim();
  cad.telefone = soDigitos(document.getElementById('tel').value);
  var elEmail = document.getElementById('email');
  cad.email = elEmail ? elEmail.value.trim() : '';
  cad.parentesco = document.getElementById('par').value.trim();
  if (!cad.responsavel) { aviso('Informe seu nome completo.', true); return false; }
  if (cad.telefone.length < 10) { aviso('Informe o WhatsApp com DDD.', true); return false; }
  var p1 = document.getElementById('pin1');
  if (p1) {
    var prob = problemaDoPin(p1.value, document.getElementById('pin2').value);
    if (prob) { aviso(prob, true); return false; }
    cad.pin = p1.value;
  }
  return true;
}

/* Lê os Sim/Não da etapa 2 para a memória (antes de redesenhar a tela,
 * senão as respostas se perdem ao tirar a foto ou adicionar criança). */
function lerSimNaoEtapa2() {
  cad.criancas.forEach(function (c, i) {
    if (!document.querySelector('[data-sn="al' + i + '"]')) return;
    c.alergia = valorSimNao('al' + i);
    c.qualAlergia = valorDetalhe('al' + i);
    c.restricao = valorSimNao('re' + i);
    c.qualRestricao = valorDetalhe('re' + i);
    c.necessidade = valorSimNao('ne' + i);
    var boxNe = document.querySelector('[data-sn="ne' + i + '"]');
    if (boxNe) {
      var sel = boxNe.querySelector('.f-cat');
      var det = boxNe.querySelector('.f-qualnec');
      c.categoria = sel ? sel.value : '';
      c.qualNecessidade = det ? det.value.trim() : '';
    }
  });
}

function salvarEtapa2(silencioso) {
  lerSimNaoEtapa2();
  var caixas = document.querySelectorAll('[data-filho]');
  var algum = false;
  caixas.forEach(function (box) {
    var i = parseInt(box.getAttribute('data-filho'), 10);
    var c = cad.criancas[i];
    c.nome = box.querySelector('.f-nome').value.trim();
    c.nascimento = box.querySelector('.f-nasc').value;
    c.orientacao = box.querySelector('.f-orient').value.trim();
    if (c.nome || c.nascimento) algum = true;
  });
  if (silencioso) return true;
  if (!algum) { aviso('Cadastre pelo menos uma criança.', true); return false; }
  for (var i = 0; i < cad.criancas.length; i++) {
    var c = cad.criancas[i];
    if (!c.nome) { aviso('A criança ' + (i + 1) + ' está sem nome completo.', true); return false; }
    if (!c.nascimento) { aviso('Falta a data de nascimento de ' + c.nome + '.', true); return false; }
    if (!c.foto) {
      aviso('Tire ou escolha a foto do rosto de ' + nomeCurto(c.nome) +
            '. É ela que ajuda a equipe a reconhecer a criança.', true);
      return false;
    }
  }
  return true;
}

function lerEtapa3() {
  cad.criancas.forEach(function (c, i) {
    var box = document.querySelector('[data-aut="' + i + '"]');
    if (!box) return;
    c.autorizados = c.autorizados.filter(function (a) { return !!a.nome; });
  });
}

function avancar() {
  if (cad.etapa === 1 && !salvarEtapa1()) return;

  if (cad.etapa === 2) {
    if (!salvarEtapa2()) return;
  }

  if (cad.etapa === 3) lerEtapa3();

  cad.etapa++;
  telaCadastro();
  window.scrollTo(0, 0);
}

function finalizarCadastro() {
  var b = document.getElementById('finalizar');

  /* imagem obrigatória por criança */
  for (var i = 0; i < cad.criancas.length; i++) {
    var r = document.querySelector('input[name="img' + i + '"]:checked');
    if (!r) return aviso('Responda sobre o uso da imagem de ' + cad.criancas[i].nome + '.', true);
    cad.criancas[i].imagem = r.value;
  }
  var cien = document.querySelector('input[name="ciencia"]:checked');
  if (!cien) return aviso('Confirme que está ciente sobre o contato da equipe.', true);
  cad.ciencia = cien.value;
  var lg = document.querySelector('input[name="lgpd"]:checked');
  if (!lg) return aviso('Confirme o consentimento de uso dos dados.', true);
  cad.lgpd = lg.value;

  b.disabled = true;
  b.textContent = 'Salvando…';

  var filhos = cad.criancas.map(function (c) {
    return {
      nome: c.nome, nascimento: c.nascimento,
      alergia: c.alergia, qualAlergia: c.qualAlergia,
      restricao: c.restricao, qualRestricao: c.qualRestricao,
      necessidade: c.necessidade, qualNecessidade: c.qualNecessidade,
      categoria: c.categoria,
      orientacao: c.orientacao,
      imagem: c.imagem,
      foto: c.foto || '',            // vai junto: a criança já nasce completa
      autorizadosLista: JSON.stringify(c.autorizados || [])
    };
  });

  // POST: a foto do rosto é grande demais para ir no endereço (GET falha no celular)
  postar('cadastrar', {
    responsavel: cad.responsavel,
    telefone: cad.telefone,
    email: cad.email,
    parentesco: cad.parentesco,
    ciencia: cad.ciencia,
    lgpd: cad.lgpd,
    visitante: cad.visitante ? 'Sim' : 'Não',
    pin: cad.pin || '',
    filhos: JSON.stringify(filhos)
  }).then(function (r) {
    guardar(CHAVE_TEL, cad.telefone);
    guardar(CHAVE_FAM, r.familia);
    if (r.token) guardar(CHAVE_TOKEN, r.token);
    cad.pin = '';

    // a foto normalmente já foi no cadastro. Só reenvia se não foi —
    // e se falhar de novo, o pai precisa saber (senão fica bloqueado sem entender).
    var envios = [];
    var falhasFoto = [];
    r.criados.forEach(function (criado, idx) {
      var doForm = cad.criancas[idx];
      if (!criado.foto && doForm && doForm.foto && criado.id) {
        envios.push(
          postarComRetry('foto', { id: criado.id, foto: doForm.foto }, 3)
            .catch(function () { falhasFoto.push(criado.nome); })
        );
      }
    });
    if (envios.length) {
      b.textContent = 'Salvando a foto…';
      return Promise.all(envios).then(function () {
        if (falhasFoto.length) {
          aviso('O cadastro foi salvo, mas a foto de ' +
            falhasFoto.map(nomeCurto).join(', ') +
            ' não subiu. Abra a ficha dela e envie a foto de novo.', true);
        }
        return depoisDasFotos(r);
      });
    }
    return depoisDasFotos(r);

    function depoisDasFotos(r) {
      var ids = r.criados.map(function (c) { return c.id; }).join(',');
      return chamar('checkinVarias', {
        ids: ids, telefone: cad.telefone,
        culto: cultoEscolhido || cultoSugerido
      }).then(function (res) {
        telaCodigos(res.criancas, res.erros);
      });
    }
  }).catch(function (e) {
    b.disabled = false;
    b.textContent = 'Finalizar cadastro e fazer check-in';
    if (e.codigo === 'JA_TEM') {
      var tel = cad.telefone;
      telaEntrar('Este WhatsApp já tem cadastro. Entre com a sua senha e adicione a criança na área da família.');
      var campo = document.getElementById('tel');
      if (campo) campo.value = bonito(tel);
      return;
    }
    aviso(e.message, true);
  });
}


/* ==========================================================
   ESPAÇO DE UPLOAD DA FOTO
   Caixa grande, com o rosto já visível. No celular abre a câmera.
   ========================================================== */
function blocoFoto(dataUrl, classe, indice, obrigatoria) {
  var h = '<div class="foto-campo ' + classe + '" data-foto-idx="' + indice + '">';
  if (obrigatoria) {
    h += '<div class="foto-obrig">Foto do rosto <span class="obrig">obrigatório</span></div>';
  }
  if (dataUrl) {
    h += '<img class="foto-prev" src="' + dataUrl + '" alt="">';
    h += '<div class="foto-txt">Toque para trocar a foto</div>';
  } else {
    h += '<div class="foto-prev foto-vazia">';
    h += '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">';
    h += '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>';
    h += '<circle cx="12" cy="13" r="4"/></svg>';
    h += '</div>';
    h += '<div class="foto-txt">Tirar ou escolher a foto do rosto</div>';
  }
  h += '<div class="foto-leg">Ajuda o voluntário a reconhecer a criança</div>';
  h += '</div>';
  return h;
}

function ligarFoto(indice, aoMudar) {
  var caixa = document.querySelector('.foto-campo[data-foto-idx="' + indice + '"]');
  if (!caixa) return;
  caixa.onclick = function () {
    // a camera abre dentro da pagina e devolve a foto ja comprimida
    tirarFoto({ rotulo: 'Foto do rosto' })
      .then(function (dataUrl) { if (aoMudar) aoMudar(dataUrl); })
      .catch(function (e) {
        if (/Cancelado/i.test(e.message)) return;
        aviso(e.message, true);
      });
  };
}

/* ==========================================================
   PEÇAS REUTILIZÁVEIS
   ========================================================== */
function cabeca(titulo, aoVoltar) {
  var id = 'cab' + Math.random().toString(36).slice(2, 8);
  setTimeout(function () {
    var b = document.getElementById(id);
    if (b) b.onclick = function (e) { e.preventDefault(); aoVoltar(); };
  }, 0);
  return '<div class="cabeca-volta">' +
         '<button class="btn-volta" id="' + id + '">‹</button>' +
         '<span class="cabeca-tit">' + esc(titulo) + '</span></div>';
}

/* O culto vem do horário (aba Cultos). O pai vê qual foi o entendido
 * e só mexe se estiver errado — assim não acrescenta uma pergunta a
 * quem chega, e ninguém fica sem check-in por estar fora da janela.
 */
function blocoCulto() {
  var escolhido = cultoEscolhido || cultoSugerido;
  var fora = !escolhido || escolhido === 'Fora do horário';

  var h = '<div class="painel-form bloco-culto">';
  h += '<div class="dia-hoje">' + esc(nomeDia(new Date())) + '</div>';

  if (fora) {
    h += '<label for="selCulto">Qual culto você está assistindo?</label>';
    h += '<div class="culto-aviso">Não consegui identificar pelo horário. ' +
         'Escolha para a criança entrar na sala certa.</div>';
    h += '<select id="selCulto">';
    h += '<option value="">Escolha o culto</option>';
    cultos.forEach(function (c) {
      if (c === 'Fora do horário') return;
      h += '<option value="' + esc(c) + '">' + esc(c) + '</option>';
    });
    h += '</select>';
  } else {
    h += '<div class="culto-ok">';
    h += '<div class="culto-ok-rot">Culto de hoje</div>';
    h += '<div class="culto-ok-nome">' + esc(escolhido) + '</div>';
    h += '<button class="culto-trocar" id="trocarCulto">Não é este? Trocar</button>';
    h += '</div>';
    h += '<div class="culto-lista" id="cultoLista" style="display:none">';
    cultos.forEach(function (c) {
      if (c === 'Fora do horário') return;
      h += '<button class="culto-op' + (c === escolhido ? ' on' : '') +
           '" data-culto="' + esc(c) + '">' + esc(c) + '</button>';
    });
    h += '</div>';
  }
  h += '</div>';
  return h;
}
function ligarCulto() {
  var s = document.getElementById('selCulto');
  if (s) {
    cultoEscolhido = s.value;
    s.onchange = function () { cultoEscolhido = s.value; };
  }

  var trocar = document.getElementById('trocarCulto');
  if (trocar) trocar.onclick = function (e) {
    e.preventDefault();
    var lista = document.getElementById('cultoLista');
    if (lista) {
      lista.style.display = lista.style.display === 'none' ? 'flex' : 'none';
    }
  };

  document.querySelectorAll('[data-culto]').forEach(function (b) {
    b.onclick = function () {
      cultoEscolhido = b.getAttribute('data-culto');
      telaFamilia(idFamiliaAtual, '', false);
    };
  });
}

var idFamiliaAtual = '';

/* ==========================================================
   INÍCIO
   ========================================================== */
window.addEventListener('hashchange', function () {});

carregarCultos();   // não espera: a tela abre na hora
(function () {
  // família já identificada neste celular? entra direto
  var fam = ler(CHAVE_FAM, '');
  var tk = ler(CHAVE_TOKEN, '');
  if (fam && tk) {
    chamar('familia', { id: fam }).then(function (r) {
      pintarFamilia(r, false);
    }).catch(function (e) { if (e.codigo !== 'LOGIN') telaInicio(); });
  } else {
    if (fam && !tk) limpar();   // celular de antes do PIN: entra de novo
    telaInicio();
  }
})();

/* ==========================================================
   FOTO DO ROSTO DA CRIANÇA
   A foto é reduzida no próprio celular antes de subir
   (câmera traseira sai com 3-5 MB; aqui fica em ~30-45 KB).
   Vai por POST porque URL não cabe.
   ========================================================== */
/* Falha de rede vira uma mensagem que o pai entende (em vez de "Failed to fetch"). */
function semInternet() {
  throw new Error('Não consegui falar com o sistema. Confira a internet do celular e toque de novo.');
}
function postar(acao, parametros, _tentativa) {
  return postarUmaVez(acao, parametros).catch(function (e) {
    var n = _tentativa || 1;
    if (e && e.codigo === 'FILA_CHEIA' && n < 3) {
      return new Promise(function (ok) { setTimeout(ok, 1500 * n); })
        .then(function () { return postar(acao, parametros, n + 1); });
    }
    throw e;
  });
}
function postarUmaVez(acao, parametros) {
  return fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ api: acao, parametros: comToken(parametros) })
  })
  .then(function (r) { return r.text(); }, semInternet)
  .then(function (t) {
    var o = JSON.parse(String(t).trim());
    if (o && o.erro) throw erroDoMotor(o);
    return o;
  });
}

// Reduz e comprime a imagem antes de enviar
/* Foto com nova tentativa.
 * No teste de carga, 4 de 50 envios falharam na primeira vez e passaram
 * na segunda — normalmente é o tempo de resposta do Apps Script.
 */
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

function comprimirFoto(arquivo, largura, qualidade) {
  largura = largura || 240;
  qualidade = qualidade || 0.55;

  return new Promise(function (resolve, reject) {
    var leitor = new FileReader();
    leitor.onload = function () {
      var img = new Image();
      img.onload = function () {
        var escala = Math.min(largura / img.width, largura / img.height, 1);
        var w = Math.max(1, Math.round(img.width * escala));
        var h = Math.max(1, Math.round(img.height * escala));

        var tela = document.createElement('canvas');
        tela.width = w;
        tela.height = h;
        var ctx = tela.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        resolve(tela.toDataURL('image/jpeg', qualidade));
      };
      img.onerror = function () { reject(new Error('Não consegui abrir a foto.')); };
      img.src = leitor.result;
    };
    leitor.onerror = function () { reject(new Error('Não consegui ler o arquivo.')); };
    leitor.readAsDataURL(arquivo);
  });
}

function escolherFoto(idCrianca, aoTerminar) {
  var caixa = document.getElementById('msg');

  tirarFoto({ rotulo: 'Foto do rosto' })
    .then(function (dataUrl) {
      if (caixa) caixa.innerHTML = '<div class="aviso bom">Enviando a foto…</div>';
      return postarComRetry('foto', { id: idCrianca, foto: dataUrl }, 3);
    })
    .then(function () {
      if (caixa) caixa.innerHTML = '<div class="aviso bom">Foto salva.</div>';
      if (aoTerminar) aoTerminar();
    })
    .catch(function (e) {
      if (/Cancelado/i.test(e.message)) return;
      if (caixa) caixa.innerHTML = '<div class="aviso ruim">' + esc(e.message) + '</div>';
    });
}
