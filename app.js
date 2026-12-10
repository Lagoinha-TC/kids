/* ==========================================================
   Kids — LAGOINHA TRÊS CORAÇÕES
   TELA DO RESPONSÁVEL (o pai)
   Cadastro · check-in · código · check-out
   ========================================================== */

var API = (typeof KIDS_API !== 'undefined') ? KIDS_API : '';
var CHAVE_TEL = 'kids.pai.telefone';
var CHAVE_NOME = 'kids.pai.nome';

var app = document.getElementById('app');
var telaAtual = '';
var contadorFilho = 0;
var telDoCadastro = '';
var cultos = ['Culto Fé', 'Família Manhã', 'Família Noite', 'Outro'];
var cultoSugerido = '';
var cultoEscolhido = '';

/* ---------- auxiliares ---------- */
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
    .then(function (texto) {
      var o = JSON.parse(String(texto).trim());
      if (o && o.erro) throw new Error(o.erro);
      return o;
    });
}

function guardar(chave, valor) { try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {} }
function ler(chave, padrao) {
  try { var v = localStorage.getItem(chave); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; }
}

function aviso(msg, erro) {
  var caixa = document.getElementById('msg');
  if (!caixa) return;
  caixa.innerHTML = '<div class="aviso ' + (erro ? 'ruim' : 'bom') + '">' + esc(msg) + '</div>';
  caixa.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function hojeISO() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function irPara(tela) {
  telaAtual = tela;
  location.hash = tela;
  if (tela === 'inicio') telaInicio();
  else if (tela === 'cadastro') telaCadastro();
  else if (tela === 'filhos') telaFilhos();
}

/* ---------- início ---------- */
function cultoLocal() {
  var d = new Date(), dia = d.getDay(), h = d.getHours();
  if (dia === 0) return h < 13 ? 'Família Manhã' : 'Família Noite';
  if (dia === 3) return 'Culto Fé';
  return 'Outro';   // sabado (Legacy) nao tem Kids
}

function carregarCultos() {
  cultoSugerido = cultoLocal();          // ja deixa pronto, sem esperar o motor
  return chamar('cultos').then(function (r) {
    if (r.cultos && r.cultos.length) cultos = r.cultos;
    if (r.sugerido) cultoSugerido = r.sugerido;
    return r;
  }).catch(function () { return null; });
}

function nomeDia(d) {
  return ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][d.getDay()];
}

function telaInicio() {
  var tel = ler(CHAVE_TEL, '');
  var h = '';

  h += '<div class="hero">';
  h += '<p class="hero-sub">Bem-vindo! Aqui você cadastra seu filho, faz o check-in e o retira no fim do culto.</p>';
  h += '</div>';
  h += '<div id="msg"></div>';

  h += '<div class="painel-form">';
  h += '<label for="tel">Seu WhatsApp</label>';
  h += '<input id="tel" type="tel" inputmode="tel" placeholder="(00) 00000-0000" value="' + esc(tel ? bonito(tel) : '') + '">';
  h += '<div class="acoes-form">';
  h += '<button class="btn btn-azul" id="entrar">Continuar</button>';
  h += '</div>';
  h += '<p class="dica">Se for a primeira vez, o próximo passo é o cadastro da criança.</p>';
  h += '</div>';

  app.innerHTML = h;

  document.getElementById('entrar').onclick = function () {
    var t = soDigitos(document.getElementById('tel').value);
    if (t.length < 10) return aviso('Informe o WhatsApp com DDD.', true);
    guardar(CHAVE_TEL, t);
    buscar(t);
  };
  document.getElementById('tel').focus();
}

function buscar(telefone) {
  app.innerHTML = '<div class="carregando">Procurando…</div>';

  chamar('buscar', { telefone: telefone }).then(function (r) {
    if (!r.encontrou || !r.criancas.length) { telaCadastro(); return; }
    guardar(CHAVE_NOME, r.responsavel || '');
    telaFilhos(r);
  }).catch(function (e) {
    app.innerHTML = '<div class="erro-box">' + esc(e.message) + '</div>' +
      '<a class="voltar" href="#inicio">← Voltar</a>';
  });
}

