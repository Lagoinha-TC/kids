/*************************************************************
 * KIDS 2027 — Check-in e check-out de crianças
 * -----------------------------------------------------------
 * Lagoinha Três Corações · Ministério Kids
 *
 * Duas telas, um motor:
 *   index.html -> o pai cadastra e faz check-in/check-out
 *   sala.html  -> o voluntário vê a sala dele e faz a chamada
 *
 * API (JSON): ?api=salas|equipe|buscar|cadastrar|checkin|
 *                 checkout|sala|observacao|saida|dia
 *
 * Planilha: Criancas · Checkins · Equipe · Dashboard
 * Primeira vez: rodar preparar()
 *************************************************************/

var ID_PLANILHA = '1nHgivmkjZGlxKprHb6PTVrA988MG-HFZmJ8FlY6bsZE';

var ABA_CRIANCAS = 'Criancas';
var ABA_CHECKINS = 'Checkins';
var ABA_EQUIPE   = 'Equipe';

var CAB_CRIANCAS = [
  'ID', 'Nome completo da criança', 'Nascimento', 'Idade', 'Sexo', 'Sala',
  'Responsável', 'Telefone / WhatsApp', 'Necessidade / alergia',
  'Autorizados a buscar', 'Mãe', 'Pai', 'Apelido', 'Bairro',
  'Cadastrado em', 'Ativo', 'Uso de imagem'
];

var CAB_CHECKINS = [
  'Carimbo de data/hora', 'ID da criança', 'Nome', 'Sala', 'Código',
  'Entrada', 'Saída', 'Culto', 'Observação do voluntário', 'Registrado por',
  'WhatsApp do dia'
];

var CAB_EQUIPE = ['Nome', 'Sala(s)', 'Função'];

/* Faixas etárias. A sala é sempre CALCULADA pela data de nascimento. */
var SALAS = [
  { nome: 'Kids',     min: 3,  max: 6,  cor: '#F6C600', idade: '3 a 6 anos' },
  { nome: 'Juniores', min: 7,  max: 9,  cor: '#F25940', idade: '7 a 9 anos' },
  { nome: 'Link',     min: 10, max: 13, cor: '#3753D2', idade: '10 a 13 anos' }
];

var OPCOES_SEXO = ['Feminino', 'Masculino'];

var ALFABETO_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem I, O, 0, 1

/* Cultos que TEM Kids. O Legacy (sabado) nao tem, por isso nao entra --
   um culto de sabado cai em "Outro". */
var CULTOS = ['Culto Fé', 'Família Manhã', 'Família Noite', 'Outro'];

var ABA_PRESENCAS = 'Presencas';
var ABA_AULAS = 'Aulas';

var CAB_AULAS = ['Data', 'Dia da semana', 'Culto', 'Sala', 'Voluntário', 'Registrado em'];

var CAB_PRESENCAS = [
  'Data', 'Dia da semana', 'Culto', 'Sala', 'Criança',
  'Entrada', 'Saída', 'Observação?', 'Observação', 'Responsável', 'WhatsApp do dia',
  'Voluntários na aula'
];


/* ==========================================================
 * PREPARAR — rodar uma vez
 * ========================================================== */
function preparar() {
  var ss = planilha();
  garantirAba(ABA_CRIANCAS, CAB_CRIANCAS);
  garantirAba(ABA_CHECKINS, CAB_CHECKINS);
  garantirColuna(ABA_CHECKINS, 'WhatsApp do dia');
  garantirAba(ABA_PRESENCAS, CAB_PRESENCAS);
  garantirAba(ABA_AULAS, CAB_AULAS);
  garantirColuna(ABA_CRIANCAS, 'Uso de imagem');
  garantirColuna(ABA_PRESENCAS, 'Voluntários na aula');
  garantirAba(ABA_EQUIPE, CAB_EQUIPE);

  return 'Planilha pronta.\n\nAbas: ' +
    ss.getSheets().map(function (a) { return a.getName(); }).join(', ') +
    '\n\nAgora publique: Implantar > Nova implantação > App da Web > ' +
    'Executar como "eu" > Acesso "qualquer pessoa" > Implantar.';
}


/* ==========================================================
 * ROTEAMENTO
 * ========================================================== */
function doGet(e) {
  var acao = (e && e.parameter && e.parameter.api) || '';
  var saida;

  try {
    saida = rotear(acao, e.parameter || {});
  } catch (err) {
    saida = { erro: err && err.message ? err.message : String(err) };
  }

  return ContentService
    .createTextOutput(JSON.stringify(saida))
    .setMimeType(ContentService.MimeType.JSON);
}


