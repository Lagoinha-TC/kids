/* ==========================================================
   Kids — LAGOINHA TRÊS CORAÇÕES
   TELA DO RESPONSÁVEL (o pai)

   Dois caminhos na porta:
     A) A CRIANÇA JÁ TEM CADASTRO
        o pai escolhe o nome dela -> confirma o WhatsApp do dia
        -> sai o código
     B) É A PRIMEIRA VEZ
        nome completo da criança + nome completo do pai
        + WhatsApp -> cadastra e já faz o check-in
   ========================================================== */

var API = (typeof KIDS_API !== 'undefined') ? KIDS_API : '';
var CHAVE_TEL = 'kids.pai.telefone';
var CHAVE_NOME = 'kids.pai.nome';

var app = document.getElementById('app');
var telaAtual = '';
var cultos = ['Culto Fé', 'Família Manhã', 'Família Noite', 'Outro'];
var cultoSugerido = '';
var cultoEscolhido = '';
var criancaEmFoco = '';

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

function hojeTxt() {
  var d = new Date();
  return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
}

function nomeDia(d) {
  return ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][d.getDay()];
}

function cultoLocal() {
  var d = new Date(), dia = d.getDay(), h = d.getHours();
  if (dia === 0) return h < 13 ? 'Família Manhã' : 'Família Noite';
  if (dia === 3) return 'Culto Fé';
  return 'Outro';   // sábado (Legacy) não tem Kids
}

function carregarCultos() {
  cultoSugerido = cultoLocal();
  return chamar('cultos').then(function (r) {
    if (r.cultos && r.cultos.length) cultos = r.cultos;
    if (r.sugerido) cultoSugerido = r.sugerido;
    return r;
  }).catch(function () { return null; });
}

function irPara(tela) {
  telaAtual = tela;
  location.hash = tela;
  if (tela === 'inicio') telaInicio();
  else if (tela === 'novo') telaNovo();
  else if (tela === 'filhos') telaFilhos();
}

/* ---------- bloco de culto (usado nas 3 telas) ---------- */
function blocoCulto() {
  var h = '';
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
  return h;
}

function ligarCulto() {
  var sel = document.getElementById('selCulto');
  if (!sel) return;
  cultoEscolhido = sel.value;
  sel.onchange = function () { cultoEscolhido = sel.value; };
}

/* ==========================================================
   1. INÍCIO — dois caminhos
   ========================================================== */
function telaInicio() {
  var h = '';

  h += '<div class="hero">';
  h += '<p class="hero-sub">Bem-vindo! A partir de agora não é mais uma faixa branca.</p>';
  h += '</div>';
  h += '<div id="msg"></div>';

  h += '<button class="caminho" id="jaTem">' +
       '<span class="caminho-ico">=</span>' +
       '<span class="caminho-txt">' +
       '<span class="caminho-tit">A criança já tem cadastro</span>' +
       '<span class="caminho-sub">Escolho o nome dela e confirmo meu WhatsApp</span>' +
       '</span></button>';

  h += '<button class="caminho" id="primeiraVez">' +
       '<span class="caminho-ico">+</span>' +
       '<span class="caminho-txt">' +
       '<span class="caminho-tit">É a primeira vez</span>' +
       '<span class="caminho-sub">Cadastro da criança e do pai, e já faz o check-in</span>' +
       '</span></button>';

  h += '<p class="rodape-inicio">Lagoinha Três Corações · Ministério Kids</p>';

  app.innerHTML = h;

  document.getElementById('jaTem').onclick = telaJaTem;
  document.getElementById('primeiraVez').onclick = function () { irPara('novo'); };
}

/* ==========================================================
   2-A. JÁ TEM CADASTRO — escolhe o nome
   ========================================================== */