/* ---------- meus filhos ---------- */
function telaFilhos(pronto) {
  if (pronto) return pintarFilhos(pronto);

  app.innerHTML = '<div class="carregando">Carregando…</div>';
  var tel = ler(CHAVE_TEL, '');
  if (!tel) { irPara('inicio'); return; }

  chamar('buscar', { telefone: tel }).then(pintarFilhos).catch(function (e) {
    app.innerHTML = '<div class="erro-box">' + esc(e.message) + '</div>' +
      '<a class="voltar" href="#inicio">← Voltar</a>';
  });
}

function pintarFilhos(r) {
  var nome = ler(CHAVE_NOME, '');
  telDoCadastro = soDigitos(ler(CHAVE_TEL, ''));
  var h = '';

  h += '<div class="ola-bloco">';
  h += '<div class="ola-rotulo">Meus filhos</div>';
  h += '<h1 class="ola">' + (nome ? 'Olá, ' + esc(String(nome).split(' ')[0]) : 'Olá') + '</h1>';
  h += '</div>';

  h += '<div id="msg"></div>';

  var temNovo = r.criancas.some(function (c) { return !c.presente && !c.saida; });

  // ---- dia e culto, no topo ----
  h += '<div class="painel-form bloco-culto">';
  h += '<div class="dia-hoje">' + esc(nomeDia(new Date())) + '</div>';
  h += '<label for="selCulto">Culto de hoje</label>';
  h += '<select id="selCulto">';
  cultos.forEach(function (c) {
    var sel = (c === cultoEscolhido || (!cultoEscolhido && c === cultoSugerido)) ? ' selected' : '';
    h += '<option value="' + esc(c) + '"' + sel + '>' + esc(c) + '</option>';
  });
  h += '</select>';
  h += '<p class="dica">Se não for o culto certo, troque aqui.</p>';
  h += '</div>';

  if (temNovo) {
    h += '<div class="painel-form" id="blocoTel">';
    h += '<label for="telDia">Seu WhatsApp de hoje <span class="obrig">obrigatório</span></label>';
    h += '<input id="telDia" type="tel" inputmode="tel" placeholder="(00) 00000-0000">';
    h += '<button class="link-cad" id="usarCad">usar o número do meu cadastro — ' + esc(bonito(telDoCadastro)) + '</button>';
    h += '<p class="dica">Se acontecer algo com a criança, é neste número que vamos chamar você.</p>';
    h += '</div>';
  }

  r.criancas.forEach(function (c) {
    var classe = c.saida ? 'fora' : (c.presente ? 'dentro' : 'novo');

    h += '<div class="cartao ' + classe + '">';
    h += '<div class="cartao-topo">';
    h += '<div>';
    h += '<div class="cartao-nome">' + esc(c.nome) + '</div>';
    h += '<div class="sala-info">' + esc(c.sala) + (c.idade !== null && c.idade !== undefined ? ' · ' + c.idade + ' ano' + (c.idade === 1 ? '' : 's') : '') + '</div>';
    h += '</div>';
    h += '<span class="tag-sala">' + esc(c.sala) + '</span>';
    h += '</div>';

    if (c.necessidade) h += '<div class="alerta-saude">⚠ ' + esc(c.necessidade) + '</div>';

    if (c.saida) {
      h += '<div class="estado">Retirado às <b>' + esc(c.saida) + '</b></div>';
      h += '<div class="codigo-mini">Código do dia: <b>' + esc(c.codigo) + '</b></div>';
    } else if (c.presente) {
      h += '<div class="estado">Na sala desde <b>' + esc(c.entrada) + '</b></div>';
      h += '<div class="codigo">' + esc(c.codigo) + '</div>';
      h += '<div class="codigo-legenda">Mostre este código para retirar</div>';
      h += '<button class="btn btn-amarelo" data-checkout="' + esc(c.id) + '">Retirar agora</button>';
    } else {
      h += '<div class="estado">Ainda não fez check-in hoje</div>';
      h += '<button class="btn btn-azul" data-checkin="' + esc(c.id) + '">Fazer check-in</button>';
    }

    h += '</div>';
  });

  h += '<a class="voltar" href="#inicio">← Trocar o WhatsApp</a>';

  app.innerHTML = h;

  var selCulto = document.getElementById('selCulto');
  if (selCulto) {
    cultoEscolhido = selCulto.value;
    selCulto.onchange = function () { cultoEscolhido = selCulto.value; };
  }

  var usar = document.getElementById('usarCad');
  if (usar) usar.onclick = function () {
    document.getElementById('telDia').value = bonito(telDoCadastro);
  };

  document.querySelectorAll('[data-checkin]').forEach(function (b) {
    b.onclick = function () { fazerCheckin(b.getAttribute('data-checkin'), b); };
  });
  document.querySelectorAll('[data-checkout]').forEach(function (b) {
    b.onclick = function () { fazerCheckout(b.getAttribute('data-checkout'), b); };
  });
}