function rotear(acao, p) {
  switch (acao) {
    case 'salas':    return { salas: SALAS, sexos: OPCOES_SEXO };
    case 'cultos':   return { cultos: CULTOS, sugerido: cultoSugerido() };
    case 'presencas': return atualizarPresencas();
    case 'aula':     return gravarAula(p);
    case 'aulaHoje': return lerAulaDeHoje(p);
    case 'equipe':   return lerEquipe();
    case 'buscar':   return buscarPorTelefone(p.telefone);
    case 'nomes':    return buscarPorNome(p);
    case 'cadastrar': return cadastrar(p);
    case 'checkin':  return fazerCheckin(p);
    case 'checkout': return fazerCheckout(p);
    case 'saida':    return marcarSaida(p);
    case 'sala':     return listaDaSala(p);
    case 'observacao': return gravarObservacao(p);
    case 'dia':      return resumoDoDia();
    case 'preparar': return { ok: true, msg: preparar() };
    default:         return { erro: 'Ação desconhecida: ' + acao };
  }
}


/* ==========================================================
 * PLANILHA
 * ========================================================== */
function planilha() {
  // Usa SEMPRE a planilha do Kids pelo ID.
  // Nao usar getActiveSpreadsheet(): ele devolve a planilha vinculada ao
  // projeto, que pode ser outra (uma em branco), e o motor le em silencio
  // uma base vazia.
  return SpreadsheetApp.openById(ID_PLANILHA);
}

function garantirAba(nome, cabecalho) {
  var ss = planilha();
  var aba = ss.getSheetByName(nome);
  if (!aba) aba = ss.insertSheet(nome);
  if (aba.getLastRow() === 0 && cabecalho && cabecalho.length) {
    aba.getRange(1, 1, 1, cabecalho.length).setValues([cabecalho]);
    aba.getRange(1, 1, 1, cabecalho.length).setFontWeight('bold');
    aba.setFrozenRows(1);
  }
  return aba;
}

// acrescenta uma coluna no fim da aba se ela ainda nao existir
function garantirColuna(nomeAba, titulo) {
  var aba = planilha().getSheetByName(nomeAba);
  if (!aba || aba.getLastRow() === 0) return;
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  if (acharColuna(cab, [titulo]) >= 0) return;
  aba.getRange(1, cab.length + 1).setValue(titulo).setFontWeight('bold');
}


/* ==========================================================
 * CULTOS E PRESENÇAS
 * ========================================================== */

/* ==========================================================
 * QUEM ESTÁ NA AULA
 * O voluntário marca quem está com ele na sala naquele culto.
 * Isso vai para a aba Aulas e também para a coluna
 * "Voluntários na aula" da aba Presencas.
 * ========================================================== */

function lerAulas() {
  var aba = planilha().getSheetByName(ABA_AULAS);
  if (!aba || aba.getLastRow() < 2) return [];
  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cData = acharColuna(cab, ['data']);
  var cCulto = acharColuna(cab, ['culto']);
  var cSala = acharColuna(cab, ['sala']);
  var cVol = acharColuna(cab, ['voluntario']);
  var out = [];
  for (var i = 1; i < dados.length; i++) {
    var l = dados[i];
    var vol = String(l[cVol] || '').trim();
    if (!vol) continue;
    out.push({
      linha: i + 1,
      data: String(l[cData] || '').trim(),
      culto: String(l[cCulto] || '').trim(),
      sala: String(l[cSala] || '').trim(),
      voluntario: vol
    });
  }
  return out;
}

function hojeTxt() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy');
}

/* Grava (ou corrige) a lista de quem está na aula.
 * p.sala, p.culto, p.voluntarios = "Evelyn; Gabriel"
 */
function gravarAula(p) {
  var sala = String(p.sala || '').trim();
  if (!sala) throw new Error('Escolha a sala.');

  var culto = String(p.culto || cultoIcando()).trim() || 'Outro';
  var dia = hojeTxt();

  var nomes = String(p.voluntarios || '')
    .split(/[;,]/)
    .map(function (n) { return n.trim(); })
    .filter(function (n) { return !!n; });

  var aba = garantirAba(ABA_AULAS, CAB_AULAS);
  var dados = aba.getDataRange().getValues();

  // apaga as linhas de hoje para esta sala/culto e regrava
  for (var i = dados.length - 1; i >= 1; i--) {
    if (String(dados[i][0] || '').trim() !== dia) continue;
    if (String(dados[i][2] || '').trim() !== culto) continue;
    if (String(dados[i][3] || '').trim() !== sala) continue;
    aba.deleteRow(i + 1);
  }

  nomes.forEach(function (n) {
    aba.appendRow([dia, DIAS_SEMANA[new Date().getDay()], culto, sala, n, new Date()]);
  });

  atualizarPresencas();

  return { ok: true, sala: sala, culto: culto, voluntarios: nomes };
}