function telaJaTem() {
  var h = '';

  h += '<div class="cabeca-volta"><button class="btn-volta" id="volta">‹</button>' +
       '<span class="cabeca-tit">Já tem cadastro</span></div>';

  h += blocoCulto();
  h += '<div id="msg"></div>';

  h += '<div class="painel-form">';
  h += '<label for="busca">Nome da criança</label>';
  h += '<input id="busca" placeholder="Digite o nome e escolha na lista" autocomplete="off" autofocus>';
  h += '<div class="sugestoes" id="sugestoes"></div>';
  h += '</div>';

  h += '<a class="voltar" href="#" id="voltaLink">← Voltar</a>';

  app.innerHTML = h;
  ligarCulto();

  document.getElementById('volta').onclick = function () { irPara('inicio'); };
  document.getElementById('voltaLink').onclick = function (e) { e.preventDefault(); irPara('inicio'); };

  var campo = document.getElementById('busca');
  var caixa = document.getElementById('sugestoes');
  var timer = null;

  function procurar() {
    var q = campo.value.trim();
    if (q.length < 2) { caixa.innerHTML = ''; return; }
    caixa.innerHTML = '<div class="carregando-mini">Procurando…</div>';

    chamar('nomes', { q: q }).then(function (r) {
      if (!r.pessoas || !r.pessoas.length) {
        caixa.innerHTML = '<div class="sug-vazio">Nenhuma criança com esse nome.<br>' +
          'Se for a primeira vez, use a outra opção na tela inicial.</div>';
        return;
      }
      caixa.innerHTML = r.pessoas.map(function (p) {
        return '<button class="sug" data-id="' + esc(p.id) + '" data-nome="' + esc(p.nome) + '">' +
               '<span class="sug-nome">' + esc(p.nome) + '</span>' +
               '<span class="sug-info">' + esc(p.sala || '') +
               (p.idade !== null && p.idade !== undefined ? ' · ' + p.idade + ' anos' : '') +
               '</span></button>';
      }).join('');

      caixa.querySelectorAll('[data-id]').forEach(function (b) {
        b.onclick = function () {
          criancaEmFoco = b.getAttribute('data-id');
          telaConfirmar(b.getAttribute('data-nome'));
        };
      });
    }).catch(function (e) {
      caixa.innerHTML = '<div class="sug-vazio">' + esc(e.message) + '</div>';
    });
  }

  campo.oninput = function () {
    clearTimeout(timer);
    timer = setTimeout(procurar, 350);
  };
  campo.onkeydown = function (ev) {
    if (ev.key === 'Enter') { clearTimeout(timer); procurar(); }
  };
  campo.focus();
}

/* ==========================================================
   2-B. CONFIRMA O WHATSAPP E GERA O CÓDIGO
   ========================================================== */
function telaConfirmar(nome) {
  var h = '';
  var nomeCurto = String(nome || '').split(' ')[0];

  h += '<div class="cabeca-volta"><button class="btn-volta" id="volta">‹</button>' +
       '<span class="cabeca-tit">Confirmar</span></div>';
  h += '<div id="msg"></div>';

  h += '<div class="painel-form">';
  h += '<div class="conf-nome">' + esc(nome) + '</div>';
  h += '<div class="conf-sub">Confirme seu WhatsApp para o check-in de hoje. ' +
       'É por ele que vamos falar com você se acontecer algo.</div>';
  h += '<label for="tel">Seu WhatsApp</label>';
  h += '<input id="tel" type="tel" inputmode="tel" placeholder="(00) 00000-0000">';
  h += '<div class="acoes-form">' +
       '<button class="btn btn-azul" id="confirmar">Confirmar e gerar código</button>' +
       '</div>';
  h += '</div>';

  app.innerHTML = h;

  document.getElementById('volta').onclick = telaJaTem;
  var campo = document.getElementById('tel');
  campo.focus();

  document.getElementById('confirmar').onclick = function () {
    var tel = soDigitos(campo.value);
    if (tel.length < 10) return aviso('Informe o WhatsApp com DDD.', true);
    guardar(CHAVE_TEL, tel);
    fazerCheckin(criancaEmFoco, tel, nome);
  };
}

function fazerCheckin(id, tel, nome) {
  var b = document.getElementById('confirmar');
  if (b) { b.disabled = true; b.textContent = 'Registrando…'; }

  var culto = cultoEscolhido || cultoSugerido || 'Outro';

  chamar('checkin', { id: id, telefone: tel, culto: culto }).then(function (r) {
    telaCodigo(r, nome);
  }).catch(function (e) {
    aviso(e.message, true);
    if (b) { b.disabled = false; b.textContent = 'Confirmar e gerar código'; }
  });
}