function telDoDia() {
  var campo = document.getElementById('telDia');
  if (!campo) return null;   // nenhuma criança nova na tela
  var d = soDigitos(campo.value);
  if (d.length < 10) return '';
  return d;
}

function fazerCheckin(id, botao) {
  var tel = telDoDia();
  if (tel === '') {
    return aviso('Informe o seu WhatsApp de hoje antes de fazer o check-in.', true);
  }

  botao.disabled = true;
  botao.textContent = 'Registrando…';

  var culto = cultoEscolhido || cultoSugerido || 'Outro';
  chamar('checkin', { id: id, telefone: tel, culto: culto }).then(function (r) {
    aviso(r.nome + ' entrou. Código ' + r.codigo, false);
    telaFilhos();
  }).catch(function (e) {
    aviso(e.message, true);
    botao.disabled = false;
    botao.textContent = 'Fazer check-in';
  });
}

function fazerCheckout(id, botao) {
  if (!confirm('Confirmar a retirada?')) return;
  botao.disabled = true;
  botao.textContent = 'Registrando…';

  chamar('checkout', { id: id }).then(function (r) {
    aviso('Saída registrada às ' + r.hora + '.', false);
    telaFilhos();
  }).catch(function (e) {
    aviso(e.message, true);
    botao.disabled = false;
    botao.textContent = 'Retirar agora';
  });
}

/* ---------- cadastro ---------- */
function telaCadastro() {
  var tel = ler(CHAVE_TEL, '');
  var h = '';

  h += '<h1>Cadastro</h1>';
  h += '<div class="sub">Feito uma vez. Depois é só fazer o check-in.</div>';
  h += '<div id="msg"></div>';

  h += '<div class="painel-form">';
  h += '<label for="resp">Seu nome completo</label>' +
       '<input id="resp" placeholder="Nome do responsável" autocomplete="name">';
  h += '<label for="tel">Seu WhatsApp</label>' +
       '<input id="tel" type="tel" inputmode="tel" placeholder="(00) 00000-0000" value="' + esc(tel ? bonito(tel) : '') + '">';
  h += '<div class="bloco-filhos" id="filhos"></div>';
  h += '<button class="btn btn-claro" id="addFilho">+ Adicionar outra criança</button>';
  h += '<div class="acoes-form">' +
       '<button class="btn btn-azul" id="salvar">Salvar cadastro</button>' +
       '<button class="btn btn-claro" data-ir="inicio">Cancelar</button>' +
       '</div>';
  h += '</div>';

  app.innerHTML = h;

  document.getElementById('addFilho').onclick = addFilho;
  document.getElementById('salvar').onclick = salvarCadastro;
  var cancelar = document.querySelector('[data-ir="inicio"]');
  if (cancelar) cancelar.onclick = function (e) { e.preventDefault(); irPara('inicio'); };

  addFilho();
}