/* Quem já foi marcado hoje nesta sala/culto */
function lerAulaDeHoje(p) {
  var sala = String(p.sala || '').trim();
  var culto = String(p.culto || cultoIcando()).trim() || 'Outro';
  var dia = hojeTxt();

  var nomes = lerAulas()
    .filter(function (a) {
      return a.data === dia && a.sala === sala && a.culto === culto;
    })
    .map(function (a) { return a.voluntario; });

  return { sala: sala, culto: culto, data: dia, voluntarios: nomes };
}

// culto sugerido, usado quando o site não manda nenhum
function cultoIcando() {
  return cultoSugerido();
}


// Culto que a data/hora de agora sugere. O pai confirma ou troca na tela.
function cultoSugerido() {
  var d = new Date();
  var dia = d.getDay();
  var h = d.getHours();
  if (dia === 0) return h < 13 ? 'Família Manhã' : 'Família Noite';
  if (dia === 3) return 'Culto Fé';
  return 'Outro';
}

var DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

/* Regrava a aba Presencas a partir dos Checkins.
 * Uma linha por criança em cada culto: data, dia, culto, sala,
 * entrada, saída, se teve observação e qual, responsável e WhatsApp do dia.
 * Roda sozinha a cada check-in; também pode ser chamada por ?api=presencas.
 */
function atualizarPresencas() {
  var aba = garantirAba(ABA_PRESENCAS, CAB_PRESENCAS);

  var cks = planilha().getSheetByName(ABA_CHECKINS);
  if (!cks || cks.getLastRow() < 2) {
    aba.getRange(2, 1, Math.max(aba.getLastRow(), 2), CAB_PRESENCAS.length).clearContent();
    return { ok: true, linhas: 0 };
  }

  var cadastro = {};
  lerCriancas().forEach(function (c) { cadastro[c.id] = c; });

  var dados = cks.getDataRange().getValues();
  var cab = dados[0];
  var cId = acharColuna(cab, ['id da crianca', 'id']);
  var cNome = acharColuna(cab, ['nome']);
  var cSala = acharColuna(cab, ['sala']);
  var cEnt = acharColuna(cab, ['entrada']);
  var cSai = acharColuna(cab, ['saida']);
  var cCulto = acharColuna(cab, ['culto']);
  var cObs = acharColuna(cab, ['observacao']);
  var cTelDia = acharColuna(cab, ['whatsapp do dia', 'telefone do dia']);

  // quem estava na aula, por data|culto|sala
  var aulas = {};
  lerAulas().forEach(function (a) {
    var k = a.data + '|' + a.culto + '|' + a.sala;
    if (!aulas[k]) aulas[k] = [];
    aulas[k].push(a.voluntario);
  });

  var linhas = [];
  for (var i = 1; i < dados.length; i++) {
    var l = dados[i];
    var ent = l[cEnt];
    if (!(ent instanceof Date)) continue;
    var nome = String(l[cNome] || '').trim();
    if (!nome) continue;

    var id = String(l[cId] || '').trim();
    var k = cadastro[id] || {};
    var sai = l[cSai];
    var obs = cObs >= 0 ? String(l[cObs] || '').trim() : '';
    var doDia = cTelDia >= 0 ? soDigitos(l[cTelDia]) : '';

    linhas.push([
      Utilities.formatDate(ent, Session.getScriptTimeZone(), 'dd/MM/yyyy'),
      DIAS_SEMANA[new Date(ent).getDay()],
      String(l[cCulto] || 'Outro').trim() || 'Outro',
      String(l[cSala] || '').trim(),
      nome,
      Utilities.formatDate(ent, Session.getScriptTimeZone(), 'HH:mm'),
      sai instanceof Date ? Utilities.formatDate(sai, Session.getScriptTimeZone(), 'HH:mm') : '',
      obs ? 'Sim' : 'Não',
      obs,
      k.responsavel || '',
      doDia || soDigitos(k.telefone),
      (function () {
        var dt = Utilities.formatDate(ent, Session.getScriptTimeZone(), 'dd/MM/yyyy');
        var cu = String(l[cCulto] || 'Outro').trim() || 'Outro';
        var sa = String(l[cSala] || '').trim();
        var quem = aulas[dt + '|' + cu + '|' + sa] || [];
        return quem.join(', ');
      })()
    ]);
  }

  // mais recente primeiro
  linhas.sort(function (a, b) {
    var da = a[0].split('/').reverse().join('') + a[5];
    var db = b[0].split('/').reverse().join('') + b[5];
    return db < da ? -1 : db > da ? 1 : 0;
  });

  aba.getRange(2, 1, Math.max(aba.getLastRow(), 2), CAB_PRESENCAS.length).clearContent();
  if (linhas.length) {
    aba.getRange(2, 1, linhas.length, CAB_PRESENCAS.length).setValues(linhas);
  }
  return { ok: true, linhas: linhas.length };
}