/* tela do código, grande, com botão de retirar */
function telaCodigo(r, nome) {
  var h = '';
  h += '<div class="tela-codigo">';
  h += '<div class="cod-kicker">Check-in feito</div>';
  h += '<div class="cod-nome">' + esc(nome || r.nome || '') + '</div>';
  h += '<div class="cod-sala">' + esc(r.sala || '') + '</div>';
  h += '<div class="cod-grande">' + esc(r.codigo) + '</div>';
  h += '<div class="cod-legenda">Mostre este código para retirar a criança</div>';
  h += '<button class="btn btn-amarelo" id="retirar">Retirar agora</button>';
  h += '<a class="voltar" href="#" id="outro">← Fazer outro check-in</a>';
  h += '</div>';
  h += '<div id="msg"></div>';

  app.innerHTML = h;

  document.getElementById('retirar').onclick = function () {
    if (!confirm('Confirmar a retirada?')) return;
    this.disabled = true;
    this.textContent = 'Registrando…';
    var bt = this;
    chamar('checkout', { id: r.id || criancaEmFoco }).then(function (o) {
      app.querySelector('.tela-codigo').innerHTML =
        '<div class="cod-kicker">Retirado</div>' +
        '<div class="cod-nome">' + esc(nome || r.nome || '') + '</div>' +
        '<div class="cod-grande apagado">' + esc(r.codigo) + '</div>' +
        '<div class="cod-legenda">Saída registrada às ' + esc(o.hora) + '.</div>';
      aviso('Tudo certo. Bom culto!', false);
    }).catch(function (e) {
      bt.disabled = false;
      bt.textContent = 'Retirar agora';
      aviso(e.message, true);
    });
  };

  document.getElementById('outro').onclick = function (e) {
    e.preventDefault();
    irPara('inicio');
  };
}

/* ==========================================================
   3. PRIMEIRA VEZ — nome da criança + nome do pai + WhatsApp
   ========================================================== */