function addFilho() {
  contadorFilho++;
  var n = contadorFilho;
  var div = document.createElement('div');
  div.className = 'filho';
  div.setAttribute('data-filho', n);

  div.innerHTML =
    '<div class="filho-titulo">Criança ' + n + '</div>' +
    '<label for="nome' + n + '">Nome completo</label>' +
    '<input id="nome' + n + '" placeholder="Nome e sobrenome" autocomplete="off">' +
    '<label for="nasc' + n + '">Data de nascimento</label>' +
    '<input id="nasc' + n + '" type="date" max="' + hojeISO() + '">' +
    '<div class="idade-calc" id="idade' + n + '"></div>' +
    '<label for="nec' + n + '">Alergia, necessidade especial ou cuidado</label>' +
    '<textarea id="nec' + n + '" rows="2" placeholder="Ex.: alergia a amendoim, usa bombinha, autismo nível 1 (opcional)"></textarea>' +
    '<div class="bloco-imagem">' +
    '<div class="img-tit">Autorização para uso de imagem <span class="obrig">obrigatório</span></div>' +
    '<p class="img-txt">Durante as atividades do Ministério Kids fazemos fotos e vídeos para registrar e divulgar o que acontece na igreja. As imagens são usadas apenas nas redes sociais e no material institucional da Igreja Batista da Lagoinha em Três Corações, sem fins comerciais e respeitando a integridade da criança.</p>' +
    '<label class="img-pergunta">Autoriza o uso da imagem d' + "'" + ' criança?</label>' +
    '<div class="img-opcoes">' +
    '<label class="opt"><input type="radio" name="img' + n + '" value="Sim" required> Sim, autorizo</label>' +
    '<label class="opt"><input type="radio" name="img' + n + '" value="Não"> Não autorizo</label>' +
    '</div>' +
    '</div>';

  document.getElementById('filhos').appendChild(div);

  var nasc = document.getElementById('nasc' + n);
  nasc.onchange = function () {
    var idade = calcularIdade(nasc.value);
    var alvo = document.getElementById('idade' + n);
    if (idade === null) { alvo.textContent = ''; return; }
    alvo.innerHTML = '<b>' + idade + ' ano' + (idade === 1 ? '' : 's') + '</b> · sala <b>' + salaDaIdade(idade) + '</b>';
  };
}

function calcularIdade(iso) {
  if (!iso) return null;
  var p = iso.split('-');
  var nasc = new Date(+p[0], +p[1] - 1, +p[2]);
  var hoje = new Date();
  var a = hoje.getFullYear() - nasc.getFullYear();
  var m = hoje.getMonth() - nasc.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) a--;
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

function salvarCadastro() {
  var b = document.getElementById('salvar');
  var resp = document.getElementById('resp').value.trim();
  var tel = soDigitos(document.getElementById('tel').value);

  if (!resp) return aviso('Informe seu nome.', true);
  if (tel.length < 10) return aviso('Informe o WhatsApp com DDD.', true);

  var filhos = [];
  var erro = '';

  document.querySelectorAll('[data-filho]').forEach(function (div) {
    if (erro) return;
    var n = div.getAttribute('data-filho');
    var nome = document.getElementById('nome' + n).value.trim();
    var nasc = document.getElementById('nasc' + n).value;
    if (!nome && !nasc) return;
    if (!nome) { erro = 'Toda criança precisa de nome completo.'; return; }
    if (!nasc) { erro = 'Falta a data de nascimento de ' + nome + '.'; return; }

    var escolha = document.querySelector('input[name="img' + n + '"]:checked');
    if (!escolha) {
      erro = 'Escolha se autoriza o uso da imagem de ' + nome + '.';
      return;
    }

    filhos.push({
      nome: nome,
      nascimento: nasc,
      sexo: '',
      necessidade: document.getElementById('nec' + n).value.trim(),
      autorizados: '',
      imagem: escolha.value,
      responsavel: resp,
      telefone: tel
    });
  });

  if (erro) return aviso(erro, true);
  if (!filhos.length) return aviso('Cadastre pelo menos uma criança.', true);

  b.disabled = true;
  b.textContent = 'Salvando…';

  chamar('cadastrar', { responsavel: resp, telefone: tel, filhos: JSON.stringify(filhos) })
    .then(function () {
      guardar(CHAVE_TEL, tel);
      guardar(CHAVE_NOME, resp);
      irPara('filhos');
    })
    .catch(function (e) {
      aviso(e.message, true);
      b.disabled = false;
      b.textContent = 'Salvar cadastro';
    });
}

/* ---------- início ---------- */
window.addEventListener('hashchange', function () {
  var t = (location.hash || '').replace('#', '');
  if (t && t !== telaAtual) irPara(t);
});

carregarCultos().then(function () {
  irPara((location.hash || '#inicio').replace('#', '') || 'inicio');
});