/* Resumo para o site: por culto + data, quais salas e quantas crianças. */
function resumoPorCulto(p) {
  var dias = parseInt(p.dias, 10);
  if (isNaN(dias) || dias <= 0) dias = 30;

  var limite = new Date();
  limite.setDate(limite.getDate() - dias);
  limite.setHours(0, 0, 0, 0);

  var cks = planilha().getSheetByName(ABA_CHECKINS);
  if (!cks || cks.getLastRow() < 2) return { grupos: [] };

  var dados = cks.getDataRange().getValues();
  var cab = dados[0];
  var cId = acharColuna(cab, ['id da crianca', 'id']);
  var cNome = acharColuna(cab, ['nome']);
  var cSala = acharColuna(cab, ['sala']);
  var cEnt = acharColuna(cab, ['entrada']);
  var cSai = acharColuna(cab, ['saida']);
  var cCulto = acharColuna(cab, ['culto']);
  var cObs = acharColuna(cab, ['observacao']);

  var mapa = {};
  for (var i = 1; i < dados.length; i++) {
    var l = dados[i];
    var ent = l[cEnt];
    if (!(ent instanceof Date)) continue;
    if (ent < limite) continue;

    var diaTxt = Utilities.formatDate(ent, Session.getScriptTimeZone(), 'dd/MM/yyyy');
    var culto = String(l[cCulto] || 'Outro').trim() || 'Outro';
    var sala = String(l[cSala] || '').trim();
    var chave = diaTxt + '|' + culto;

    if (!mapa[chave]) {
      mapa[chave] = {
        data: diaTxt,
        diaSemana: DIAS_SEMANA[new Date(ent).getDay()],
        culto: culto,
        total: 0,
        porSala: {},
        criancas: []
      };
    }
    var g = mapa[chave];
    var obs = cObs >= 0 ? String(l[cObs] || '').trim() : '';
    g.total++;
    g.porSala[sala] = (g.porSala[sala] || 0) + 1;
    g.criancas.push({
      nome: String(l[cNome] || '').trim(),
      sala: sala,
      entrada: Utilities.formatDate(ent, Session.getScriptTimeZone(), 'HH:mm'),
      saida: l[cSai] instanceof Date
        ? Utilities.formatDate(l[cSai], Session.getScriptTimeZone(), 'HH:mm') : '',
      observacao: obs
    });
  }

  var grupos = [];
  Object.keys(mapa).forEach(function (k) { grupos.push(mapa[k]); });
  grupos.sort(function (a, b) {
    var da = a.data.split('/').reverse().join('') + a.culto;
    var db = b.data.split('/').reverse().join('') + b.culto;
    return db < da ? -1 : db > da ? 1 : 0;
  });

  return { grupos: grupos };
}

function normalizar(t) {
  return String(t == null ? '' : t)
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function acharColuna(cabecalhos, termos) {
  var norm = cabecalhos.map(normalizar);
  for (var i = 0; i < norm.length; i++) {
    for (var j = 0; j < termos.length; j++) {
      if (norm[i] === normalizar(termos[j])) return i;
    }
  }
  for (var i2 = 0; i2 < norm.length; i2++) {
    for (var j2 = 0; j2 < termos.length; j2++) {
      if (norm[i2].indexOf(normalizar(termos[j2])) !== -1) return i2;
    }
  }
  return -1;
}


/* ==========================================================
 * REGRAS
 * ========================================================== */
function idadeEm(nascimento, ref) {
  var n = new Date(nascimento);
  if (isNaN(n.getTime())) return null;
  var r = ref || new Date();
  var anos = r.getFullYear() - n.getFullYear();
  var m = r.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && r.getDate() < n.getDate())) anos--;
  return anos >= 0 ? anos : null;
}

function salaDaIdade(idade) {
  if (idade === null || idade === undefined) return '';
  for (var i = 0; i < SALAS.length; i++) {
    if (idade >= SALAS[i].min && idade <= SALAS[i].max) return SALAS[i].nome;
  }
  if (idade < SALAS[0].min) return 'Abaixo de 3 anos';
  return 'Acima de 13 anos';
}

function listaDeSalas() {
  return SALAS.map(function (s) {
    return { nome: s.nome, cor: s.cor, idade: s.idade };
  });
}

// so as salas que tem alguem escalado (na ordem natural: Berçário..Link)
function salasAtivas(salas) {
  return SALAS
    .map(function (s) { return s.nome; })
    .filter(function (n) { return salas.indexOf(n) !== -1; });
}