function telaNovo() {
  var h = '';
  var tel = ler(CHAVE_TEL, '');

  h += '<div class="cabeca-volta"><button class="btn-volta" id="volta">‹</button>' +
       '<span class="cabeca-tit">Primeira vez</span></div>';

  h += blocoCulto();
  h += '<div id="msg"></div>';

  h += '<div class="painel-form">';
  h += '<label for="nomeCrianca">Nome completo da criança</label>' +
       '<input id="nomeCrianca" placeholder="Nome e sobrenome" autocomplete="off">';

  h += '<label for="nasc">Data de nascimento</label>' +
       '<input id="nasc" type="date" max="' + hojeISO() + '">' +
       '<div class="idade-calc" id="idadeCalc"></div>';

  h += '<label for="nomePai">Nome do responsável <span class="opc">opcional</span></label>' +
       '<input id="nomePai" placeholder="Quem está trazendo hoje" autocomplete="name">';

  h += '<label for="tel">WhatsApp do pai</label>' +
       '<input id="tel" type="tel" inputmode="tel" placeholder="(00) 00000-0000" value="' +
       esc(tel ? bonito(tel) : '') + '">';

  h += '<label for="nec">Alergia ou cuidado especial</label>' +
       '<textarea id="nec" rows="2" placeholder="Opcional — ex.: alergia a amendoim, usa bombinha"></textarea>';

  h += '<div class="bloco-imagem">' +
       '<div class="img-tit">Autorização para uso de imagem <span class="obrig">obrigatório</span></div>' +
       '<p class="img-txt">Durante as atividades do Ministério Kids fazemos fotos e vídeos para registrar e divulgar o que acontece na igreja. As imagens são usadas apenas nas redes sociais e no material institucional da Igreja Batista da Lagoinha em Três Corações, sem fins comerciais.</p>' +
       '<label class="img-pergunta">Autoriza o uso da imagem da criança?</label>' +
       '<div class="img-opcoes">' +
       '<label class="opt"><input type="radio" name="img" value="Sim"> Sim, autorizo</label>' +
       '<label class="opt"><input type="radio" name="img" value="Não"> Não autorizo</label>' +
       '</div></div>';

  h += '<div class="acoes-form">' +
       '<button class="btn btn-azul" id="salvar">Cadastrar e fazer check-in</button>' +
       '</div>';
  h += '</div>';

  h += '<a class="voltar" href="#" id="voltaLink">← Voltar</a>';

  app.innerHTML = h;
  ligarCulto();

  document.getElementById('volta').onclick = function () { irPara('inicio'); };
  document.getElementById('voltaLink').onclick = function (e) { e.preventDefault(); irPara('inicio'); };

  var nasc = document.getElementById('nasc');
  nasc.onchange = function () {
    var idade = calcularIdade(nasc.value);
    var alvo = document.getElementById('idadeCalc');
    if (idade === null) { alvo.textContent = ''; return; }
    alvo.innerHTML = '<b>' + idade + ' ano' + (idade === 1 ? '' : 's') + '</b> · sala <b>' + salaDaIdade(idade) + '</b>';
  };

  document.getElementById('salvar').onclick = salvarNovo;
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

function salvarNovo() {
  var b = document.getElementById('salvar');

  var nomeCrianca = document.getElementById('nomeCrianca').value.trim();
  var nasc = document.getElementById('nasc').value;
  var nomePai = document.getElementById('nomePai').value.trim();
  var tel = soDigitos(document.getElementById('tel').value);
  var nec = document.getElementById('nec').value.trim();
  var img = document.querySelector('input[name="img"]:checked');

  if (!nomeCrianca) return aviso('Informe o nome completo da criança.', true);
  if (!nasc) return aviso('Informe a data de nascimento.', true);
  if (tel.length < 10) return aviso('Informe o WhatsApp com DDD.', true);
  if (!img) return aviso('Escolha se autoriza o uso da imagem.', true);

  b.disabled = true;
  b.textContent = 'Cadastrando…';

  var filho = {
    nome: nomeCrianca,
    nascimento: nasc,
    sexo: '',
    necessidade: nec,
    autorizados: '',
    imagem: img.value,
    responsavel: nomePai,
    telefone: tel
  };

  chamar('cadastrar', { responsavel: nomePai, telefone: tel, filhos: JSON.stringify([filho]) })
    .then(function (r) {
      guardar(CHAVE_TEL, tel);
      guardar(CHAVE_NOME, nomePai);

      var id = (r.criados && r.criados[0] && r.criados[0].id) ? r.criados[0].id : '';
      if (!id) throw new Error('Cadastro feito, mas não consegui identificar a criança.');

      var culto = cultoEscolhido || cultoSugerido || 'Outro';
      return chamar('checkin', { id: id, telefone: tel, culto: culto })
        .then(function (c) { telaCodigo(c, nomeCrianca); });
    })
    .catch(function (e) {
      aviso(e.message, true);
      b.disabled = false;
      b.textContent = 'Cadastrar e fazer check-in';
    });
}

/* ---------- tela "meus filhos" (quem já é de casa) ---------- */
function telaFilhos() {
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
  var h = '';

  h += '<div class="ola-bloco">';
  h += '<div class="ola-rotulo">Meus filhos</div>';
  h += '<h1 class="ola">' + (nome ? 'Olá, ' + esc(String(nome).split(' ')[0]) : 'Olá') + '</h1>';
  h += '</div>';
  h += '<div id="msg"></div>';

  r.criancas.forEach(function (c) {
    var classe = c.saida ? 'fora' : (c.presente ? 'dentro' : 'novo');
    h += '<div class="cartao ' + classe + '">';
    h += '<div class="cartao-topo"><div>';
    h += '<div class="cartao-nome">' + esc(c.nome) + '</div>';
    h += '<div class="sala-info">' + esc(c.sala) +
         (c.idade !== null && c.idade !== undefined ? ' · ' + c.idade + ' anos' : '') + '</div>';
    h += '</div></div>';

    if (c.saida) {
      h += '<div class="estado">Retirado às <b>' + esc(c.saida) + '</b></div>';
    } else if (c.presente) {
      h += '<div class="codigo">' + esc(c.codigo) + '</div>';
      h += '<div class="codigo-legenda">Na sala desde ' + esc(c.entrada) + '</div>';
      h += '<button class="btn btn-amarelo" data-checkout="' + esc(c.id) + '">Retirar agora</button>';
    }
    h += '</div>';
  });

  h += '<a class="voltar" href="#inicio">← Voltar</a>';
  app.innerHTML = h;

  document.querySelectorAll('[data-checkout]').forEach(function (bt) {
    bt.onclick = function () {
      if (!confirm('Confirmar a retirada?')) return;
      bt.disabled = true;
      chamar('checkout', { id: bt.getAttribute('data-checkout') })
        .then(function () { telaFilhos(); })
        .catch(function (e) { aviso(e.message, true); bt.disabled = false; });
    };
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