function codigoUnico(dia) {
  var usados = {};
  var aba = planilha().getSheetByName(ABA_CHECKINS);
  if (aba && aba.getLastRow() > 1) {
    var dados = aba.getDataRange().getValues();
    var cab = dados[0];
    var cCod = acharColuna(cab, ['codigo']);
    var cEnt = acharColuna(cab, ['entrada']);
    for (var i = 1; i < dados.length; i++) {
      var ent = dados[i][cEnt];
      if (!(ent instanceof Date)) continue;
      if (mesmoDia(ent, dia)) usados[String(dados[i][cCod] || '').toUpperCase()] = true;
    }
  }
  for (var t = 0; t < 60; t++) {
    var c = '';
    for (var k = 0; k < 3; k++) {
      c += ALFABETO_CODIGO.charAt(Math.floor(Math.random() * ALFABETO_CODIGO.length));
    }
    if (!usados[c]) return c;
  }
  return 'X' + Math.floor(Math.random() * 90 + 10);
}

function mesmoDia(a, b) {
  return a.getFullYear() === b.getFullYear() &&
         a.getMonth() === b.getMonth() &&
         a.getDate() === b.getDate();
}

function soDigitos(t) {
  return String(t || '').replace(/\D/g, '');
}


/* ==========================================================
 * CRIANÇAS
 * ========================================================== */
function lerCriancas() {
  var aba = planilha().getSheetByName(ABA_CRIANCAS);
  if (!aba || aba.getLastRow() < 2) return [];

  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cId = acharColuna(cab, ['id']);
  var cNome = acharColuna(cab, ['nome']);
  var cNasc = acharColuna(cab, ['nascimento']);
  var cIdade = acharColuna(cab, ['idade']);
  var cSexo = acharColuna(cab, ['sexo']);
  var cSala = acharColuna(cab, ['sala']);
  var cResp = acharColuna(cab, ['responsavel']);
  var cTel = acharColuna(cab, ['telefone', 'whatsapp']);
  var cNec = acharColuna(cab, ['necessidade', 'alergia']);
  var cAtivo = acharColuna(cab, ['ativo']);

  var hoje = new Date();
  var out = [];
  for (var i = 1; i < dados.length; i++) {
    var l = dados[i];
    var nome = String(l[cNome] || '').trim();
    if (!nome) continue;

    var nasc = l[cNasc] instanceof Date ? l[cNasc] : new Date(String(l[cNasc] || ''));
    if (isNaN(nasc.getTime())) nasc = null;
    var idade = nasc ? idadeEm(nasc, hoje) : null;

    out.push({
      linha: i + 1,
      id: String(l[cId] || '').trim(),
      nome: nome,
      nascimento: nasc,
      nascimentoTxt: nasc
        ? Utilities.formatDate(nasc, Session.getScriptTimeZone(), 'dd/MM/yyyy') : '',
      idade: idade,
      sexo: cSexo >= 0 ? String(l[cSexo] || '') : '',
      sala: cSala >= 0 && String(l[cSala] || '').trim()
        ? String(l[cSala]).trim() : salaDaIdade(idade),
      responsavel: cResp >= 0 ? String(l[cResp] || '') : '',
      telefone: cTel >= 0 ? String(l[cTel] || '') : '',
      necessidade: cNec >= 0 ? String(l[cNec] || '') : '',
      ativo: cAtivo >= 0 ? String(l[cAtivo] || '').toLowerCase() !== 'nao' : true
    });
  }
  return out;
}


function buscarPorTelefone(telefone) {
  var alvo = soDigitos(telefone);
  if (alvo.length < 10) throw new Error('Informe o WhatsApp com DDD.');

  var todas = lerCriancas().filter(function (c) {
    return c.ativo && soDigitos(c.telefone) === alvo;
  });

  if (!todas.length) return { encontrou: false, criancas: [] };

  return {
    encontrou: true,
    responsavel: todas[0].responsavel,
    criancas: todas.map(function (c) { return comStatusDoDia(c); })
  };
}



/* ==========================================================
 * BUSCA POR NOME (o pai escolhe a criança na lista)
 * Devolve só o necessário para ele reconhecer o filho:
 * nome, sala e idade. Nada de telefone nem CPF de outra família.
 * ========================================================== */
function buscarPorNome(p) {
  var q = normalizar(p.q || '');
  if (q.length < 2) return { pessoas: [] };

  var todas = lerCriancas().filter(function (c) { return c.ativo; });

  var achadas = todas.filter(function (c) {
    return normalizar(c.nome).indexOf(q) !== -1;
  });

  // se veio nome + sobrenome, tenta casar as duas palavras em qualquer ordem
  if (!achadas.length && q.indexOf(' ') !== -1) {
    var partes = q.split(' ').filter(function (x) { return x.length > 1; });
    achadas = todas.filter(function (c) {
      var n = normalizar(c.nome);
      return partes.every(function (t) { return n.indexOf(t) !== -1; });
    });
  }

  achadas.sort(function (a, b) { return a.nome < b.nome ? -1 : 1; });

  return {
    pessoas: achadas.slice(0, 15).map(function (c) {
      return { id: c.id, nome: c.nome, sala: c.sala, idade: c.idade };
    })
  };
}

function cadastrar(p) {
  var filhos = [];
  try {
    filhos = JSON.parse(p.filhos || '[]');
  } catch (e) {
    throw new Error('Não consegui ler os dados das crianças.');
  }
  if (!filhos.length) throw new Error('Cadastre pelo menos uma criança.');

  var tel = soDigitos(p.telefone);
  if (tel.length < 10) throw new Error('Informe o WhatsApp com DDD.');
  var resp = String(p.responsavel || '').trim();
  if (!resp) throw new Error('Informe o nome do responsável.');

  var aba = garantirAba(ABA_CRIANCAS, CAB_CRIANCAS);
  var existentes = lerCriancas();
  var proximo = 1;
  existentes.forEach(function (c) {
    var n = parseInt(String(c.id || '').replace(/\D/g, ''), 10);
    if (!isNaN(n) && n >= proximo) proximo = n + 1;
  });

  var criados = [];
  for (var i = 0; i < filhos.length; i++) {
    var f = filhos[i];
    var nome = String(f.nome || '').trim();
    if (!nome) throw new Error('Toda criança precisa de nome completo.');

    var nasc = new Date(String(f.nascimento || ''));
    if (isNaN(nasc.getTime())) throw new Error('Informe a data de nascimento de ' + nome + '.');

    var idade = idadeEm(nasc, new Date());
    if (idade === null) throw new Error('Data de nascimento inválida para ' + nome + '.');

    var imagem = String(f.imagem || '').trim();
    if (!imagem) {
      throw new Error('Informe se autoriza o uso da imagem de ' + nome + '.');
    }

    var id = 'K' + pad(proximo++, 4);
    var sala = salaDaIdade(idade);

    // monta a linha pelo NOME da coluna, para não desalinhar se a
    // planilha ganhar colunas novas
    var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
    var linha = [];
    for (var c = 0; c < cab.length; c++) linha.push('');

    function poe(termos, valor) {
      var col = acharColuna(cab, termos);
      if (col >= 0) linha[col] = valor;
    }
    poe(['id'], id);
    poe(['nome'], nome);
    poe(['nascimento'], nasc);
    poe(['idade'], idade);
    poe(['sexo'], String(f.sexo || ''));
    poe(['sala'], sala);
    poe(['responsavel'], resp);
    poe(['telefone', 'whatsapp'], tel);
    poe(['necessidade', 'alergia'], String(f.necessidade || ''));
    poe(['autorizados'], String(f.autorizados || ''));
    poe(['mae'], String(f.mae || ''));
    poe(['pai'], String(f.pai || ''));
    poe(['apelido'], String(f.apelido || ''));
    poe(['bairro'], String(f.bairro || ''));
    poe(['cadastrado'], new Date());
    poe(['ativo'], 'Sim');
    poe(['uso de imagem', 'imagem'], String(f.imagem || ''));

    aba.appendRow(linha);
    criados.push({ id: id, nome: nome, sala: sala, idade: idade });
  }

  return { ok: true, criados: criados };
}

function pad(n, largura) {
  var s = String(n);
  while (s.length < largura) s = '0' + s;
  return s;
}


/* ==========================================================
 * CHECK-IN / CHECK-OUT
 * ========================================================== */
function lerCheckinsDoDia(dia) {
  var aba = planilha().getSheetByName(ABA_CHECKINS);
  if (!aba || aba.getLastRow() < 2) return [];

  var ref = dia || new Date();
  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cId = acharColuna(cab, ['id da crianca', 'id']);
  var cNome = acharColuna(cab, ['nome']);
  var cSala = acharColuna(cab, ['sala']);
  var cCod = acharColuna(cab, ['codigo']);
  var cEnt = acharColuna(cab, ['entrada']);
  var cSai = acharColuna(cab, ['saida']);
  var cObs = acharColuna(cab, ['observacao']);
  var cTelDia = acharColuna(cab, ['whatsapp do dia', 'telefone do dia']);
  var cCulto = acharColuna(cab, ['culto']);

  var out = [];
  for (var i = 1; i < dados.length; i++) {
    var l = dados[i];
    var ent = l[cEnt];
    if (!(ent instanceof Date) || !mesmoDia(ent, ref)) continue;
    var sai = l[cSai];
    out.push({
      linha: i + 1,
      id: String(l[cId] || '').trim(),
      nome: String(l[cNome] || '').trim(),
      sala: String(l[cSala] || '').trim(),
      codigo: String(l[cCod] || '').trim(),
      entrada: Utilities.formatDate(ent, Session.getScriptTimeZone(), 'HH:mm'),
      saida: sai instanceof Date
        ? Utilities.formatDate(sai, Session.getScriptTimeZone(), 'HH:mm') : '',
      observacao: cObs >= 0 ? String(l[cObs] || '') : '',
      telefoneDia: cTelDia >= 0 ? soDigitos(l[cTelDia]) : '',
      culto: cCulto >= 0 ? String(l[cCulto] || '').trim() : ''
    });
  }
  return out;
}


function comStatusDoDia(crianca) {
  var hoje = lerCheckinsDoDia(new Date());
  var meu = null;
  for (var i = 0; i < hoje.length; i++) {
    if (hoje[i].id === crianca.id) meu = hoje[i];
  }
  return {
    id: crianca.id,
    nome: crianca.nome,
    sala: crianca.sala,
    idade: crianca.idade,
    necessidade: crianca.necessidade,
    responsavel: crianca.responsavel,
    telefone: crianca.telefone,               // do cadastro
    telefoneDia: meu ? (meu.telefoneDia || '') : '',  // o informado no dia
    presente: !!meu,
    codigo: meu ? meu.codigo : '',
    entrada: meu ? meu.entrada : '',
    saida: meu ? meu.saida : '',
    observacao: meu ? meu.observacao : ''
  };
}


function fazerCheckin(p) {
  var id = String(p.id || '').trim();
  if (!id) throw new Error('Escolha a criança.');

  // O WhatsApp é OBRIGATÓRIO no check-in: se acontecer algo com a criança
  // naquele culto, é este numero que tem de funcionar -- nao o do cadastro,
  // que pode estar velho ou ser de outra pessoa.
  var telDia = soDigitos(p.telefone);
  if (telDia.length < 10) {
    throw new Error('Informe o seu WhatsApp para fazer o check-in.');
  }

  var crianca = null;
  var todas = lerCriancas();
  for (var i = 0; i < todas.length; i++) {
    if (todas[i].id === id) crianca = todas[i];
  }
  if (!crianca) throw new Error('Criança não encontrada.');

  var hoje = lerCheckinsDoDia(new Date());
  for (var j = 0; j < hoje.length; j++) {
    if (hoje[j].id === id) {
      return {
        ok: true, jaEstava: true, id: crianca.id, codigo: hoje[j].codigo,
        sala: hoje[j].sala, nome: crianca.nome,
        telefoneDia: hoje[j].telefoneDia || ''
      };
    }
  }

  var codigo = codigoUnico(new Date());
  var aba = garantirAba(ABA_CHECKINS, CAB_CHECKINS);
  var agora = new Date();
  var linhaNova = [];
  var cabNova = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  for (var c0 = 0; c0 < cabNova.length; c0++) linhaNova.push('');

  function poeCk(termos, valor) {
    var col = acharColuna(cabNova, termos);
    if (col >= 0) linhaNova[col] = valor;
  }
  poeCk(['carimbo'], agora);
  poeCk(['id da crianca', 'id'], crianca.id);
  poeCk(['nome'], crianca.nome);
  poeCk(['sala'], crianca.sala);
  poeCk(['codigo'], codigo);
  poeCk(['entrada'], agora);
  poeCk(['saida'], '');
  poeCk(['culto'], String(p.culto || ''));
  poeCk(['observacao'], '');
  poeCk(['registrado por'], String(p.quem || ''));
  poeCk(['whatsapp do dia', 'telefone do dia'], telDia);

  aba.appendRow(linhaNova);

  // formata as colunas de horario na linha recem-criada
  var linha = aba.getLastRow();
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  var cEnt = acharColuna(cab, ['entrada']);
  if (cEnt >= 0) aba.getRange(linha, cEnt + 1).setNumberFormat('HH:mm');

  atualizarPresencas();

  return { ok: true, id: crianca.id, codigo: codigo, sala: crianca.sala, nome: crianca.nome };
}


function fazerCheckout(p) {
  var id = String(p.id || '').trim();
  if (!id) throw new Error('Escolha a criança.');

  var aba = planilha().getSheetByName(ABA_CHECKINS);
  if (!aba || aba.getLastRow() < 2) throw new Error('Nenhum check-in hoje.');

  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cId = acharColuna(cab, ['id da crianca', 'id']);
  var cEnt = acharColuna(cab, ['entrada']);
  var cSai = acharColuna(cab, ['saida']);

  var achou = false;
  var agora = new Date();
  for (var i = dados.length - 1; i >= 1; i--) {
    var ent = dados[i][cEnt];
    if (!(ent instanceof Date) || !mesmoDia(ent, agora)) continue;
    if (String(dados[i][cId] || '').trim() !== id) continue;
    if (dados[i][cSai] instanceof Date) continue;
    var celula = aba.getRange(i + 1, cSai + 1);
    celula.setValue(agora);
    celula.setNumberFormat('HH:mm');
    achou = true;
    break;
  }

  if (!achou) throw new Error('Esta criança não está com check-in aberto hoje.');

  atualizarPresencas();

  return {
    ok: true,
    hora: Utilities.formatDate(agora, Session.getScriptTimeZone(), 'HH:mm')
  };
}


/** Saída marcada pelo voluntário, para quem não tem o celular na mão. */
function marcarSaida(p) {
  var r = fazerCheckout(p);
  return { ok: true, hora: r.hora, porVoluntario: true };
}


/* ==========================================================
 * VOLUNTÁRIO
 * ========================================================== */
function listaDaSala(p) {
  var sala = String(p.sala || '').trim();
  if (!sala) throw new Error('Escolha a sala.');

  var culto = String(p.culto || '').trim();
  var hoje = lerCheckinsDoDia(new Date());
  var daSala = hoje.filter(function (c) {
    if (c.sala !== sala) return false;
    if (culto && c.culto && c.culto !== culto) return false;
    return true;
  });

  // traz o WhatsApp do pai para o voluntario poder acionar na hora.
  // Preferencia: o numero informado NO DIA do check-in.
  // Se nao houver (ficha antiga), cai no numero do cadastro.
  var cadastro = {};
  lerCriancas().forEach(function (c) { cadastro[c.id] = c; });

  daSala = daSala.map(function (c) {
    var k = cadastro[c.id] || {};
    var doDia = soDigitos(c.telefoneDia);
    var doCad = soDigitos(k.telefone);
    return {
      linha: c.linha,
      id: c.id,
      nome: c.nome,
      sala: c.sala,
      codigo: c.codigo,
      entrada: c.entrada,
      saida: c.saida,
      observacao: c.observacao,
      responsavel: k.responsavel || '',
      idade: k.idade,
      necessidade: k.necessidade || '',
      telefone: doDia || doCad,
      telefoneDoCadastro: doCad,
      telefoneDoDia: doDia,
      telefoneAtualizado: !!(doDia && doDia !== doCad)
    };
  });

  var presentes = 0;
  daSala.forEach(function (c) { if (!c.saida) presentes++; });

  return {
    sala: sala,
    culto: culto,
    data: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy'),
    total: daSala.length,
    presentes: presentes,
    criancas: daSala
  };
}


function gravarObservacao(p) {
  var id = String(p.id || '').trim();
  var texto = String(p.observacao || '').trim();
  if (!id) throw new Error('Escolha a criança.');

  var aba = planilha().getSheetByName(ABA_CHECKINS);
  if (!aba || aba.getLastRow() < 2) throw new Error('Nenhum check-in hoje.');

  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cId = acharColuna(cab, ['id da crianca', 'id']);
  var cEnt = acharColuna(cab, ['entrada']);
  var cObs = acharColuna(cab, ['observacao']);
  var cTelDia = acharColuna(cab, ['whatsapp do dia', 'telefone do dia']);
  var cCulto = acharColuna(cab, ['culto']);
  var agora = new Date();

  for (var i = dados.length - 1; i >= 1; i--) {
    var ent = dados[i][cEnt];
    if (!(ent instanceof Date) || !mesmoDia(ent, agora)) continue;
    if (String(dados[i][cId] || '').trim() !== id) continue;
    aba.getRange(i + 1, cObs + 1).setValue(texto);
    return { ok: true };
  }
  throw new Error('Esta criança não tem check-in hoje.');
}


function resumoDoDia() {
  var hoje = lerCheckinsDoDia(new Date());
  var porSala = {};
  SALAS.forEach(function (s) { porSala[s.nome] = 0; });
  var presentes = 0;

  hoje.forEach(function (c) {
    porSala[c.sala] = (porSala[c.sala] || 0) + 1;
    if (!c.saida) presentes++;
  });

  return {
    data: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy'),
    total: hoje.length,
    presentes: presentes,
    sairam: hoje.length - presentes,
    porSala: porSala
  };
}


function lerEquipe() {
  var aba = planilha().getSheetByName(ABA_EQUIPE);
  if (!aba || aba.getLastRow() < 2) return [];
  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cNome = acharColuna(cab, ['nome']);
  var cSala = acharColuna(cab, ['sala']);
  var cFunc = acharColuna(cab, ['funcao']);
  var out = [];
  for (var i = 1; i < dados.length; i++) {
    var nome = String(dados[i][cNome] || '').trim();
    if (!nome) continue;
    var salasTxt = cSala >= 0 ? String(dados[i][cSala] || '').trim() : '';
    var salas = [];
    SALAS.forEach(function (s) {
      if (salasTxt.indexOf(s.nome) !== -1) salas.push(s.nome);
    });
    out.push({
      nome: nome,
      salas: salasAtivas(salas),
      funcao: cFunc >= 0 ? String(dados[i][cFunc] || '').trim() : ''
    });
  }
  return { pessoas: out, salas: listaDeSalas() };
}
