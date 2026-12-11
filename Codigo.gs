/*************************************************************
 * LAGOINHA KIDS — Cadastro familiar, check-in e check-out
 * -----------------------------------------------------------
 * Lagoinha Três Corações · Ministério Kids
 *
 * DOIS SITES, UM MOTOR:
 *   index.html  -> PAIS (cadastro, check-in, check-out, área da família)
 *   sala.html   -> VOLUNTÁRIOS (chamada da sala, observação)
 *
 * API (JSON): ?api=...
 *   base:      salas | cultos | equipe
 *   família:   entrar | entrarCodigo | familia | atualizarFamilia
 *              | adicionarCrianca | atualizarCrianca | desativarCrianca
 *              | autorizados | salvarAutorizado | excluirAutorizado
 *              | imagem
 *   culto:     checkin | checkinVarias | checkout | dia | presencas
 *   visitante: cadastrar
 *   voluntário: sala | observacao | saida | aula | aulaHoje
 *
 * O CÓDIGO DE 3 CARACTERES É PERMANENTE POR CRIANÇA.
 * Nunca muda entre cultos. Nunca se repete.
 *************************************************************/

var ID_PLANILHA = '1nHgivmkjZGlxKprHb6PTVrA988MG-HFZmJ8FlY6bsZE';

var ABA_FAMILIAS   = 'Familias';
var ABA_CRIANCAS   = 'Criancas';
var ABA_AUTORIZADOS = 'Autorizados';
var ABA_CHECKINS   = 'Checkins';
var ABA_EQUIPE     = 'Equipe';
var ABA_PRESENCAS  = 'Presencas';
var ABA_AULAS      = 'Aulas';
var ABA_FOTOS      = 'Fotos';
var ABA_SALAS      = 'Salas';
var ABA_CULTOS     = 'Cultos';
var ABA_OBSERVACOES = 'Observacoes';
var ABA_CHAMADOS   = 'Chamados';

var CAB_FOTOS = ['ID da criança', 'Foto', 'Atualizado em'];

var CAB_SALAS = ['Sala', 'Idade mínima', 'Idade máxima', 'Faixa etária', 'Cor'];

var CAB_CULTOS = ['Culto', 'Dias', 'Das', 'Até'];

/* Histórico de observações: uma linha por observação, vinculada ao
 * culto e a quem registrou. É o que a área dos voluntários vai ler
 * na segunda etapa — o cadastro não precisa mudar.
 */
var CAB_OBSERVACOES = [
  'Data', 'Culto', 'Sala', 'ID da criança', 'Criança',
  'Observação', 'Registrado por', 'Registrado em'
];

/* Chamado do voluntário ao responsável: quando alguém precisa descer
 * até a sala (banheiro, choro, mal-estar). Registra quem chamou,
 * por quê, quando o pai assumiu e o que ele respondeu.
 */
var CAB_CHAMADOS = [
  'Data', 'Culto', 'Sala', 'ID da criança', 'Criança',
  'Motivo', 'Chamado por', 'Chamado em',
  'Pai avisou que está indo', 'Aviso em',
  'Resposta do responsável', 'Respondido em',
  'Atendido (minutos)', 'Situação'
];

var CAB_FAMILIAS = [
  'ID', 'Responsável', 'Telefone', 'E-mail', 'Parentesco',
  'Ciência de contato', 'Primeira visita', 'Última visita', 'Visitas',
  'Visitante', 'Consentimento LGPD', 'Ativo'
];

var CAB_CRIANCAS = [
  'ID', 'Código', 'Nome completo', 'Nascimento', 'Idade', 'Sexo', 'Sala',
  'Família', 'Responsável', 'Telefone',
  'Alergia', 'Qual alergia',
  'Restrição alimentar', 'Qual restrição',
  'Necessidade específica', 'Qual necessidade',
  'Orientação aos professores',
  'Autorizados a buscar', 'Mãe', 'Pai', 'Apelido', 'Bairro',
  'Cadastrado em', 'Ativo', 'Uso de imagem',
  'Necessidade / alergia'
];

var CAB_AUTORIZADOS = ['Família', 'ID da criança', 'Nome', 'Telefone', 'Parentesco', 'Ativo'];

/* Conferência do voluntário: a criança chegou na porta da sala?
 * Vazio = ainda não confirmado. A hora fica registrada. */
var CAB_FECHAMENTO = ['Data', 'Culto', 'Sala', 'Conferido por', 'Função',
                      'Itens', 'Fechado em', 'Crianças atendidas', 'Observação à liderança'];

/* Checklist de encerramento da aula. Cada item marcado fica registrado. */
var ITENS_FECHAMENTO = [
  'A sala está limpa e organizada.',
  'As janelas estão fechadas.',
  'Conferi se ficou algum pertence das crianças na sala.'
];

var CAB_CHECKINS = [
  'Carimbo de data/hora', 'ID da criança', 'Nome', 'Sala', 'Código', 'Código do dia',
  'Entrada', 'Saída', 'Culto', 'Observação do voluntário', 'Registrado por',
  'WhatsApp do dia', 'Retirado por', 'Parentesco de quem retirou'
];

var CAB_EQUIPE = ['Nome', 'Sala(s)', 'Função'];

var CAB_PRESENCAS = [
  'Data', 'Dia da semana', 'Culto', 'Sala', 'Criança',
  'Entrada', 'Saída', 'Observação?', 'Observação', 'Responsável',
  'WhatsApp do dia', 'Voluntários na aula'
];

var CAB_AULAS = ['Data', 'Dia da semana', 'Culto', 'Sala', 'Voluntário', 'Registrado em'];

/* Turmas. A sala é SEMPRE calculada pela data de nascimento. */
/* Turmas fixas. A sala da criança é calculada pela idade, COM EXCEÇÃO
 * da classe mista: em alguns cultos duas turmas se juntam numa sala só.
 * A correspondência culto -> sala mista vem da aba Salas. */
var SALAS = [
  { nome: 'Kids',     min: 3,  max: 6,  cor: '#F6C600', idade: '3 a 6 anos',  mistas: [] },
  { nome: 'Juniores', min: 7,  max: 9,  cor: '#F25940', idade: '7 a 9 anos',  mistas: [] },
  { nome: 'Link',     min: 10, max: 13, cor: '#3753D2', idade: '10 a 13 anos', mistas: [] }
];

var CULTOS = ['Culto Fé', 'Família Manhã', 'Família Noite', 'Outro'];

/* sem I, O, 0, 1 — evita confusão na conferência presencial */
var ALFABETO_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

var DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];


/* ==========================================================
 * PREPARAR
 * ========================================================== */
function preparar() {
  var ss = planilha();

  garantirAba(ABA_FAMILIAS, CAB_FAMILIAS);
  garantirAba(ABA_CRIANCAS, CAB_CRIANCAS);
  garantirAba(ABA_AUTORIZADOS, CAB_AUTORIZADOS);
  garantirAba(ABA_CHECKINS, CAB_CHECKINS);
  garantirAba(ABA_EQUIPE, CAB_EQUIPE);
  garantirAba(ABA_PRESENCAS, CAB_PRESENCAS);
  garantirAba(ABA_AULAS, CAB_AULAS);
  garantirAba(ABA_FOTOS, CAB_FOTOS);
  garantirAba(ABA_SALAS, CAB_SALAS);
  garantirAba(ABA_CULTOS, CAB_CULTOS);
  garantirAba(ABA_OBSERVACOES, CAB_OBSERVACOES);
  garantirAba(ABA_CHAMADOS, CAB_CHAMADOS);
  garantirAba('Fechamentos', CAB_FECHAMENTO);

  // colunas que chegaram depois
  garantirColuna(ABA_CRIANCAS, 'Código');
  garantirColuna(ABA_CHECKINS, 'Conferido em');
  garantirColuna(ABA_CHECKINS, 'Conferido por');
  garantirColuna(ABA_CRIANCAS, 'Família');
  garantirColuna(ABA_CRIANCAS, 'Alergia');
  garantirColuna(ABA_CRIANCAS, 'Qual alergia');
  garantirColuna(ABA_CRIANCAS, 'Restrição alimentar');
  garantirColuna(ABA_CRIANCAS, 'Qual restrição');
  garantirColuna(ABA_CRIANCAS, 'Necessidade específica');
  garantirColuna(ABA_CRIANCAS, 'Qual necessidade');
  garantirColuna(ABA_CRIANCAS, 'Orientação aos professores');
  garantirColuna(ABA_CHECKINS, 'Código do dia');
  garantirColuna(ABA_CHECKINS, 'WhatsApp do dia');
  garantirColuna(ABA_CHECKINS, 'Retirado por');
  garantirColuna(ABA_CHECKINS, 'Parentesco de quem retirou');
  garantirColuna(ABA_PRESENCAS, 'Voluntários na aula');
  garantirColuna(ABA_FAMILIAS, COL_PIN);
  garantirColuna(ABA_CHECKINS, 'Trazido por');
  garantirColuna(ABA_CHECKINS, 'Parentesco de quem trouxe');
  garantirAba(ABA_ACESSOS, CAB_ACESSOS);

  var r = garantirCodigos();     // código permanente para quem ainda não tem
  var f = migrarFamilias();      // cria a família de quem já estava na base

  return 'Planilha pronta.\n\nAbas: ' +
    ss.getSheets().map(function (a) { return a.getName(); }).join(', ') +
    '\n\nCódigos gerados: ' + r.gerados +
    '\nFamílias criadas: ' + f.criadas;
}


/* ==========================================================
 * ROTEAMENTO
 * ========================================================== */
function doGet(e) {
  var acao = (e && e.parameter && e.parameter.api) || '';
  var saida;
  try {
    saida = rotear(acao, (e && e.parameter) || {});
  } catch (err) {
    saida = { erro: err && err.message ? err.message : String(err) };
    if (err && err.codigo) saida.codigo = err.codigo;
  }
  return ContentService
    .createTextOutput(JSON.stringify(saida))
    .setMimeType(ContentService.MimeType.JSON);
}

// POST em text/plain: sem preflight de CORS e sem limite de tamanho de URL.
// É por aqui que a foto da criança chega.
function doPost(e) {
  var saida;
  try {
    var corpo = {};
    try {
      corpo = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    } catch (x) { corpo = {}; }
    var acao = corpo.api || (e && e.parameter && e.parameter.api) || '';
    saida = rotear(acao, corpo.parametros || corpo || {});
  } catch (err) {
    saida = { erro: err && err.message ? err.message : String(err) };
    if (err && err.codigo) saida.codigo = err.codigo;
  }
  return ContentService
    .createTextOutput(JSON.stringify(saida))
    .setMimeType(ContentService.MimeType.JSON);
}


function rotear(acao, p) {
  p = p || {};
  // campos internos (começam com _) nunca vêm de fora
  Object.keys(p).forEach(function (k) { if (k.charAt(0) === '_') delete p[k]; });
  switch (acao) {
    /* base */
    case 'salas':     return { salas: listaDeSalas() };
    case 'cultos':    return { cultos: cultosAtuais(), sugerido: cultoSugerido() };
    case 'equipe':    return lerEquipe();
    case 'inicio': {
      // abertura da página da equipe: tudo numa resposta só (antes eram 2 pedidos em fila)
      var eqI = lerEquipe();
      return { cultos: cultosAtuais(), sugerido: cultoSugerido(), salas: eqI.salas, pessoas: eqI.pessoas };
    }
    case 'salvarAvatar':
      conferirSenhaEquipe(p.senhaEquipe);
      p.nome = exigirVoluntario(p).nome;          // só salva no próprio nome
      return comTrava(function () { return salvarAvatar(p); });

    /* acesso do voluntário: nome + senha pessoal de 6 números */
    case 'volEntrar':      return entrarVoluntario(p);
    case 'volCriarSenha':  return criarSenhaVoluntario(p);

    /* acesso dos pais: WhatsApp + PIN */
    case 'entrar':     return entrar(p);
    case 'login':      return loginFamilia(p);
    case 'primeiroPin': return criarPrimeiroPin(p);
    case 'definirPin': return definirPinComEquipe(p);
    case 'trocarPin':  return trocarPin(p);

    /* família — só com o token de quem entrou com o PIN */
    case 'familia': {
      var fam1 = exigirFamilia(p);
      return dadosFamilia({ id: fam1.id });
    }
    case 'atualizarFamilia': {
      var fam2 = exigirFamilia(p);
      p.id = fam2.id; delete p.telefone;
      return atualizarFamilia(p);
    }
    case 'adicionarCrianca': {
      var fam3 = exigirFamilia(p);
      p.familia = fam3.id;
      return adicionarCrianca(p);
    }
    case 'atualizarCrianca':  exigirCriancaDaFamilia(p, p.id); return atualizarCrianca(p);
    case 'desativarCrianca':  exigirCriancaDaFamilia(p, p.id); return desativarCrianca(p);
    case 'imagem':            exigirCriancaDaFamilia(p, p.id); return salvarImagem(p);
    case 'estouIndo':         exigirCriancaDaFamilia(p, p.id); return avisarEstouIndo(p);
    case 'checkout':          exigirCriancaDaFamilia(p, p.id); return fazerCheckout(p);
    case 'autorizados':
    case 'salvarAutorizado':
    case 'excluirAutorizado': {
      var fam4 = exigirFamilia(p);
      p.familia = fam4.id;
      if (p.crianca) exigirCriancaDaFamilia(p, p.crianca);
      if (acao === 'autorizados') return listarAutorizados(p);
      if (acao === 'salvarAutorizado') return salvarAutorizado(p);
      return excluirAutorizado(p);
    }
    case 'checkinVarias': {
      String(p.ids || '').split(/[,;]/).forEach(function (id) {
        if (String(id).trim()) exigirCriancaDaFamilia(p, String(id).trim());
      });
      return checkinVarias(p);
    }

    /* foto: a família (token) ou a recepção (senha da equipe) */
    case 'foto':    delete p._criancaNova; exigirFamiliaOuEquipe(p, p.id); return salvarFoto(p);
    case 'lerFoto': {
      if (p.senhaEquipe) p.quem = exigirVoluntario(p).nome;
      var famFoto = exigirFamiliaOuEquipe(p, p.id);
      if (!famFoto) registrarFotoVista(p);   // recepção: fica registrado quem abriu
      return lerFoto(p);
    }

    /* cadastro: família nova cria o PIN; família existente precisa do token */
    case 'cadastrar': return cadastrarComAcesso(p);

    /* recepção — só com a senha da equipe */
    case 'buscarFila':  conferirSenhaEquipe(p.senhaEquipe); return buscarNaFila(p);
    case 'checkin':     conferirSenhaEquipe(p.senhaEquipe); p.quem = exigirVoluntario(p).nome; return checkinPelaRecepcao(p);
    case 'senhaEquipe': conferirSenhaEquipe(p.senhaEquipe); return { ok: true };
    case 'chamados':    conferirSenhaEquipe(p.senhaEquipe); return lerChamados(p);
    case 'dia':         conferirSenhaEquipe(p.senhaEquipe); return resumoDoDia();
    case 'presencas':   conferirSenhaEquipe(p.senhaEquipe); return atualizarPresencas();

    /* voluntário */
    case 'sala':       conferirSenhaEquipe(p.senhaEquipe); presencasPendentes(); return listaDaSala(p);
    case 'observacao': p.quem = exigirVoluntario(p).nome; return gravarObservacao(p);
    case 'historico':  return lerHistorico(p);
    case 'chamar':     p.quem = exigirVoluntario(p).nome; return chamarResponsavel(p);
    case 'fecharChamado': return fecharChamado(p);
    case 'saida':      return marcarSaida(p);
    case 'confirmarPresenca': p.quem = exigirVoluntario(p).nome; return confirmarPresenca(p);
    case 'desfazerPresenca':  return desfazerPresenca(p);
    case 'itensFechamento':   return itensFechamento();
    case 'situacaoEncerramento': return situacaoEncerramento(p);
    case 'fecharAula':        p.quem = exigirVoluntario(p).nome; return fecharAula(p);
    case 'lerFechamento':     return lerFechamento(p);
    case 'painelDia':         return painelDoDia(p);
    case 'observacaoSala':    p.quem = exigirVoluntario(p).nome; return observacaoSala(p);
    case 'aula': {
      // registra na aula SÓ quem entrou com a própria senha
      var vAula = exigirVoluntario(p);
      var funcAula = String(p.funcoes || '').split('=').slice(1).join('=').trim();
      p.voluntarios = vAula.nome;
      p.funcoes = vAula.nome + '=' + funcAula;
      return gravarAula(p);
    }
    case 'aulaHoje':   return lerAulaDeHoje(p);

    case 'preparar': conferirSenhaEquipe(p.senhaEquipe); return { ok: true, msg: preparar() };
    default:         return { erro: 'Ação desconhecida: ' + acao };
  }
}


/* ==========================================================
 * ACESSO DOS PAIS — WhatsApp + PIN de 6 números
 * ----------------------------------------------------------
 * - O PIN nunca fica legível: na aba Familias vai só "sal$hash".
 * - Quem acerta o PIN recebe um TOKEN assinado, guardado no
 *   celular ("lembrar este celular"). Vale VALIDADE_TOKEN_DIAS.
 *   Trocar o PIN invalida todos os tokens antigos da família.
 * - 5 PINs errados bloqueiam aquele WhatsApp por 15 minutos.
 * - Esqueceu o PIN: o voluntário digita a SENHA DA EQUIPE
 *   (aba Config, chave "Senha da equipe") e o pai cria outro.
 *   Ou o dono apaga a célula do PIN na planilha.
 * - Toda criação/redefinição de PIN fica na aba Acessos.
 * ========================================================== */
var COL_PIN = 'PIN (protegido)';
var ABA_ACESSOS = 'Acessos';
var CAB_ACESSOS = ['Quando', 'Família', 'Responsável', 'O que aconteceu'];
var TENTATIVAS_PIN = 5;
var TENTATIVAS_EQUIPE = 10;
var BLOQUEIO_SEGUNDOS = 900;
var VALIDADE_TOKEN_DIAS = 180;

function erroCom(codigo, msg) {
  var e = new Error(msg);
  e.codigo = codigo;
  return e;
}

function hashTexto(t) {
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(t), Utilities.Charset.UTF_8);
  return Utilities.base64EncodeWebSafe(b).replace(/=+$/, '');
}

function pinValido(pin) { return /^\d{6}$/.test(String(pin || '')); }

function pinFraco(pin) {
  var s = String(pin || '');
  if (/^(\d)\1{5}$/.test(s)) return true;                  // 000000, 111111…
  if ('0123456789'.indexOf(s) >= 0) return true;           // 123456
  if ('9876543210'.indexOf(s) >= 0) return true;           // 654321
  return false;
}

function gerarHashPin(pin) {
  var sal = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  return sal + '$' + hashTexto(sal + ':' + pin);
}

function confereHashPin(guardado, pin) {
  var s = String(guardado || '');
  var i = s.indexOf('$');
  if (i < 1) return false;
  return hashTexto(s.slice(0, i) + ':' + String(pin || '')) === s.slice(i + 1);
}

function segredoDoMotor() {
  var pr = PropertiesService.getScriptProperties();
  var s = pr.getProperty('SEGREDO_TOKEN');
  if (!s) {
    s = Utilities.getUuid() + Utilities.getUuid();
    pr.setProperty('SEGREDO_TOKEN', s);
  }
  return s;
}

function assinar(txt) {
  var b = Utilities.computeHmacSha256Signature(String(txt), segredoDoMotor());
  return Utilities.base64EncodeWebSafe(b).replace(/=+$/, '');
}

function marcaDoPin(guardado) { return hashTexto('marca:' + guardado).slice(0, 10); }

function gerarToken(fam) {
  var exp = Date.now() + VALIDADE_TOKEN_DIAS * 86400000;
  var corpo = fam.id + '.' + exp + '.' + marcaDoPin(fam.pin);
  return corpo + '.' + assinar(corpo);
}

function familiaDoToken(token) {
  var partes = String(token || '').split('.');
  if (partes.length !== 4) return null;
  var corpo = partes.slice(0, 3).join('.');
  if (assinar(corpo) !== partes[3]) return null;
  if (!(Number(partes[1]) > Date.now())) return null;
  var fam = lerFamilias().filter(function (f) { return f.id === partes[0]; })[0];
  if (!fam || !fam.pin || fam.ativo === false) return null;
  if (marcaDoPin(fam.pin) !== partes[2]) return null;   // PIN trocado depois
  return fam;
}

function exigirFamilia(p) {
  var fam = familiaDoToken(p && p.token);
  if (!fam) throw erroCom('LOGIN', 'Entre de novo com o seu WhatsApp e a sua senha.');
  return fam;
}

function exigirCriancaDaFamilia(p, idCrianca) {
  var fam = exigirFamilia(p);
  var c = acharCrianca(String(idCrianca || '').trim());
  if (!c || c.familia !== fam.id) throw new Error('Esta criança não é da sua família.');
  return fam;
}

function exigirFamiliaOuEquipe(p, idCrianca) {
  if (p && p.senhaEquipe) { conferirSenhaEquipe(p.senhaEquipe); return null; }
  return exigirCriancaDaFamilia(p, idCrianca);
}

/* --- trava de tentativas (CacheService: some sozinha em 15 min) --- */
function errosEm(chave) {
  return parseInt(CacheService.getScriptCache().get(chave) || '0', 10) || 0;
}
function somarErro(chave) {
  var n = errosEm(chave) + 1;
  CacheService.getScriptCache().put(chave, String(n), BLOQUEIO_SEGUNDOS);
  return n;
}
function zerarErros(chave) { CacheService.getScriptCache().remove(chave); }

/* --- senha da equipe: só na aba Config, nunca no código do site --- */
function normalizarSenha(s) { return String(s || '').toUpperCase().replace(/\s+/g, ''); }

function conferirSenhaEquipe(senha) {
  var certa = configValor('Senha da equipe');
  if (!certa) throw new Error('A senha da equipe ainda não foi definida na aba Config.');
  var chave = 'erro:equipe';
  if (errosEm(chave) >= TENTATIVAS_EQUIPE) {
    throw new Error('Muitas tentativas erradas da senha da equipe. Aguarde 15 minutos.');
  }
  if (!senha || normalizarSenha(senha) !== normalizarSenha(certa)) {
    somarErro(chave);
    throw erroCom('SENHA_EQUIPE', 'Senha da equipe incorreta.');
  }
  return true;
}

function registrarAcesso(fam, oQue) {
  try {
    var aba = garantirAba(ABA_ACESSOS, CAB_ACESSOS);
    comTrava(function () {
      aba.appendRow([new Date(), fam ? fam.id : '', fam ? fam.responsavel : '', oQue]);
    });
  } catch (e) { /* o registro nunca impede o acesso */ }
}

/* Toda foto aberta pela recepção fica na aba Acessos: quem, quando, qual criança. */
function registrarFotoVista(p) {
  try {
    var c = acharCrianca(String(p.id || '').trim());
    var aba = garantirAba(ABA_ACESSOS, CAB_ACESSOS);
    comTrava(function () {
      aba.appendRow([new Date(), c ? c.familia : '', c ? c.nome : String(p.id || ''),
        'Foto aberta na recepção por ' + (String(p.quem || '').trim() || 'voluntário sem nome')]);
    });
  } catch (e) { /* o registro nunca impede a conferência */ }
}

function gravarPinDaFamilia(fam, pin) {
  garantirColuna(ABA_FAMILIAS, COL_PIN);
  var aba = planilha().getSheetByName(ABA_FAMILIAS);
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  var col = acharColuna(cab, [COL_PIN]);
  if (col < 0) throw new Error('Não achei a coluna do PIN na aba Familias.');
  var guardado = gerarHashPin(pin);
  comTrava(function () { aba.getRange(fam.linha, col + 1).setValue(guardado); });
  fam.pin = guardado;
  return fam;
}

function chaveTentativa(tel) { return 'erro:pin:' + soDigitos(tel).slice(-11); }

/* Primeira tela: só diz se o WhatsApp existe e se já tem PIN.
 * NÃO devolve nomes nem dados — isso só depois do PIN. */
function entrar(p) {
  var tel = soDigitos(p.telefone);
  if (tel.length < 10) throw new Error('Informe o WhatsApp com DDD.');
  var familia = acharFamiliaPorTelefone(tel);
  if (!familia) return { encontrou: false };
  // só o primeiro nome, para a tela dizer "Olá, Maria!"
  var primeiro = String(familia.responsavel || '').trim().split(/\s+/)[0] || '';
  return { encontrou: true, temPin: !!familia.pin, nome: primeiro };
}

function loginFamilia(p) {
  var tel = soDigitos(p.telefone);
  if (tel.length < 10) throw new Error('Informe o WhatsApp com DDD.');
  var chave = chaveTentativa(tel);
  if (errosEm(chave) >= TENTATIVAS_PIN) {
    throw new Error('Senha errada muitas vezes. Aguarde 15 minutos ou peça ajuda a um voluntário.');
  }
  var fam = acharFamiliaPorTelefone(tel);
  if (!fam) { somarErro(chave); throw new Error('WhatsApp ou senha não confere.'); }
  if (!fam.pin) {
    throw erroCom('SEM_PIN', 'Este cadastro ainda não tem senha. Peça a um voluntário para liberar o primeiro acesso.');
  }
  if (!confereHashPin(fam.pin, String(p.pin || '').trim())) {
    var n = somarErro(chave);
    var resta = TENTATIVAS_PIN - n;
    throw new Error(resta > 0
      ? 'Senha incorreta. ' + (resta === 1 ? 'Resta 1 tentativa.' : 'Restam ' + resta + ' tentativas.')
      : 'Senha errada muitas vezes. Aguarde 15 minutos ou peça ajuda a um voluntário.');
  }
  zerarErros(chave);
  // já devolve os dados da família: o celular não precisa pedir de novo (economiza ~2 s)
  var dadosLogin = null;
  try { dadosLogin = dadosFamilia({ id: fam.id }); } catch (e) { dadosLogin = null; }
  return { ok: true, token: gerarToken(fam), familia: fam.id, responsavel: fam.responsavel, dados: dadosLogin };
}

/* Primeiro acesso de família que ainda não tem PIN (ex.: as 45
 * importadas): o próprio responsável cria, só com o WhatsApp.
 * Decisão do Júlio (10/12/2026). Se a família JÁ tem PIN, recusa —
 * trocar PIN esquecido continua exigindo a senha da equipe. */
function criarPrimeiroPin(p) {
  var pin = String(p.pin || '').trim();
  if (!pinValido(pin)) throw new Error('A senha precisa ter 6 números.');
  if (pinFraco(pin)) throw new Error('Essa senha é fácil demais (ex.: 123456 ou 111111). Escolha outra.');
  var fam = null;
  var resultado = comTrava(function () {
    fam = acharFamiliaPorTelefone(p.telefone);          // lida só dentro da trava
    if (!fam) throw new Error('Não encontrei esse WhatsApp.');
    if (fam.pin) return null;
    gravarPinDaFamilia(fam, pin);
    return fam;
  });
  if (!resultado) throw erroCom('JA_TEM_PIN', 'Este cadastro já tem senha. Entre com ela ou use "Esqueci a minha senha".');
  registrarAcesso(fam, 'Primeiro PIN criado pelo responsável');
  return { ok: true, token: gerarToken(fam), familia: fam.id, responsavel: fam.responsavel };
}

/* Esqueci o PIN: o voluntário digita a senha da equipe no celular do pai. */
function definirPinComEquipe(p) {
  conferirSenhaEquipe(p.senhaEquipe);
  var pin = String(p.pin || '').trim();
  if (!pinValido(pin)) throw new Error('A senha precisa ter 6 números.');
  if (pinFraco(pin)) throw new Error('Essa senha é fácil demais (ex.: 123456 ou 111111). Escolha outra.');
  var fam = acharFamiliaPorTelefone(p.telefone);
  if (!fam) throw new Error('Não encontrei esse WhatsApp.');
  var tinha = !!fam.pin;
  gravarPinDaFamilia(fam, pin);
  zerarErros(chaveTentativa(fam.telefone));
  registrarAcesso(fam, tinha ? 'PIN redefinido com a senha da equipe' : 'Primeiro PIN criado com a senha da equipe');
  return { ok: true, token: gerarToken(fam), familia: fam.id, responsavel: fam.responsavel };
}

/* O próprio pai troca o PIN (precisa estar logado e saber o atual). */
function trocarPin(p) {
  var fam = exigirFamilia(p);
  if (!confereHashPin(fam.pin, String(p.pinAtual || '').trim())) throw new Error('A senha atual não confere.');
  var pin = String(p.pinNovo || '').trim();
  if (!pinValido(pin)) throw new Error('A senha precisa ter 6 números.');
  if (pinFraco(pin)) throw new Error('Essa senha é fácil demais (ex.: 123456 ou 111111). Escolha outra.');
  gravarPinDaFamilia(fam, pin);
  registrarAcesso(fam, 'PIN trocado pelo responsável');
  return { ok: true, token: gerarToken(fam) };
}

/* Cadastro com regra de acesso:
 *  - família NOVA pelo site dos pais: cria o PIN junto e já sai logada;
 *  - família que JÁ EXISTE: precisa do token dela (pai logado);
 *  - recepção (senha da equipe): pode cadastrar sem PIN; o pai cria depois. */
function cadastrarComAcesso(p) {
  var equipe = false;
  if (p.senhaEquipe) { conferirSenhaEquipe(p.senhaEquipe); equipe = true; }
  var pin = String(p.pin || '').trim();
  delete p.pin;   // o PIN nunca vai para o cadastro em texto
  // IMPORTANTE: a aba Familias só é lida DENTRO da trava. O Google guarda a
  // primeira leitura de cada pedido; se ela fosse feita antes da trava, o
  // pedido não enxergaria as famílias gravadas por quem estava na fila.
  return comTrava(function () {
    var familias = lerFamilias();                 // UMA leitura, já dentro da trava
    p._familias = familias;
    var existente = acharFamiliaPorTelefone(p.telefone, familias);
    if (existente && !equipe) {
      var logada = familiaDoToken(p.token);
      if (!logada || logada.id !== existente.id) {
        throw erroCom('JA_TEM', 'Este WhatsApp já tem cadastro. Entre com a sua senha para adicionar uma criança.');
      }
    }
    if (!existente && !equipe) {
      if (!pinValido(pin)) throw new Error('Crie uma senha de 6 números.');
      if (pinFraco(pin)) throw new Error('Essa senha é fácil demais (ex.: 123456 ou 111111). Escolha outra.');
    }
    var r = cadastrarSemTrava(p);
    if (!existente && pinValido(pin) && !pinFraco(pin)) {
      // a família acabou de ser criada por este pedido: já sabemos a linha
      var fam = r.familiaNova && r._linhaFamilia
        ? { id: r.familia, linha: r._linhaFamilia, telefone: soDigitos(p.telefone), responsavel: r.responsavel }
        : lerFamilias().filter(function (f) {
            return f.id === r.familia && soDigitos(f.telefone) === soDigitos(p.telefone);
          })[0];
      if (fam) { gravarPinDaFamilia(fam, pin); r.token = gerarToken(fam); }
      delete r._linhaFamilia;
    } else if (existente && !equipe) {
      r.token = p.token;
    }
    return r;
  });
}

/* Check-in feito pela recepção (quem trouxe não é o responsável,
 * ou a família chegou sem o celular). Registra quem trouxe e
 * devolve o WhatsApp do responsável para o voluntário avisar. */
function checkinPelaRecepcao(p) {
  if (p.trazidoPor) {
    garantirColuna(ABA_CHECKINS, 'Trazido por');
    garantirColuna(ABA_CHECKINS, 'Parentesco de quem trouxe');
  }
  var r = fazerCheckin(p);
  var c = acharCrianca(r.id);
  var fam = c ? lerFamilias().filter(function (f) { return f.id === c.familia; })[0] : null;
  if (fam) {
    r.responsavel = fam.responsavel;
    r.whatsResponsavel = fam.telefone;
  }
  return r;
}


/* ==========================================================
 * PLANILHA
 * ========================================================== */
/* Trava de escrita: o Apps Script roda várias execuções em paralelo.
 * Sem trava, dois check-ins ao mesmo tempo leem o mesmo "última linha"
 * e um sobrescreve o outro — foi o que perdeu 32 de 50 no teste de carga.
 */
var _dentroDaTrava = false;

function comTrava(fn, esperaMs) {
  // Já estamos dentro da trava nesta execução (ex.: cadastrar -> salvarFoto):
  // roda direto, sem pegar nem soltar a trava de novo.
  if (_dentroDaTrava) return fn();
  var trava = LockService.getScriptLock();
  var conseguiu = false;
  try {
    conseguiu = trava.tryLock(esperaMs || 240000);
  } catch (e) { conseguiu = false; }
  if (!conseguiu) {
    throw erroCom('FILA_CHEIA', 'O sistema está recebendo muitos registros agora. ' +
      'Aguarde alguns segundos e tente de novo.');
  }
  _dentroDaTrava = true;
  _checkinsDaTrava = null;
  // Dentro da trava, lê a planilha de NOVO: o Google guarda as leituras feitas
  // antes (por este pedido) e elas podem não ter o que outro pedido acabou de gravar.
  _planilhaAberta = null;
  try {
    var r = fn();
    SpreadsheetApp.flush();
    return r;
  } finally {
    _dentroDaTrava = false;
    try { trava.releaseLock(); } catch (e) {}
  }
}

var _planilhaAberta = null;
function planilha() {
  // SEMPRE pelo ID. getActiveSpreadsheet() pode devolver a planilha
  // vinculada ao projeto (uma em branco) e o motor lê vazio em silêncio.
  // Abre UMA vez por pedido (antes abria de novo a cada leitura: lento).
  if (!_planilhaAberta) _planilhaAberta = SpreadsheetApp.openById(ID_PLANILHA);
  return _planilhaAberta;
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

function garantirColuna(nomeAba, titulo) {
  var aba = planilha().getSheetByName(nomeAba);
  if (!aba || aba.getLastRow() === 0) return false;
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  if (acharColuna(cab, [titulo]) >= 0) return false;
  aba.getRange(1, cab.length + 1).setValue(titulo).setFontWeight('bold');
  return true;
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

function soDigitos(t) {
  return String(t || '').replace(/\D/g, '');
}

function hojeTxt() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy');
}

function horaTxt(d) {
  // vazio NÃO é "agora": célula sem data tem de sair vazia
  if (!(d instanceof Date) || isNaN(d.getTime())) return '';
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'HH:mm');
}

function pad(n, largura) {
  var s = String(n);
  while (s.length < largura) s = '0' + s;
  return s;
}


/* ==========================================================
 * REGRAS DE IDADE E TURMA
 * ========================================================== */
// A idade é calculada na data de REFERÊNCIA (o dia do culto), não só hoje.
function idadeEm(nascimento, ref) {
  var n = nascimento instanceof Date ? nascimento : dataDoFormulario(nascimento);
  if (isNaN(n.getTime())) return null;
  var r = ref || new Date();
  var anos = r.getFullYear() - n.getFullYear();
  var m = r.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && r.getDate() < n.getDate())) anos--;
  return anos >= 0 ? anos : null;
}

/* Sala pela idade, IGNORANDO as mistas: a mista só vale para
 * os cultos configurados nela, decisão de salaDoCulto(). */
function salasFixas() {
  return salasAtuais().filter(function (s) { return !(s.mistas && s.mistas.length); });
}

function salaDaIdade(idade) {
  if (idade === null || idade === undefined) return '';
  var salas = salasFixas();
  for (var i = 0; i < salas.length; i++) {
    if (idade >= salas[i].min && idade <= salas[i].max) return salas[i].nome;
  }
  if (idade < salas[0].min) return 'Abaixo de ' + salas[0].min + ' anos';
  return 'Acima de ' + salas[salas.length - 1].max + ' anos';
}

/* A sala mistas tem, na aba Salas, a lista das turmas que ela junta.
 * Devolve a sala certa para esta idade NESTE culto. */
function salaDoCulto(idade, culto) {
  if (idade === null || idade === undefined) return '';
  var salas = salasAtuais();

  // 1. alguma sala mista cobre esta idade e é deste culto?
  for (var i = 0; i < salas.length; i++) {
    var s = salas[i];
    if (!s.mistas || !s.mistas.length) continue;
    if (idade < s.min || idade > s.max) continue;
    if (s.mistas.indexOf(culto) === -1) continue;
    return s.nome;
  }

  // 2. senão, a turma fixa pela idade
  var fixas = salasFixas();
  for (var j = 0; j < fixas.length; j++) {
    var t = fixas[j];
    if (idade >= t.min && idade <= t.max) return t.nome;
  }

  if (idade < salas[0].min) return 'Abaixo de ' + salas[0].min + ' anos';
  return 'Acima de ' + salas[salas.length - 1].max + ' anos';
}

/* A sala mista junta duas turmas? Então a lista dela mostra as duas. */
function salasQueAlimentam(nomeSala) {
  var salas = salasAtuais();
  var alvo = salas.filter(function (s) { return s.nome === nomeSala; })[0];
  if (!alvo) return [];
  if (alvo.mistas && alvo.mistas.length) {
    // devolve as turmas fixas cujas idades a mista cobre
    return salas.filter(function (s) {
      if (s.mistas && s.mistas.length) return false;
      return s.min >= alvo.min && s.max <= alvo.max;
    }).map(function (s) { return s.nome; });
  }
  // sala fixa: inclui as mistas que a contêm e são do culto de hoje
  return [alvo.nome];
}

function turmaValida(i) {
  if (i === null || i === undefined) return false;
  var salas = salasFixas();
  if (!salas.length) return false;
  var menor = salas[0].min, maior = salas[0].max;
  salas.forEach(function (s) {
    if (s.min < menor) menor = s.min;
    if (s.max > maior) maior = s.max;
  });
  return i >= menor && i <= maior;
}

/* As salas são editadas na aba Salas: mudar nome, faixa ou cor
 * aqui muda o site sem tocar em código.
 */
function salasAtuais() {
  return emCache('salas', 120, salasAtuaisDaPlanilha);
}
function salasAtuaisDaPlanilha() {
  var aba = planilha().getSheetByName(ABA_SALAS);
  if (!aba || aba.getLastRow() < 2) return SALAS;

  var d = aba.getDataRange().getValues();
  var cab = d[0];
  var cNome = acharColuna(cab, ['sala', 'nome']);
  var cMin  = acharColuna(cab, ['idade minima', 'min']);
  var cMax  = acharColuna(cab, ['idade maxima', 'max']);
  var cFai  = acharColuna(cab, ['faixa etaria', 'faixa']);
  var cCor  = acharColuna(cab, ['cor']);
  var cFai2 = acharColuna(cab, ['salas', 'faixa de salas', 'turmas']);

  var out = [];
  for (var i = 1; i < d.length; i++) {
    var nome = cNome >= 0 ? String(d[i][cNome] || '').trim() : '';
    if (!nome) continue;
    var min = parseInt(d[i][cMin], 10);
    var max = parseInt(d[i][cMax], 10);
    if (isNaN(min) || isNaN(max)) continue;
    // "Kids+Juniores" junta duas turmas numa sala só
    var mistas = cFai2 >= 0
      ? String(d[i][cFai2] || '').split('+')
          .map(function (x) { return x.trim(); })
          .filter(function (x) { return !!x; })
      : [];

    out.push({
      nome: nome, min: min, max: max,
      cor: cCor >= 0 ? String(d[i][cCor] || '#3753D2').trim() : '#3753D2',
      idade: cFai >= 0 ? String(d[i][cFai] || '').trim() : (min + ' a ' + max + ' anos'),
      mistas: mistas
    });
  }
  return out.length ? out : SALAS;
}

function listaDeSalas() {
  return salasAtuais().map(function (s) {
    return { nome: s.nome, cor: s.cor, idade: s.idade, min: s.min, max: s.max,
             mistas: s.mistas || [] };
  });
}

function salasAtivas(salas) {
  return salasAtuais().map(function (s) { return s.nome; })
    .filter(function (n) { return salas.indexOf(n) !== -1; });
}

/* Cultos vêm da aba Cultos (Culto + dias da semana).
 * A data e a hora decidem qual é o sugerido.
 */
function cultosAtuais() {
  return emCache('cultos', 120, cultosAtuaisDaPlanilha);
}
function cultosAtuaisDaPlanilha() {
  var aba = planilha().getSheetByName(ABA_CULTOS);
  var padrao = ['Culto Fé', 'Família Manhã', 'Família Noite', 'Outro'];
  if (!aba || aba.getLastRow() < 2) return padrao;

  var d = aba.getDataRange().getValues();
  var cab = d[0];
  var cNome = acharColuna(cab, ['culto', 'nome']);
  var out = [];
  for (var i = 1; i < d.length; i++) {
    var n = cNome >= 0 ? String(d[i][cNome] || '').trim() : '';
    if (n) out.push(n);
  }
  if (out.indexOf('Outro') === -1) out.push('Outro');
  return out.length ? out : padrao;
}

/* Descobre o culto pela hora em que a ficha foi preenchida.
 *
 * Usa a aba Cultos (Culto, Dias, Das, Até) e uma folga: as pessoas
 * chegam antes e às vezes registram depois. Fora de qualquer janela,
 * NÃO chuta um culto — devolve o carimbo para conferência.
 */
var FOLGA_ANTES = 90;   // minutos
var FOLGA_DEPOIS = 60;  // minutos

function minutosDoDia(txt) {
  var m = String(txt || '').trim().match(/^(\d{1,2})[:hH](\d{2})/);
  if (!m) return null;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

function deduzirCulto(ref) {
  var d = ref || new Date();
  var diaSemana = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][d.getDay()];
  var agora = d.getHours() * 60 + d.getMinutes();

  var aba = planilha().getSheetByName(ABA_CULTOS);
  if (aba && aba.getLastRow() > 1) {
    var dados = aba.getDataRange().getValues();
    var cab = dados[0];
    var cNome = acharColuna(cab, ['culto', 'nome']);
    var cDias = acharColuna(cab, ['dias', 'dia']);
    var cDas  = acharColuna(cab, ['das', 'inicio']);
    var cAte  = acharColuna(cab, ['ate', 'fim']);

    for (var i = 1; i < dados.length; i++) {
      var nome = cNome >= 0 ? String(dados[i][cNome] || '').trim() : '';
      if (!nome) continue;
      var dias = cDias >= 0 ? String(dados[i][cDias] || '') : '';
      if (dias && normalizar(dias).indexOf(normalizar(diaSemana)) === -1) continue;

      var ini = minutosDoDia(cDas >= 0 ? dados[i][cDas] : '');
      var fim = minutosDoDia(cAte >= 0 ? dados[i][cAte] : '');
      if (ini === null || fim === null) continue;

      if (agora >= ini - FOLGA_ANTES && agora <= fim + FOLGA_DEPOIS) return nome;
    }
  }
  return '';   // fora de janela: o motor decide o que gravar
}

/* O que vai na coluna Culto: o nome do culto ou a marca de fora do horário. */
function cultoDaFicha(ref) {
  var d = ref || new Date();
  var porJanela = deduzirCulto(d);
  if (porJanela) return porJanela;

  // sem janela: mantém a regra antiga só como último recurso, marcando
  if (d.getDay() === 0) return d.getHours() < 13 ? 'Família Manhã' : 'Família Noite';
  if (d.getDay() === 3) return 'Culto Fé';
  return 'Fora do horário';
}

/* Check-in feito fora da janela de horário (evento especial, culto que
 * começou mais cedo) fica marcado "Fora do horário". Ele precisa aparecer
 * na lista da sala que o voluntário abrir naquele dia, qualquer que seja
 * o culto. (Só na lista: o fechamento da aula continua por culto.) */
function mesmoCulto(a, b) {
  a = String(a || '').trim(); b = String(b || '').trim();
  return a === b || a === 'Fora do horário' || b === 'Fora do horário';
}

function cultoSugerido() {
  return cultoDaFicha(new Date());
}

// "Sim" / "Não" aceitando acento, caixa e variações
function ehSim(v, padrao) {
  var t = normalizar(v);
  if (!t) return padrao === true;
  if (t === 'sim' || t === 's' || t === 'true') return true;
  if (t === 'nao' || t === 'n' || t === 'false') return false;
  return padrao === true;
}

function mesmoDia(a, b) {
  return a.getFullYear() === b.getFullYear() &&
         a.getMonth() === b.getMonth() &&
         a.getDate() === b.getDate();
}


/* ==========================================================
 * CÓDIGO PERMANENTE DE 3 CARACTERES
 * ========================================================== */
function codigosEmUso() {
  var aba = planilha().getSheetByName(ABA_CRIANCAS);
  var usados = {};
  if (!aba || aba.getLastRow() < 2) return usados;
  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cCod = acharColuna(cab, ['codigo']);
  if (cCod < 0) return usados;
  for (var i = 1; i < dados.length; i++) {
    var c = String(dados[i][cCod] || '').trim().toUpperCase();
    if (c) usados[c] = true;
  }
  return usados;
}

// Gera um código que ainda não existe. Nunca previsível.
function codigoPermanente(usados) {
  usados = usados || codigosEmUso();
  var pr = PropertiesService.getScriptProperties();
  var dados = String(pr.getProperty('codigosDados') || '');
  dados.split(',').forEach(function (x) { if (x) usados[x] = true; });
  for (var t = 0; t < 500; t++) {
    var c = '';
    for (var k = 0; k < 3; k++) {
      c += ALFABETO_CODIGO.charAt(Math.floor(Math.random() * ALFABETO_CODIGO.length));
    }
    if (!usados[c]) {
      usados[c] = true;
      var lista = (dados ? dados + ',' : '') + c;
      if (lista.length > 8000) lista = lista.slice(-8000).replace(/^[^,]*,/, '');
      pr.setProperty('codigosDados', lista);
      return c;
    }
  }
  throw new Error('Não consegui gerar um código livre. Tente novamente.');
}

// Dá código permanente a quem ainda não tem (base antiga).
function garantirCodigos() {
  var aba = planilha().getSheetByName(ABA_CRIANCAS);
  if (!aba || aba.getLastRow() < 2) return { gerados: 0 };
  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cCod = acharColuna(cab, ['codigo']);
  var cNome = acharColuna(cab, ['nome completo', 'nome']);
  if (cCod < 0) return { gerados: 0 };

  var usados = codigosEmUso();
  var gerados = 0;
  for (var i = 1; i < dados.length; i++) {
    var nome = String(dados[i][cNome] || '').trim();
    if (!nome) continue;
    if (String(dados[i][cCod] || '').trim()) continue;
    aba.getRange(i + 1, cCod + 1).setValue(codigoPermanente(usados));
    gerados++;
  }
  return { gerados: gerados };
}


/* ==========================================================
 * FAMÍLIAS
 * ========================================================== */
function lerFamilias() {
  var aba = planilha().getSheetByName(ABA_FAMILIAS);
  if (!aba || aba.getLastRow() < 2) return [];
  var d = aba.getDataRange().getValues();
  var cab = d[0];
  var cId = acharColuna(cab, ['id']);
  var cNome = acharColuna(cab, ['responsavel']);
  var cTel = acharColuna(cab, ['telefone']);
  var cEmail = acharColuna(cab, ['e mail', 'email']);
  var cPar = acharColuna(cab, ['parentesco']);
  var cCien = acharColuna(cab, ['ciencia']);
  var cPrim = acharColuna(cab, ['primeira visita']);
  var cUlt = acharColuna(cab, ['ultima visita']);
  var cVis = acharColuna(cab, ['visitas']);
  var cVisit = acharColuna(cab, ['visitante']);
  var cLgpd = acharColuna(cab, ['lgpd']);
  var cAtivo = acharColuna(cab, ['ativo']);
  var cPin = acharColuna(cab, [COL_PIN]);

  var out = [];
  for (var i = 1; i < d.length; i++) {
    var l = d[i];
    var tel = soDigitos(l[cTel]);
    if (!tel) continue;
    out.push({
      linha: i + 1,
      id: String(l[cId] || '').trim(),
      responsavel: String(l[cNome] || '').trim(),
      telefone: tel,
      email: cEmail >= 0 ? String(l[cEmail] || '').trim() : '',
      parentesco: cPar >= 0 ? String(l[cPar] || '').trim() : '',
      ciencia: cCien >= 0 ? String(l[cCien] || '').trim() : '',
      primeiraVisita: cPrim >= 0 ? String(l[cPrim] || '').trim() : '',
      ultimaVisita: cUlt >= 0 ? String(l[cUlt] || '').trim() : '',
      visitas: cVis >= 0 ? parseInt(l[cVis], 10) || 0 : 0,
      visitante: cVisit >= 0 ? ehSim(l[cVisit], false) : false,
      lgpd: cLgpd >= 0 ? String(l[cLgpd] || '').trim() : '',
      ativo: cAtivo >= 0 ? ehSim(l[cAtivo], true) : true,
      pin: cPin >= 0 ? String(l[cPin] || '').trim() : ''
    });
  }
  return out;
}

function acharFamiliaPorTelefone(tel, lista) {
  var alvo = soDigitos(tel);
  if (alvo.length < 10) return null;
  alvo = alvo.slice(-11);
  var todas = lista || lerFamilias();
  for (var i = 0; i < todas.length; i++) {
    if (todas[i].telefone.slice(-11) === alvo) return todas[i];
  }
  return null;
}

function proximoIdFamilia(lista) {
  var n = 1;
  (lista || lerFamilias()).forEach(function (f) {
    var x = parseInt(String(f.id || '').replace(/\D/g, ''), 10);
    if (!isNaN(x) && x >= n) n = x + 1;
  });
  return 'F' + pad(reservarNumero('ultimoIdFamilia', n), 4);
}

function criarFamilia(dados, lista) {
  var aba = garantirAba(ABA_FAMILIAS, CAB_FAMILIAS);
  var id = proximoIdFamilia(lista);
  var linha = [];
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  for (var c = 0; c < cab.length; c++) linha.push('');

  function poe(termos, valor) {
    var col = acharColuna(cab, termos);
    if (col >= 0) linha[col] = valor;
  }
  poe(['id'], id);
  poe(['responsavel'], dados.responsavel || '');
  poe(['telefone'], soDigitos(dados.telefone));
  poe(['email', 'e mail'], dados.email || '');
  poe(['parentesco'], dados.parentesco || '');
  poe(['ciencia'], dados.ciencia || '');
  poe(['primeira visita'], hojeTxt());
  poe(['ultima visita'], hojeTxt());
  poe(['visitas'], 1);          // o dia do cadastro ja e a primeira visita
  poe(['visitante'], dados.visitante ? 'Sim' : 'Não');
  poe(['lgpd'], dados.lgpd || '');
  poe(['ativo'], 'Sim');

  aba.appendRow(linha);
  criarFamilia.ultimaLinha = aba.getLastRow();   // a linha que acabou de ser gravada
  return id;
}

function tocarVisita(familia) {
  if (!familia || !familia.linha) return;
  var aba = planilha().getSheetByName(ABA_FAMILIAS);
  if (!aba) return;
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  var cUlt = acharColuna(cab, ['ultima visita']);
  var cVis = acharColuna(cab, ['visitas']);
  var hoje = hojeTxt();
  if (cUlt >= 0 && String(aba.getRange(familia.linha, cUlt + 1).getValue() || '') !== hoje) {
    aba.getRange(familia.linha, cUlt + 1).setValue(hoje);
    if (cVis >= 0) {
      var n = parseInt(aba.getRange(familia.linha, cVis + 1).getValue(), 10) || 0;
      aba.getRange(familia.linha, cVis + 1).setValue(n + 1);
    }
  }
}

// Base antiga: quem já estava em Criancas ganha uma família pelo telefone.
function migrarFamilias() {
  var criancas = lerCriancas();
  var existentes = {};
  lerFamilias().forEach(function (f) { existentes[f.telefone.slice(-11)] = f; });

  var criadas = 0;
  var cache = {};
  criancas.forEach(function (c) {
    var tel = soDigitos(c.telefone);
    if (tel.length < 10) return;
    var chave = tel.slice(-11);
    if (existentes[chave] || cache[chave]) return;

    var id = criarFamilia({
      responsavel: c.responsavel || c.nome,
      telefone: tel,
      visitante: false,
      lgpd: 'Migração da base anterior'
    });
    cache[chave] = id;
    criadas++;
  });

  // liga cada criança à família encontrada
  var aba = planilha().getSheetByName(ABA_CRIANCAS);
  if (!aba || aba.getLastRow() < 2) return { criadas: criadas };
  var d = aba.getDataRange().getValues();
  var cab = d[0];
  var cFam = acharColuna(cab, ['familia']);
  var cTel = acharColuna(cab, ['telefone']);
  var cIdF = acharColuna(cab, ['familia']);
  if (cFam < 0) return { criadas: criadas };

  var porTel = {};
  lerFamilias().forEach(function (f) { porTel[f.telefone.slice(-11)] = f.id; });

  for (var i = 1; i < d.length; i++) {
    var tel = soDigitos(d[i][cTel]);
    if (!tel) continue;
    var fid = porTel[tel.slice(-11)];
    if (!fid) continue;
    if (String(d[i][cFam] || '').trim()) continue;
    aba.getRange(i + 1, cFam + 1).setValue(fid);
  }
  return { criadas: criadas };
}


/* ==========================================================
 * CRIANÇAS
 * ========================================================== */
function lerCriancas(ref) {
  var aba = planilha().getSheetByName(ABA_CRIANCAS);
  if (!aba || aba.getLastRow() < 2) return [];

  var d = aba.getDataRange().getValues();
  var cab = d[0];
  var cId = acharColuna(cab, ['id']);
  var cCod = acharColuna(cab, ['codigo']);
  var cNome = acharColuna(cab, ['nome completo', 'nome']);
  var cNasc = acharColuna(cab, ['nascimento']);
  var cSexo = acharColuna(cab, ['sexo']);
  var cSala = acharColuna(cab, ['sala']);
  var cFam = acharColuna(cab, ['familia']);
  var cResp = acharColuna(cab, ['responsavel']);
  var cTel = acharColuna(cab, ['telefone']);
  var cAler = acharColuna(cab, ['alergia']);
  var cQualAler = acharColuna(cab, ['qual alergia']);
  var cRest = acharColuna(cab, ['restricao alimentar']);
  var cQualRest = acharColuna(cab, ['qual restricao']);
  var cNec = acharColuna(cab, ['necessidade de cuidado especifico',
                               'necessidade especifica']);
  var cQualNec = acharColuna(cab, ['qual necessidade']);
  var cOrient = acharColuna(cab, ['orientacao aos professores', 'orientacao']);
  // "Categoria" fica depois do Código; buscar pelo nome exato evita
  // que o acharColuna pegue "Qual necessidade" ou outra parecida
  var cCat = -1;
  for (var ci = 0; ci < cab.length; ci++) {
    if (normalizar(cab[ci]) === 'categoria') { cCat = ci; break; }
  }
  var cAutor = acharColuna(cab, ['autorizados a buscar']);
  var cImagem = acharColuna(cab, ['uso de imagem', 'imagem']);
  var cAtivo = acharColuna(cab, ['ativo']);
  var cLegado = acharColuna(cab, ['necessidade alergia']);

  var out = [];
  for (var i = 1; i < d.length; i++) {
    var l = d[i];
    var nome = String(l[cNome] || '').trim();
    if (!nome) continue;

    var nasc = l[cNasc] instanceof Date ? l[cNasc] : null;
    if (!nasc) {
      var m = String(l[cNasc] || '').match(/(\d{2})[\/\-](\d{2})[\/\-](\d{4})/);
      if (m) nasc = new Date(+m[3], +m[2] - 1, +m[1]);
    }
    if (nasc && isNaN(nasc.getTime())) nasc = null;

    var idade = nasc ? idadeEm(nasc, ref || new Date()) : null;

    var textoNecessidade = cNecessidadeTexto(cQualAler, cQualRest, cQualNec, cLegado, l, cCat);

    out.push({
      linha: i + 1,
      id: String(l[cId] || '').trim(),
      codigo: String(l[cCod] || '').trim().toUpperCase(),
      nome: nome,
      nascimento: nasc,
      nascimentoTxt: nasc
        ? Utilities.formatDate(nasc, Session.getScriptTimeZone(), 'dd/MM/yyyy') : '',
      idade: idade,
      sexo: cSexo >= 0 ? String(l[cSexo] || '') : '',
      sala: (cSala >= 0 && String(l[cSala] || '').trim())
        ? String(l[cSala]).trim() : salaDaIdade(idade),
      familia: cFam >= 0 ? String(l[cFam] || '').trim() : '',
      responsavel: cResp >= 0 ? String(l[cResp] || '') : '',
      telefone: cTel >= 0 ? soDigitos(l[cTel]) : '',
      alergia: cAler >= 0 ? String(l[cAler] || '').trim() : '',
      qualAlergia: cQualAler >= 0 ? String(l[cQualAler] || '').trim() : '',
      restricao: cRest >= 0 ? String(l[cRest] || '').trim() : '',
      qualRestricao: cQualRest >= 0 ? String(l[cQualRest] || '').trim() : '',
      necessidade: cNec >= 0 ? String(l[cNec] || '').trim() : '',
      qualNecessidade: cQualNec >= 0 ? String(l[cQualNec] || '').trim() : '',
      orientacao: cOrient >= 0 ? String(l[cOrient] || '').trim() : '',
      categoria: cCat >= 0 ? String(l[cCat] || '').trim() : '',
      necessidadeTexto: textoNecessidade,
      autorizados: cAutor >= 0 ? String(l[cAutor] || '').trim() : '',
      imagem: cImagem >= 0 ? String(l[cImagem] || '').trim() : '',
      ativo: cAtivo >= 0 ? ehSim(l[cAtivo], true) : true
    });
  }
  return out;
}

function cNecessidadeTexto(cQualAler, cQualRest, cQualNec, cLegado, l, cCat) {
  var partes = [];

  // a categoria migrada vem primeiro e é o que o voluntário precisa ver
  if (cCat !== undefined && cCat >= 0) {
    var cat = String(l[cCat] || '').trim();
    if (cat) partes.push(cat);
  }

  function acrescenta(col) {
    if (col < 0) return;
    var v = String(l[col] || '').trim();
    if (v) partes.push(v);
  }
  acrescenta(cQualAler);
  acrescenta(cQualRest);
  acrescenta(cQualNec);
  if (!partes.length) acrescenta(cLegado);
  // tira repetição mantendo a ordem
  var vistos = {};
  return partes.filter(function (t) {
    var k = normalizar(t);
    if (vistos[k]) return false;
    vistos[k] = true;
    return true;
  }).join(' · ');
}

function proximoIdCrianca() {
  var n = 1;
  lerCriancas().forEach(function (c) {
    var x = parseInt(String(c.id || '').replace(/\D/g, ''), 10);
    if (!isNaN(x) && x >= n) n = x + 1;
  });
  return 'K' + pad(reservarNumero('ultimoIdCrianca', n), 4);
}

function porFamilia(idFamilia) {
  var fid = String(idFamilia || '').trim();
  if (!fid) return [];
  return lerCriancas().filter(function (c) { return c.familia === fid; });
}

function acharCrianca(id) {
  var alvo = String(id || '').trim();
  var todas = lerCriancas();
  for (var i = 0; i < todas.length; i++) {
    if (todas[i].id === alvo) return todas[i];
  }
  return null;
}

function linhaPorCodigo(codigo) {
  var alvo = String(codigo || '').trim().toUpperCase();
  if (!alvo) return null;
  var todas = lerCriancas();
  for (var i = 0; i < todas.length; i++) {
    if (todas[i].codigo === alvo) return todas[i];
  }
  return null;
}


/* ==========================================================
 * CADASTRO (visitante ou família nova)
 * ========================================================== */
function validarFilho(f) {
  var nome = String(f.nome || '').trim();
  if (!nome) throw new Error('Toda criança precisa de nome completo.');

  var nasc = dataDoFormulario(f.nascimento);
  if (isNaN(nasc.getTime())) {
    throw new Error('Informe a data de nascimento de ' + nome + '.');
  }
  var idade = idadeEm(nasc, new Date());
  if (idade === null) throw new Error('Data de nascimento inválida para ' + nome + '.');

  var imagem = String(f.imagem || '').trim();
  if (!imagem) throw new Error('Informe se autoriza o uso da imagem de ' + nome + '.');

  return { nome: nome, nasc: nasc, idade: idade, imagem: imagem };
}

function gravarCrianca(aba, cab, dados) {
  var linha = [];
  for (var c = 0; c < cab.length; c++) linha.push('');

  function poe(termos, valor) {
    var col = acharColuna(cab, termos);
    if (col >= 0) linha[col] = valor;
  }

  poe(['id'], dados.id);
  poe(['codigo'], dados.codigo);
  poe(['nome completo', 'nome'], dados.nome);
  poe(['nascimento'], dados.nasc);
  poe(['idade'], dados.idade);
  poe(['sexo'], dados.sexo || '');
  poe(['sala'], salaDaIdade(dados.idade));
  poe(['familia'], dados.familia);
  poe(['responsavel'], dados.responsavel);
  poe(['telefone'], dados.telefone);
  poe(['alergia'], dados.alergia);
  poe(['qual alergia'], dados.qualAlergia);
  poe(['restricao alimentar'], dados.restricao);
  poe(['qual restricao'], dados.qualRestricao);
  poe(['necessidade de cuidado especifico', 'necessidade especifica'], dados.necessidade);
  poe(['categoria'], dados.categoria || '');
  poe(['qual necessidade'], dados.qualNecessidade);
  poe(['orientacao aos professores', 'orientacao'], dados.orientacao);
  poe(['autorizados a buscar'], dados.autorizados || '');
  poe(['cadastrado em'], new Date());
  poe(['ativo'], 'Sim');
  poe(['uso de imagem', 'imagem'], dados.imagem);

  aba.appendRow(linha);
}

// Trava: o ID (K0000 / F0000) é calculado lendo a planilha. Sem trava,
// dois cadastros ao mesmo tempo recebiam o MESMO ID.
function cadastrar(p) {
  return comTrava(function () { return cadastrarSemTrava(p); });
}

function cadastrarSemTrava(p) {
  var filhos = [];
  try { filhos = JSON.parse(p.filhos || '[]'); } catch (e) {
    throw new Error('Não consegui ler os dados das crianças.');
  }
  if (!filhos.length) throw new Error('Cadastre pelo menos uma criança.');

  var tel = soDigitos(p.telefone);
  if (tel.length < 10) throw new Error('Informe o WhatsApp com DDD.');
  var resp = String(p.responsavel || '').trim();
  if (!resp) throw new Error('Informe o nome do responsável.');

  // não duplicar família
  var familia = acharFamiliaPorTelefone(tel, p._familias);
  var idFamilia;
  var familiaNova = false;
  var linhaFamilia = 0;

  if (!familia) {
    idFamilia = criarFamilia({
      responsavel: resp,
      telefone: tel,
      email: p.email || '',
      parentesco: p.parentesco || '',
      ciencia: p.ciencia || '',
      lgpd: p.lgpd || 'Sim',
      visitante: p.visitante ? true : false
    }, p._familias);
    familiaNova = true;
    linhaFamilia = criarFamilia.ultimaLinha || 0;
  } else {
    idFamilia = familia.id;
    // atualiza o que veio e estava vazio
    if (p.email || p.parentesco || p.ciencia) {
      atualizarFamilia({
        telefone: tel, email: p.email, parentesco: p.parentesco,
        ciencia: p.ciencia, id: idFamilia
      });
    }
  }

  var aba = garantirAba(ABA_CRIANCAS, CAB_CRIANCAS);
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  var existentes = lerCriancas();
  var usados = {};                       // os códigos saem da mesma leitura (uma a menos)
  existentes.forEach(function (c) { if (c.codigo) usados[String(c.codigo).toUpperCase()] = true; });
  var proximo = 1;
  existentes.forEach(function (c) {
    var n = parseInt(String(c.id || '').replace(/\D/g, ''), 10);
    if (!isNaN(n) && n >= proximo) proximo = n + 1;
  });

  var criados = [];
  for (var i = 0; i < filhos.length; i++) {
    var f = filhos[i];
    var v = validarFilho(f);

    // foto que veio junto (vem do celular já comprimida)
    var fotoDeste = String(f.foto || '').trim();

    // já existe nesta família? (mesmo nome e mesma data) -> não duplica
    var jaTem = existentes.filter(function (c) {
      return c.familia === idFamilia &&
             normalizar(c.nome) === normalizar(v.nome) &&
             c.nascimentoTxt === Utilities.formatDate(v.nasc, Session.getScriptTimeZone(), 'dd/MM/yyyy');
    })[0];

    if (jaTem) {
      criados.push({ id: jaTem.id, nome: jaTem.nome, sala: jaTem.sala, codigo: jaTem.codigo, jaExistia: true });
      continue;
    }

    var id = 'K' + pad(reservarNumero('ultimoIdCrianca', proximo), 4);
    proximo = parseInt(id.slice(1), 10) + 1;
    var codigo = codigoPermanente(usados);

    gravarCrianca(aba, cab, {
      id: id,
      codigo: codigo,
      nome: v.nome,
      nasc: v.nasc,
      idade: v.idade,
      sexo: f.sexo || '',
      familia: idFamilia,
      responsavel: resp,
      telefone: tel,
      alergia: String(f.alergia || '').trim(),
      qualAlergia: String(f.qualAlergia || '').trim(),
      restricao: String(f.restricao || '').trim(),
      qualRestricao: String(f.qualRestricao || '').trim(),
      necessidade: String(f.necessidade || '').trim(),
      categoria: String(f.categoria || '').trim(),
      qualNecessidade: String(f.qualNecessidade || '').trim(),
      orientacao: String(f.orientacao || '').trim(),
      autorizados: String(f.autorizados || '').trim(),
      imagem: v.imagem
    });

    // pessoas autorizadas a buscar
    var auts = [];
    try { auts = JSON.parse(f.autorizadosLista || '[]'); } catch (e) { auts = []; }
    auts.forEach(function (a) {
      if (a && String(a.nome || '').trim()) {
        gravarAutorizadoLinha({ familia: idFamilia, crianca: id, nome: a.nome,
          telefone: a.telefone, parentesco: a.parentesco });
      }
    });

    // grava a foto na hora, para o cadastro já nascer completo.
    // Se falhar, NÃO esconde: o pai precisa saber que falta a foto.
    var fotoOk = false;
    var fotoErro = '';
    if (fotoDeste) {
      try { salvarFoto({ id: id, foto: fotoDeste, _criancaNova: true }); fotoOk = true; }
      catch (e) { fotoOk = false; fotoErro = String(e.message || e); }
    }

    criados.push({
      id: id, nome: v.nome, sala: salaDaIdade(v.idade),
      idade: v.idade, codigo: codigo, familia: idFamilia,
      foto: fotoOk, fotoErro: fotoErro
    });
  }

  return {
    ok: true,
    _linhaFamilia: linhaFamilia,
    familia: idFamilia,
    familiaNova: familiaNova,
    responsavel: resp,
    telefone: tel,
    criados: criados
  };
}


/* ==========================================================
 * AUTORIZADOS A BUSCAR
 * ========================================================== */
function gravarAutorizadoLinha(a) {
  var aba = garantirAba(ABA_AUTORIZADOS, CAB_AUTORIZADOS);
  aba.appendRow([
    a.familia || '', a.crianca || '', String(a.nome || '').trim(),
    soDigitos(a.telefone), String(a.parentesco || '').trim(), 'Sim'
  ]);
}

function lerAutorizados() {
  var aba = planilha().getSheetByName(ABA_AUTORIZADOS);
  if (!aba || aba.getLastRow() < 2) return [];
  var d = aba.getDataRange().getValues();
  var cab = d[0];
  var cFam = acharColuna(cab, ['familia']);
  var cCri = acharColuna(cab, ['id da crianca', 'crianca']);
  var cNome = acharColuna(cab, ['nome']);
  var cTel = acharColuna(cab, ['telefone']);
  var cPar = acharColuna(cab, ['parentesco']);
  var cAtivo = acharColuna(cab, ['ativo']);
  var out = [];
  for (var i = 1; i < d.length; i++) {
    var nome = String(d[i][cNome] || '').trim();
    if (!nome) continue;
    out.push({
      linha: i + 1,
      familia: String(d[i][cFam] || '').trim(),
      crianca: String(d[i][cCri] || '').trim(),
      nome: nome,
      telefone: soDigitos(d[i][cTel]),
      parentesco: String(d[i][cPar] || '').trim(),
      ativo: cAtivo >= 0 ? ehSim(d[i][cAtivo], true) : true
    });
  }
  return out;
}

function listarAutorizados(p) {
  var idCrianca = String(p.crianca || '').trim();
  var idFamilia = String(p.familia || '').trim();
  var todos = lerAutorizados().filter(function (a) {
    if (!a.ativo) return false;
    if (idCrianca) return a.crianca === idCrianca;
    return a.familia === idFamilia;
  });
  return { autorizados: todos };
}

function salvarAutorizado(p) {
  var familia = String(p.familia || '').trim();
  var crianca = String(p.crianca || '').trim();
  var nome = String(p.nome || '').trim();
  if (!familia) throw new Error('Família não identificada.');
  if (!nome) throw new Error('Informe o nome da pessoa autorizada.');

  // já existe? atualiza em vez de duplicar
  var existente = lerAutorizados().filter(function (a) {
    return a.familia === familia && a.crianca === crianca &&
           normalizar(a.nome) === normalizar(nome);
  })[0];

  if (existente) {
    var aba = planilha().getSheetByName(ABA_AUTORIZADOS);
    var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
    var cT = acharColuna(cab, ['telefone']);
    var cP = acharColuna(cab, ['parentesco']);
    if (cT >= 0) aba.getRange(existente.linha, cT + 1).setValue(soDigitos(p.telefone));
    if (cP >= 0) aba.getRange(existente.linha, cP + 1).setValue(String(p.parentesco || ''));
    return { ok: true, atualizado: true };
  }

  gravarAutorizadoLinha({
    familia: familia, crianca: crianca, nome: nome,
    telefone: p.telefone, parentesco: p.parentesco
  });
  return { ok: true, criado: true };
}

function excluirAutorizado(p) {
  var familia = String(p.familia || '').trim();
  var nome = String(p.nome || '').trim();
  if (!familia || !nome) throw new Error('Informe quem remover.');

  var alvo = lerAutorizados().filter(function (a) {
    return a.familia === familia && normalizar(a.nome) === normalizar(nome);
  })[0];
  if (!alvo) throw new Error('Não encontrei essa pessoa.');

  var aba = planilha().getSheetByName(ABA_AUTORIZADOS);
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  var cAtivo = acharColuna(cab, ['ativo']);
  if (cAtivo >= 0) {
    aba.getRange(alvo.linha, cAtivo + 1).setValue('Não');   // nunca apaga: histórico
  } else {
    aba.deleteRow(alvo.linha);
  }
  return { ok: true };
}


/* ==========================================================
 * ACESSO DA FAMÍLIA
 * O telefone sozinho não basta: pede o código de uma das
 * crianças. Assim ninguém abre o cadastro de outra família.
 * ========================================================== */
/* Busca para a recepção (fila).
 * Devolve o mínimo para reconhecer a criança: nome, sala, idade.
 * Nunca devolve telefone, endereço, alergia nem foto.
 */
function buscarNaFila(p) {
  var termo = normalizar(p.termo || '');
  if (termo.length < 3) return { achou: [], precisaMais: true };

  var fotos = mapaFotosSoIds();      // só precisa saber se tem foto
  var todas = lerCriancas().filter(function (c) { return c.ativo !== false; });

  var achou = todas.filter(function (c) {
    var n = normalizar(c.nome);
    if (n.indexOf(termo) === 0) return true;
    // também acha pelo começo de cada nome: "julia souza"
    return n.split(' ').some(function (pedaco) { return pedaco.indexOf(termo) === 0; });
  });

  achou.sort(function (a, b) {
    var na = normalizar(a.nome), nb = normalizar(b.nome);
    var ia = na.indexOf(termo) === 0 ? 0 : 1;
    var ib = nb.indexOf(termo) === 0 ? 0 : 1;
    if (ia !== ib) return ia - ib;
    return na < nb ? -1 : 1;
  });

  return {
    achou: achou.slice(0, 12).map(function (c) {
      return {
        id: c.id,
        nome: c.nome,
        sala: c.sala,
        idade: c.idade,
        foto: !!fotos[c.id],
        falta: pendenciasDoCadastro(c, fotos)
      };
    }),
    total: achou.length
  };
}

function dadosFamilia(p) {
  var familia = null;
  if (p.id) {
    familia = lerFamilias().filter(function (f) { return f.id === String(p.id); })[0];
  }
  if (!familia && p.telefone) familia = acharFamiliaPorTelefone(p.telefone);
  if (!familia) throw new Error('Família não encontrada.');

  // conferência: precisa de um código de 3 caracteres de alguma criança
  if (p.codigo) {
    var c = linhaPorCodigo(p.codigo);
    if (!c || c.familia !== familia.id) {
      throw new Error('Código não confere com esta família.');
    }
  }

  var filhos = porFamilia(familia.id).filter(function (c) { return c.ativo; });
  var auts = lerAutorizados().filter(function (a) {
    return a.familia === familia.id && a.ativo;
  });
  var fotos = fotosDe(filhos.map(function (c) { return c.id; }));

  // chamados em aberto: é o que faz o pai ver que está sendo acionado
  var chamadosDeHoje = {};
  try {
    lerChamados({}).chamados.forEach(function (ch) {
      if (ch.situacao !== 'Atendido' && ch.idCrianca) chamadosDeHoje[ch.idCrianca] = ch;
    });
  } catch (e) { chamadosDeHoje = {}; }

  return {
    ok: true,
    familia: {
      id: familia.id,
      responsavel: familia.responsavel,
      telefone: familia.telefone,
      email: familia.email,
      parentesco: familia.parentesco,
      ciencia: familia.ciencia,
      primeiraVisita: familia.primeiraVisita,
      ultimaVisita: familia.ultimaVisita,
      visitas: familia.visitas,
      visitante: familia.visitante
    },
    criancas: filhos.map(function (c) {
      var st = comStatusDoDia(c);          // presente, entrada, saída, código do dia
      return {
        id: c.id, nome: c.nome,
        // o cartão mostra o código do dia; o fixo vai separado
        codigo: st.codigo,
        codigoFixo: c.codigo,
        sala: c.sala, idade: c.idade,
        foto: fotos[c.id] || '',
        // o que falta para o check-in (foto do rosto): a tela pede na hora
        falta: (st.presente || st.saida) ? [] : pendenciasDoCadastro(c, fotos),
        presente: st.presente,
        entrada: st.entrada,
        saida: st.saida,
        responsavel: String(familia.responsavel || ''),
        chamado: chamadosDeHoje[c.id] || null,
        nascimento: c.nascimentoTxt, sexo: c.sexo,
        imagem: c.imagem,
        alergia: c.alergia, qualAlergia: c.qualAlergia,
        restricao: c.restricao, qualRestricao: c.qualRestricao,
        necessidade: c.necessidade, qualNecessidade: c.qualNecessidade,
        orientacao: c.orientacao,
        necessidadeTexto: c.necessidadeTexto,
        autorizados: auts.filter(function (a) { return a.crianca === c.id; })
          .map(function (a) { return { nome: a.nome, telefone: a.telefone, parentesco: a.parentesco }; })
      };
    })
  };
}

function atualizarFamilia(p) {
  var familia = null;
  if (p.id) {
    familia = lerFamilias().filter(function (f) { return f.id === String(p.id); })[0];
  }
  if (!familia && p.telefone) familia = acharFamiliaPorTelefone(p.telefone);
  if (!familia) throw new Error('Família não encontrada.');

  var aba = planilha().getSheetByName(ABA_FAMILIAS);
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];

  function poe(termos, valor) {
    if (valor === undefined || valor === null || valor === '') return;
    var col = acharColuna(cab, termos);
    if (col >= 0) aba.getRange(familia.linha, col + 1).setValue(valor);
  }
  poe(['responsavel'], String(p.responsavel || '').trim());
  poe(['email', 'e mail'], String(p.email || '').trim());
  poe(['parentesco'], String(p.parentesco || '').trim());
  poe(['ciencia'], String(p.ciencia || '').trim());

  return { ok: true };
}

// Trava: o ID (K0000 / F0000) é calculado lendo a planilha. Sem trava,
// dois cadastros ao mesmo tempo recebiam o MESMO ID.
function adicionarCrianca(p) {
  return comTrava(function () { return adicionarCriancaSemTrava(p); });
}

function adicionarCriancaSemTrava(p) {
  var familia = lerFamilias().filter(function (f) { return f.id === String(p.familia || ''); })[0];
  if (!familia) throw new Error('Família não encontrada.');

  var f = {};
  try { f = JSON.parse(p.crianca || '{}'); } catch (e) { throw new Error('Dados inválidos.'); }
  var v = validarFilho(f);

  var existentes = porFamilia(familia.id);
  var jaTem = existentes.filter(function (c) {
    return normalizar(c.nome) === normalizar(v.nome) &&
           c.nascimentoTxt === Utilities.formatDate(v.nasc, Session.getScriptTimeZone(), 'dd/MM/yyyy');
  })[0];
  if (jaTem) throw new Error('Essa criança já está cadastrada nesta família.');

  var aba = garantirAba(ABA_CRIANCAS, CAB_CRIANCAS);
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  var codigo = codigoPermanente();

  gravarCrianca(aba, cab, {
    id: proximoIdCrianca(),
    codigo: codigo,
    nome: v.nome,
    nasc: v.nasc,
    idade: v.idade,
    sexo: f.sexo || '',
    familia: familia.id,
    responsavel: familia.responsavel,
    telefone: familia.telefone,
    alergia: String(f.alergia || '').trim(),
    qualAlergia: String(f.qualAlergia || '').trim(),
    restricao: String(f.restricao || '').trim(),
    qualRestricao: String(f.qualRestricao || '').trim(),
    necessidade: String(f.necessidade || '').trim(),
    qualNecessidade: String(f.qualNecessidade || '').trim(),
    orientacao: String(f.orientacao || '').trim(),
    imagem: v.imagem
  });

  var auts = [];
  try { auts = JSON.parse(f.autorizadosLista || '[]'); } catch (e) { auts = []; }
  var nova = null;
  var criadas = lerCriancas().filter(function (c) { return c.codigo === codigo; })[0];
  if (criadas) nova = criadas;

  auts.forEach(function (a) {
    if (a && String(a.nome || '').trim()) {
      gravarAutorizadoLinha({
        familia: familia.id, crianca: nova ? nova.id : '',
        nome: a.nome, telefone: a.telefone, parentesco: a.parentesco
      });
    }
  });

  return { ok: true, crianca: nova ? {
    id: nova.id, nome: nova.nome, codigo: nova.codigo, sala: nova.sala, idade: nova.idade
  } : null };
}

function atualizarCrianca(p) {
  var c = acharCrianca(p.id);
  if (!c) throw new Error('Criança não encontrada.');

  var aba = planilha().getSheetByName(ABA_CRIANCAS);
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  function poe(termos, valor) {
    if (valor === undefined || valor === null) return;
    var col = acharColuna(cab, termos);
    if (col >= 0) aba.getRange(c.linha, col + 1).setValue(valor);
  }

  if (p.imagem !== undefined) poe(['uso de imagem', 'imagem'], String(p.imagem));
  if (p.alergia !== undefined) poe(['alergia'], String(p.alergia));
  if (p.qualAlergia !== undefined) poe(['qual alergia'], String(p.qualAlergia));
  if (p.restricao !== undefined) poe(['restricao alimentar'], String(p.restricao));
  if (p.qualRestricao !== undefined) poe(['qual restricao'], String(p.qualRestricao));
  if (p.necessidade !== undefined) {
    poe(['necessidade de cuidado especifico', 'necessidade especifica'], String(p.necessidade));
  }
  if (p.categoria !== undefined) poe(['categoria'], String(p.categoria));
  if (p.qualNecessidade !== undefined) poe(['qual necessidade'], String(p.qualNecessidade));
  if (p.orientacao !== undefined) poe(['orientacao aos professores', 'orientacao'], String(p.orientacao));
  if (p.sexo !== undefined) poe(['sexo'], String(p.sexo));

  return { ok: true };
}

function desativarCrianca(p) {
  var c = acharCrianca(p.id);
  if (!c) throw new Error('Criança não encontrada.');
  var aba = planilha().getSheetByName(ABA_CRIANCAS);
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  var col = acharColuna(cab, ['ativo']);
  if (col >= 0) aba.getRange(c.linha, col + 1).setValue('Não');
  return { ok: true };
}

function salvarImagem(p) {
  var c = acharCrianca(p.id);
  if (!c) throw new Error('Criança não encontrada.');
  var v = String(p.valor || '').trim();
  if (!v) throw new Error('Escolha Sim ou Não.');
  var aba = planilha().getSheetByName(ABA_CRIANCAS);
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  var col = acharColuna(cab, ['uso de imagem', 'imagem']);
  if (col >= 0) aba.getRange(c.linha, col + 1).setValue(v);
  return { ok: true };
}


/* ==========================================================
 * CHECK-IN
 * ========================================================== */
function abrirCheckin(params) {
  var id = String(params.id || '').trim();
  if (!id) throw new Error('Escolha a criança.');

  var crianca = params._crianca || acharCrianca(id);
  if (!crianca) throw new Error('Criança não encontrada.');

  var telDia = soDigitos(params.telefone);
  if (telDia.length < 10) {
    throw new Error('Informe o seu WhatsApp para fazer o check-in.');
  }

  // O código é ÚNICO POR CRIANÇA E POR CULTO: se ela já fez check-in
  // neste mesmo culto hoje, devolve o mesmo código. Em outro culto do
  // mesmo dia, gera um código novo.
  var cultoAgora = String(params.culto || cultoDaFicha(new Date())).trim() || 'Outro';
  // (a aba Checkins só é lida dentro da trava, mais abaixo)

  var falta = pendenciasDoCadastro(crianca, params._fotos);
  if (falta.length) {
    var err = new Error(textoPendencia(falta, crianca.nome));
    err.falta = falta;
    err.id = crianca.id;
    throw err;
  }

  var codigoDia = '';

  var idadeCulto = crianca.nascimento ? idadeEm(crianca.nascimento, new Date()) : crianca.idade;
  var cultoFicha = cultoAgora;
  var sala = salaDoCulto(idadeCulto, cultoFicha);
  if (!turmaValida(idadeCulto)) {
    throw new Error('Esta criança está com ' + idadeCulto +
      ' anos, fora das turmas do Kids. Procure a equipe.');
  }

  var aba = garantirAba(ABA_CHECKINS, CAB_CHECKINS);
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  var linha = [];
  for (var c = 0; c < cab.length; c++) linha.push('');
  function poe(termos, valor) {
    var col = acharColuna(cab, termos);
    if (col >= 0) linha[col] = valor;
  }
  var agora = new Date();
  poe(['carimbo'], agora);
  poe(['id da crianca', 'id'], crianca.id);
  poe(['nome'], crianca.nome);
  poe(['sala'], sala);
  poe(['codigo'], codigoDia);             // o cartão mostra este
  poe(['codigo do dia'], codigoDia);      // muda a cada check-in
  poe(['entrada'], agora);
  poe(['saida'], '');
  poe(['culto'], cultoFicha);
  poe(['observacao'], '');
  poe(['registrado por'], String(params.quem || ''));
  poe(['whatsapp do dia'], telDia);
  poe(['retirado por'], '');
  poe(['parentesco de quem retirou'], '');
  if (params.trazidoPor) {
    poe(['trazido por'], String(params.trazidoPor).trim());
    poe(['parentesco de quem trouxe'], String(params.parentescoTrouxe || '').trim());
  }

  // Grava sob trava. Usa appendRow (o servidor calcula a linha) e não
  // getLastRow(): o getLastRow vinha com valor em cache dentro de cada
  // execução, então duas execuções calculavam a MESMA linha e uma
  // sobrescrevia a outra. Era isso que perdia check-in.
  // Dentro da trava: confere DE NOVO se ela já entrou neste culto (pai e
  // voluntário podem fazer ao mesmo tempo) e sorteia o código do dia com a
  // lista fresquinha — assim nunca sai linha dobrada nem código repetido.
  var jaFeito = comTrava(function () {
    // uma leitura da aba Checkins por vez na fila (irmãos usam a mesma)
    var agoraHoje = checkinsDaTrava();
    for (var q = 0; q < agoraHoje.length; q++) {
      if (agoraHoje[q].id === id && String(agoraHoje[q].culto || '').trim() === cultoAgora) return agoraHoje[q];
    }
    codigoDia = codigoDoDiaLivre(agoraHoje);
    poe(['codigo'], codigoDia);
    poe(['codigo do dia'], codigoDia);
    planilha().getSheetByName(ABA_CHECKINS).appendRow(linha);
    agoraHoje.push({ id: id, culto: cultoAgora, codigo: codigoDia, codigoDia: codigoDia,
                     sala: sala, telefoneDia: telDia });
    return null;
  });
  if (jaFeito) {
    return {
      ok: true, jaEstava: true, id: crianca.id, nome: crianca.nome,
      codigo: jaFeito.codigoDia || jaFeito.codigo, codigoFixo: crianca.codigo,
      sala: jaFeito.sala, telefoneDia: jaFeito.telefoneDia || ''
    };
  }

  // marca a visita da família (no lote, é feito uma vez só, depois da fila)
  if (!params._semVisita) {
    var familia = lerFamilias().filter(function (f) { return f.id === crianca.familia; })[0];
    if (familia) tocarVisita(familia);
  }

  return {
    ok: true, id: crianca.id, nome: crianca.nome,
    codigo: codigoDia,            // o pai mostra ESTE
    codigoFixo: crianca.codigo,   // identidade, se precisar
    sala: sala, idade: idadeCulto, foto: !!lerFotoRapido(crianca.id)
  };
}

/* O que falta no cadastro para a criança poder entrar na sala.
 * Hoje: foto do rosto. É o que permite reconhecer a criança na porta.
 */
function pendenciasDoCadastro(crianca, fotos) {
  var falta = [];
  // o mapa pode vir pronto (check-in em lote) para não ler a aba N vezes
  var temFoto = fotos ? !!fotos[crianca.id] : !!lerFotoRapido(crianca.id);
  if (!temFoto) falta.push('foto');
  if (!crianca.nascimento) falta.push('nascimento');
  return falta;
}

function textoPendencia(falta, nome) {
  var n = nome || 'esta criança';
  if (falta.indexOf('foto') >= 0) {
    return 'Falta a foto do rosto de ' + n + '. Sem ela não é possível fazer o check-in.';
  }
  if (falta.indexOf('nascimento') >= 0) {
    return 'Falta a data de nascimento de ' + n + '.';
  }
  return 'O cadastro está incompleto.';
}

function fazerCheckin(p) {
  var r = abrirCheckin(p);
  atualizarPresencasLogo();
  return r;
}

// Check-in de várias crianças de uma vez (a família seleciona quem vai)
function checkinVarias(p) {
  var ids = String(p.ids || '').split(/[,;]/)
    .map(function (x) { return x.trim(); })
    .filter(function (x) { return !!x; });
  if (!ids.length) throw new Error('Escolha pelo menos uma criança.');

  var tel = soDigitos(p.telefone);
  if (tel.length < 10) throw new Error('Informe o seu WhatsApp para fazer o check-in.');

  var fotos = mapaFotosSoIds();   // só precisa saber se tem foto
  var cadastro = {};
  lerCriancas().forEach(function (c) { cadastro[c.id] = c; });   // lida uma vez, fora da fila
  var out = [];
  var erros = [];
  // os irmãos entram juntos, numa vez só da fila — e dentro dela só o essencial
  comTrava(function () {
    ids.forEach(function (id) {
      try {
        out.push(abrirCheckin({ id: id, telefone: tel, culto: p.culto, _fotos: fotos,
                                _crianca: cadastro[id], _semVisita: true }));
      } catch (e) {
        erros.push(e.message);
      }
    });
  });
  // visita da família: depois da fila, uma vez só
  try {
    var c0 = cadastro[(out[0] || {}).id];
    if (c0) {
      var fam0 = lerFamilias().filter(function (f) { return f.id === c0.familia; })[0];
      if (fam0) tocarVisita(fam0);
    }
  } catch (e) {}

  atualizarPresencasLogo();

  if (!out.length) throw new Error(erros[0] || 'Não consegui registrar o check-in.');
  return { ok: true, criancas: out, erros: erros };
}


/* ==========================================================
 * CHECK-OUT
 * ========================================================== */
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
  var cQuem = acharColuna(cab, ['retirado por']);
  var cCodDia = acharColuna(cab, ['codigo do dia']);
  var cConf = acharColuna(cab, ['conferido em']);
  var cConfPor = acharColuna(cab, ['conferido por']);
  var cPar = acharColuna(cab, ['parentesco de quem retirou']);

  var agora = new Date();
  var achou = false;
  var jaSaiu = false;
  for (var i = dados.length - 1; i >= 1; i--) {
    var ent = dados[i][cEnt];
    if (!(ent instanceof Date) || !mesmoDia(ent, agora)) continue;
    if (String(dados[i][cId] || '').trim() !== id) continue;
    if (dados[i][cSai] instanceof Date) { jaSaiu = true; continue; }  // já saiu

    // Tudo dentro da trava e revalidando a linha: entre o laço de leitura
    // e a escrita, outra execução pode ter registrado a saída.
    // Antes, a checagem "já saiu" acontecia fora da trava — dois check-outs
    // simultâneos passavam os dois e sobrescreviam o horário.
    achou = comTrava(function () {
      var atual = aba.getRange(i + 1, cSai + 1).getValue();
      if (atual instanceof Date) return false;         // alguém já registrou

      aba.getRange(i + 1, cSai + 1).setValue(agora).setNumberFormat('HH:mm');
      if (cQuem >= 0) {
        aba.getRange(i + 1, cQuem + 1).setValue(String(p.quem || 'Responsável'));
      }
      if (cPar >= 0) {
        aba.getRange(i + 1, cPar + 1).setValue(String(p.parentesco || ''));
      }
      SpreadsheetApp.flush();
      return true;
    });

    if (!achou) {
      throw new Error('Esta criança já teve a saída registrada.');
    }
    break;
  }

  if (!achou) {
    throw new Error(jaSaiu
      ? 'Esta criança já teve a saída registrada.'
      : 'Esta criança não está com check-in aberto hoje.');
  }

  atualizarPresencasLogo();
  return { ok: true, hora: horaTxt(agora) };
}

function marcarSaida(p) {
  var r = fazerCheckout({ id: p.id, quem: p.quem || 'Voluntário', parentesco: p.parentesco || '' });
  return { ok: true, hora: r.hora, porVoluntario: true };
}



/* ==========================================================
 * FOTO DO ROSTO DA CRIANÇA
 * Guardada como miniatura em base64 na aba Fotos (uma linha
 * por criança). O voluntário vê a foto no check-in e no
 * check-out, embaixo dela o nome e o código do dia.
 * NÃO vai para pasta pública: fica na própria planilha.
 * ========================================================== */
function salvarFoto(p) {
  var id = String(p.id || '').trim();
  if (!id) throw new Error('Criança não identificada.');

  if (!p._criancaNova) {                 // no cadastro a criança acabou de ser criada
    var c = acharCrianca(id);
    if (!c) throw new Error('Criança não encontrada.');
  }

  var dados = String(p.foto || '').trim();
  if (!dados) throw new Error('Nenhuma foto recebida.');

  // aceita "data:image/jpeg;base64,..." ou o base64 puro
  var base64 = String(dados).trim();
  var corte = base64.indexOf('base64,');
  if (corte >= 0) base64 = base64.substring(corte + 7);
  base64 = base64.split('\n').join('').split('\r').join('').split(' ').join('');
  if (base64.length < 100) throw new Error('A foto chegou vazia.');
  if (base64.length > 45000) {
    throw new Error('A foto está grande demais. Tente novamente.');
  }

  var aba = garantirAba(ABA_FOTOS, CAB_FOTOS);
  var achouLinha = -1;

  comTrava(function () {
    // procura só na coluna A (antes lia todas as fotos: muito lento)
    aba = planilha().getSheetByName(ABA_FOTOS);
    var n = aba.getLastRow();
    if (n >= 2) {
      var ids = aba.getRange(2, 1, n - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (String(ids[i][0] || '').trim() === id) { achouLinha = i + 2; break; }
      }
    }
    if (achouLinha > 0) {
      aba.getRange(achouLinha, 2).setValue(base64);
      aba.getRange(achouLinha, 3).setValue(new Date());
    } else {
      aba.appendRow([id, base64, new Date()]);
    }
    SpreadsheetApp.flush();
  });
  esquecerCache('fotoIds');
  try { CacheService.getScriptCache().put(chaveFoto(id), base64, 21600); } catch (e) {}
  return { ok: true, atualizada: achouLinha > 0, criada: achouLinha < 0 };
}

function lerFoto(p) {
  var id = String(p.id || '').trim();
  if (!id) return { foto: '' };
  return { foto: fotosDe([id])[id] || '' };
}

// só para saber SE tem foto: lê a lista de quem tem foto (sem as imagens)
function lerFotoRapido(id) {
  return mapaFotosSoIds()[String(id || '').trim()] ? 'sim' : '';
}

function mapaFotos() { return mapaFotosDaPlanilha(); }
function mapaFotosDaPlanilha() {
  var aba = planilha().getSheetByName(ABA_FOTOS);
  var out = {};
  if (!aba || aba.getLastRow() < 2) return out;
  var d = aba.getDataRange().getValues();
  for (var i = 1; i < d.length; i++) {
    var id = String(d[i][0] || '').trim();
    if (id && d[i][1]) out[id] = String(d[i][1]);
  }
  return out;
}

/* Código do dia: muda a cada check-in, único naquele dia.
 * É o que o pai mostra na tela e o que o voluntário vê na lista.
 */
function codigoDoDia(dia) {
  var usados = {};
  var aba = planilha().getSheetByName(ABA_CHECKINS);
  if (aba && aba.getLastRow() > 1) {
    var d = aba.getDataRange().getValues();
    var cab = d[0];
    var cCod = acharColuna(cab, ['codigo do dia']);
    var cEnt = acharColuna(cab, ['entrada']);
    for (var i = 1; i < d.length; i++) {
      var ent = d[i][cEnt];
      if (!(ent instanceof Date) || !mesmoDia(ent, dia)) continue;
      var k = String(d[i][cCod] || '').trim().toUpperCase();
      if (k) usados[k] = true;
    }
  }
  for (var t = 0; t < 500; t++) {
    var c = '';
    for (var j = 0; j < 3; j++) {
      c += ALFABETO_CODIGO.charAt(Math.floor(Math.random() * ALFABETO_CODIGO.length));
    }
    if (!usados[c]) return c;
  }
  throw new Error('Não consegui gerar o código do dia.');
}

/* ==========================================================
 * LEITURA DO DIA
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
  var cQuem = acharColuna(cab, ['retirado por']);
  var cCodDia = acharColuna(cab, ['codigo do dia']);
  var cConf = acharColuna(cab, ['conferido em']);
  var cConfPor = acharColuna(cab, ['conferido por']);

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
      codigoDia: cCodDia >= 0 ? String(l[cCodDia] || '').trim() : String(l[cCod] || '').trim(),
      entrada: horaTxt(ent),
      saida: sai instanceof Date ? horaTxt(sai) : '',
      observacao: cObs >= 0 ? String(l[cObs] || '') : '',
      telefoneDia: cTelDia >= 0 ? soDigitos(l[cTelDia]) : '',
      culto: cCulto >= 0 ? String(l[cCulto] || '').trim() : '',
      retiradoPor: cQuem >= 0 ? String(l[cQuem] || '').trim() : '',
      conferidoEm: (cConf >= 0 && l[cConf] instanceof Date) ? horaTxt(l[cConf]) : '',
      conferidoPor: cConfPor >= 0 ? String(l[cConfPor] || '').trim() : ''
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
    codigo: (meu && meu.codigoDia) ? meu.codigoDia : crianca.codigo,
    codigoFixo: crianca.codigo,
    sala: crianca.sala,
    idade: crianca.idade,
    responsavel: crianca.responsavel || '',   // nome do pai/mãe na tela
    necessidade: crianca.necessidadeTexto,
    imagem: crianca.imagem,
    foto: !!lerFotoRapido(crianca.id),
    falta: pendenciasDoCadastro(crianca),
    presente: !!meu,
    entrada: meu ? meu.entrada : '',
    saida: meu ? meu.saida : '',
    observacao: meu ? meu.observacao : ''
  };
}

function resumoDoDia() {
  var hoje = lerCheckinsDoDia(new Date());
  var porSala = {};
  salasAtuais().forEach(function (s) { porSala[s.nome] = 0; });
  var presentes = 0;
  hoje.forEach(function (c) {
    porSala[c.sala] = (porSala[c.sala] || 0) + 1;
    if (!c.saida) presentes++;
  });
  return {
    data: hojeTxt(), total: hoje.length, presentes: presentes,
    sairam: hoje.length - presentes, porSala: porSala
  };
}


/* ==========================================================
 * BUSCAS
 * ========================================================== */
function buscarPorTelefone(telefone) {
  var familia = acharFamiliaPorTelefone(telefone);
  if (!familia) return { encontrou: false, criancas: [] };
  var filhos = porFamilia(familia.id).filter(function (c) { return c.ativo; });
  if (!filhos.length) return { encontrou: false, criancas: [] };
  return {
    encontrou: true,
    responsavel: familia.responsavel,
    familia: familia.id,
    criancas: filhos.map(function (c) { return comStatusDoDia(c); })
  };
}

function buscarPorNome(p) {
  var q = normalizar(p.q || '');
  if (q.length < 2) return { pessoas: [] };

  var todas = lerCriancas().filter(function (c) { return c.ativo; });
  var achadas = todas.filter(function (c) {
    return normalizar(c.nome).indexOf(q) !== -1;
  });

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


/* ==========================================================
 * PRESENÇAS (relatório por dia / culto / sala)
 * ========================================================== */
function atualizarPresencas() {
  var aba = garantirAba(ABA_PRESENCAS, CAB_PRESENCAS);

  var cks = planilha().getSheetByName(ABA_CHECKINS);
  if (!cks || cks.getLastRow() < 2) {
    aba.getRange(2, 1, Math.max(aba.getLastRow(), 2), CAB_PRESENCAS.length).clearContent();
    return { ok: true, linhas: 0 };
  }

  var cadastro = {};
  lerCriancas().forEach(function (c) { cadastro[c.id] = c; });

  var aulas = {};
  lerAulas().forEach(function (a) {
    var k = a.data + '|' + a.culto + '|' + a.sala;
    if (!aulas[k]) aulas[k] = [];
    aulas[k].push(a.voluntario);
  });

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
    var dia = Utilities.formatDate(ent, Session.getScriptTimeZone(), 'dd/MM/yyyy');
    var culto = String(l[cCulto] || 'Outro').trim() || 'Outro';
    var sala = String(l[cSala] || '').trim();

    linhas.push([
      dia,
      DIAS_SEMANA[new Date(ent).getDay()],
      culto, sala, nome,
      horaTxt(ent),
      sai instanceof Date ? horaTxt(sai) : '',
      obs ? 'Sim' : 'Não',
      obs,
      k.responsavel || '',
      doDia || soDigitos(k.telefone),
      (aulas[dia + '|' + culto + '|' + sala] || []).join(', ')
    ]);
  }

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


/* ==========================================================
 * VOLUNTÁRIOS
 * ========================================================== */
function lerEquipe() {
  return emCache('equipe', 120, lerEquipeDaPlanilha);
}
function lerEquipeDaPlanilha() {
  var aba = planilha().getSheetByName(ABA_EQUIPE);
  if (!aba || aba.getLastRow() < 2) return { pessoas: [], salas: listaDeSalas() };

  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cNome = acharColuna(cab, ['nome']);
  var cSala = acharColuna(cab, ['sala']);
  var cFunc = acharColuna(cab, ['funcao']);
  var cAvatar = acharColuna(cab, ['avatar']);
  var cSenhaVol = colunaExata(cab, COL_SENHA_VOL);
  var out = [];
  var vistos = {};
  // Lê a aba Salas UMA vez (antes lia uma vez por voluntário: ~10 s de espera)
  var ativas = salasAtuais().map(function (s) { return s.nome; });

  for (var i = 1; i < dados.length; i++) {
    var nome = String(dados[i][cNome] || '').trim();
    if (!nome) continue;
    var k = normalizar(nome);
    if (vistos[k]) continue;          // nunca duplica pessoa
    vistos[k] = true;

    var salasTxt = cSala >= 0 ? String(dados[i][cSala] || '').trim() : '';
    var salas = [];
    SALAS.forEach(function (s) {
      if (salasTxt.indexOf(s.nome) !== -1) salas.push(s.nome);
    });

    out.push({
      nome: nome,
      salas: ativas.filter(function (x) { return salas.indexOf(x) !== -1; }),
      funcao: cFunc >= 0 ? String(dados[i][cFunc] || '').trim() : '',
      avatar: cAvatar >= 0 ? String(dados[i][cAvatar] || '').trim() : '',
      temSenha: cSenhaVol >= 0 ? !!String(dados[i][cSenhaVol] || '').trim() : false
    });
  }
  return { pessoas: out, salas: listaDeSalas() };
}

/* Avatar do voluntário: só um código curto (o desenho é feito no site). */
function salvarAvatar(p) {
  var nome = String(p.nome || '').trim();
  var cod = String(p.avatar || '').trim();
  if (!nome) throw new Error('Escolha o seu nome primeiro.');
  if (!/^[a-z][0-9]{1,2}(\.[a-z][0-9]{1,2}){0,20}$/.test(cod)) throw new Error('Avatar inválido.');
  garantirColuna(ABA_EQUIPE, 'Avatar');
  var aba = planilha().getSheetByName(ABA_EQUIPE);
  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cNome = acharColuna(cab, ['nome']);
  var cAvatar = acharColuna(cab, ['avatar']);
  var alvo = normalizar(nome);
  for (var i = 1; i < dados.length; i++) {
    if (normalizar(dados[i][cNome]) === alvo) {
      aba.getRange(i + 1, cAvatar + 1).setValue(cod);
      SpreadsheetApp.flush();
      esquecerCache('equipe');
      return { ok: true, avatar: cod };
    }
  }
  throw new Error('Não achei o seu nome na lista da equipe.');
}

function listaDaSala(p) {
  var sala = String(p.sala || '').trim();
  if (!sala) throw new Error('Escolha a sala.');

  var culto = String(p.culto || '').trim();
  var aceitas = [sala];                 // a sala pedida
  var hoje = lerCheckinsDoDia(new Date());

  // Sala mista (ex.: Kids/Juniores) também enxerga quem tem check-in na
  // turma de origem, de antes dela existir. Nada de criança desaparecer.
  var salas = salasAtuais();
  var alvo = salas.filter(function (s) { return s.nome === sala; })[0];
  if (alvo && alvo.mistas && alvo.mistas.length) {
    salas.forEach(function (t) {
      if (t.mistas && t.mistas.length) return;
      if (t.min >= alvo.min && t.max <= alvo.max) aceitas.push(t.nome);
    });
  }

  var daSala = hoje.filter(function (c) {
    if (aceitas.indexOf(c.sala) === -1) return false;
    if (culto && c.culto && !mesmoCulto(c.culto, culto)) return false;
    return true;
  });

  var cadastro = {};
  lerCriancas().forEach(function (c) { cadastro[c.id] = c; });
  var fotos = fotosDe(daSala.map(function (c) { return c.id; }));   // só as fotos desta sala

  // chamados em aberto, para o voluntário ver que o pai já foi acionado
  var chamados = {};
  var abaCh = planilha().getSheetByName(ABA_CHAMADOS);
  if (abaCh && abaCh.getLastRow() > 1) {
    lerChamados({}).chamados.forEach(function (ch) {
      if (ch.situacao !== 'Atendido' && ch.idCrianca) chamados[ch.idCrianca] = ch;
    });
  }

  daSala = daSala.map(function (c) {
    var k = cadastro[c.id] || {};
    var doDia = soDigitos(c.telefoneDia);
    var doCad = soDigitos(k.telefone);
    return {
      linha: c.linha, id: c.id,
      nome: k.nome || c.nome,               // manda o cadastro, não o check-in
      sala: k.sala || c.sala,
      codigo: c.codigoDia || c.codigo,      // o do dia, é o que o pai mostra
      codigoFixo: k.codigo || '',
      foto: fotos[c.id] || '',
      entrada: c.entrada, saida: c.saida, observacao: c.observacao,
      responsavel: k.responsavel || '',
      idade: k.idade,
      necessidade: k.necessidadeTexto || '',
      telefone: doDia || doCad,
      telefoneDoCadastro: doCad,
      telefoneDoDia: doDia,
      telefoneAtualizado: !!(doDia && doDia !== doCad),
      retiradoPor: c.retiradoPor || '',
      conferidoEm: c.conferidoEm || '',
      conferidoPor: c.conferidoPor || '',
      chamado: chamados[c.id] || null
    };
  });

  var presentes = 0;
  daSala.forEach(function (c) { if (!c.saida) presentes++; });

  return {
    sala: sala, culto: culto, data: hojeTxt(),
    total: daSala.length, presentes: presentes, criancas: daSala
  };
}

function gravarObservacao(p) {
  var id = String(p.id || '').trim();
  if (!id) throw new Error('Criança não identificada.');

  var aba = planilha().getSheetByName(ABA_CHECKINS);
  if (!aba || aba.getLastRow() < 2) throw new Error('Nenhum check-in hoje.');

  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cId = acharColuna(cab, ['id da crianca', 'id']);
  var cEnt = acharColuna(cab, ['entrada']);
  var cObs = acharColuna(cab, ['observacao']);

  var agora = new Date();
  for (var i = dados.length - 1; i >= 1; i--) {
    var ent = dados[i][cEnt];
    if (!(ent instanceof Date) || !mesmoDia(ent, agora)) continue;
    if (String(dados[i][cId] || '').trim() !== id) continue;
    var texto = String(p.observacao || '').trim();
    aba.getRange(i + 1, cObs + 1).setValue(texto);
    registrarHistoricoObservacao(id, texto, p.quem, dados[i]);
    atualizarPresencasLogo();
    return { ok: true };
  }
  throw new Error('Check-in não encontrado para hoje.');
}



/* ==========================================================
 * HISTÓRICO DE OBSERVAÇÕES  (base para a área dos voluntários)
 *
 * Uma linha por observação, com data, culto, sala, criança, o
 * texto, quem registrou e quando. Guarda o histórico completo,
 * diferente da coluna "Observação" do check-in, que só tem a
 * última. Assim a segunda etapa lê o histórico sem precisar de
 * nada novo no cadastro.
 * ========================================================== */
function registrarHistoricoObservacao(idCrianca, texto, quem, linhaCheckin) {
  if (!texto) return;                      // nada a registrar

  var aba = garantirAba(ABA_OBSERVACOES, CAB_OBSERVACOES);

  var crianca = null;
  try { crianca = acharCrianca(idCrianca); } catch (e) { crianca = null; }

  // culto e sala vêm do próprio check-in
  var culto = '', sala = '';
  if (linhaCheckin) {
    var abaCk = planilha().getSheetByName(ABA_CHECKINS);
    if (abaCk) {
      var cab = abaCk.getRange(1, 1, 1, abaCk.getLastColumn()).getValues()[0];
      var cCulto = acharColuna(cab, ['culto']);
      var cSala = acharColuna(cab, ['sala']);
      if (cCulto >= 0) culto = String(linhaCheckin[cCulto] || '').trim();
      if (cSala >= 0) sala = String(linhaCheckin[cSala] || '').trim();
    }
  }

  var nome = crianca ? crianca.nome : '';
  var agora = new Date();
  var quemTxt = String(quem || '').trim();

  // se já existe observação desta criança neste culto hoje, atualiza em vez de duplicar
  if (aba.getLastRow() > 1) {
    var d = aba.getDataRange().getValues();
    var cab2 = d[0];
    var cData2 = acharColuna(cab2, ['data']);
    var cCulto2 = acharColuna(cab2, ['culto']);
    var cId2 = acharColuna(cab2, ['id da crianca']);
    var cObs2 = acharColuna(cab2, ['observacao']);
    var cQuem2 = acharColuna(cab2, ['registrado por']);
    var cReg2 = acharColuna(cab2, ['registrado em']);

    for (var k = d.length - 1; k >= 1; k--) {
      var dd = d[k][cData2];
      if (!(dd instanceof Date) || !mesmoDia(dd, agora)) continue;
      if (String(d[k][cId2] || '').trim() !== idCrianca) continue;
      if (String(d[k][cCulto2] || '').trim() !== culto) continue;

      aba.getRange(k + 1, cObs2 + 1).setValue(texto);
      if (cQuem2 >= 0) aba.getRange(k + 1, cQuem2 + 1).setValue(quemTxt);
      if (cReg2 >= 0) aba.getRange(k + 1, cReg2 + 1).setValue(agora);
      return;
    }
  }

  aba.appendRow([
    agora, culto, sala || (crianca ? crianca.sala : ''),
    idCrianca, nome, texto, quemTxt, agora
  ]);
}

/* Leitura do histórico, para a segunda etapa.
 * Já existe e é testada; a tela do voluntário só vai consumir.
 */
function lerHistorico(p) {
  var id = String((p && p.id) || '').trim();
  var aba = planilha().getSheetByName(ABA_OBSERVACOES);
  if (!aba || aba.getLastRow() < 2) return { observacoes: [] };

  var d = aba.getDataRange().getValues();
  var cab = d[0];
  var cData = acharColuna(cab, ['data']);
  var cCulto = acharColuna(cab, ['culto']);
  var cSala = acharColuna(cab, ['sala']);
  var cId = acharColuna(cab, ['id da crianca']);
  var cNome = acharColuna(cab, ['crianca', 'nome']);
  var cObs = acharColuna(cab, ['observacao']);
  var cQuem = acharColuna(cab, ['registrado por']);

  var out = [];
  for (var i = 1; i < d.length; i++) {
    if (id && String(d[i][cId] || '').trim() !== id) continue;
    out.push({
      data: d[i][cData] instanceof Date ? Utilities.formatDate(d[i][cData], Session.getScriptTimeZone(), 'dd/MM/yyyy') : String(d[i][cData] || ''),
      culto: String(d[i][cCulto] || '').trim(),
      sala: String(d[i][cSala] || '').trim(),
      idCrianca: String(d[i][cId] || '').trim(),
      crianca: String(d[i][cNome] || '').trim(),
      observacao: String(d[i][cObs] || '').trim(),
      registradoPor: String(d[i][cQuem] || '').trim()
    });
  }
  // mais recente primeiro
  out.reverse();
  return { observacoes: out };
}


/* ==========================================================
 * CHAMADO AO RESPONSÁVEL
 *
 * O voluntário aciona o pai (banheiro, choro, mal-estar).
 * Fica registrado: quem chamou, por quê, a que horas, quando o
 * pai avisou que estava indo e quando a criança foi atendida.
 * O pai vê o chamado na tela dele e responde ali.
 * ========================================================== */
function chamarResponsavel(p) {
  var id = String(p.id || '').trim();
  if (!id) throw new Error('Criança não identificada.');

  var crianca = acharCrianca(id);
  if (!crianca) throw new Error('Criança não encontrada.');

  var agora = new Date();
  var aba = garantirAba(ABA_CHAMADOS, CAB_CHAMADOS);
  var aberto = acharChamadoAberto(aba, id, agora);

  // já existe um chamado em andamento: atualiza o motivo em vez de duplicar
  if (aberto) {
    var cab0 = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
    var cM = acharColuna(cab0, ['motivo']);
    var cQ = acharColuna(cab0, ['chamado por']);
    if (cM >= 0 && p.motivo) aba.getRange(aberto.linha, cM + 1).setValue(String(p.motivo));
    if (cQ >= 0) aba.getRange(aberto.linha, cQ + 1).setValue(String(p.quem || 'Voluntário'));
    return { ok: true, jaAberto: true, linha: aberto.linha, desde: aberto.chamadoEm };
  }

  // culto e sala vêm do check-in de hoje
  var culto = '', sala = crianca.sala;
  var hoje = lerCheckinsDoDia(agora);
  hoje.forEach(function (c) {
    if (c.id === id) { culto = c.culto || ''; sala = c.sala || sala; }
  });

  var linha = [];
  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  for (var i = 0; i < cab.length; i++) linha.push('');
  function poe(termos, valor) {
    var col = acharColuna(cab, termos);
    if (col >= 0) linha[col] = valor;
  }
  poe(['data'], agora);
  poe(['culto'], culto);
  poe(['sala'], sala);
  poe(['id da crianca', 'id'], id);
  poe(['crianca', 'nome'], crianca.nome);
  poe(['motivo'], String(p.motivo || 'Outro'));
  poe(['chamado por'], String(p.quem || 'Voluntário'));
  poe(['chamado em'], agora);
  poe(['pai avisou'], '');
  poe(['aviso em'], '');
  poe(['resposta do responsavel', 'resposta'], '');
  poe(['respondido em'], '');
  poe(['atendido'], '');
  poe(['situacao'], 'Aguardando');

  aba.appendRow(linha);
  var ln = aba.getLastRow();
  var cData = acharColuna(cab, ['data']);
  if (cData >= 0) aba.getRange(ln, cData + 1).setNumberFormat('dd/MM/yyyy');
  // hora tem de sair como hora, não como data
  ['chamado em', 'aviso em', 'respondido em'].forEach(function (t) {
    var c = acharColuna(cab, [t]);
    if (c >= 0) aba.getRange(ln, c + 1).setNumberFormat('HH:mm');
  });

  return { ok: true, linha: ln, hora: horaTxt(agora), motivo: String(p.motivo || 'Outro') };
}

/* Achar o chamado em aberto de uma criança hoje (não atendido). */
function acharChamadoAberto(aba, idCrianca, ref) {
  if (!aba || aba.getLastRow() < 2) return null;
  var d = aba.getDataRange().getValues();
  var cab = d[0];
  var cData = acharColuna(cab, ['data']);
  var cId = acharColuna(cab, ['id da crianca']);
  var cSit = acharColuna(cab, ['situacao']);
  var cEm = acharColuna(cab, ['chamado em']);

  for (var i = d.length - 1; i >= 1; i--) {
    var dd = d[i][cData];
    if (!(dd instanceof Date) || !mesmoDia(dd, ref)) continue;
    if (String(d[i][cId] || '').trim() !== idCrianca) continue;
    var sit = String(d[i][cSit] || '').trim();
    if (sit === 'Atendido') continue;
    return {
      linha: i + 1,
      situacao: sit,
      chamadoEm: cEm >= 0 ? d[i][cEm] : null,
      motivo: String(d[i][acharColuna(cab, ['motivo'])] || ''),
      chamadoPor: String(d[i][acharColuna(cab, ['chamado por'])] || '')
    };
  }
  return null;
}

/* O pai toca em "Estou indo". */
function avisarEstouIndo(p) {
  var id = String(p.id || '').trim();
  if (!id) throw new Error('Criança não identificada.');

  var agora = new Date();
  var aba = garantirAba(ABA_CHAMADOS, CAB_CHAMADOS);
  var aberto = acharChamadoAberto(aba, id, agora);
  if (!aberto) throw new Error('Não há chamado em aberto para esta criança.');

  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  var cAviso = acharColuna(cab, ['pai avisou']);
  var cHora = acharColuna(cab, ['aviso em']);
  var cResp = acharColuna(cab, ['resposta do responsavel', 'resposta']);
  var cSit = acharColuna(cab, ['situacao']);

  var cRespondeu = acharColuna(cab, ['respondido em']);

  if (cAviso >= 0) aba.getRange(aberto.linha, cAviso + 1).setValue('Sim');
  if (cHora >= 0) {
    var celH = aba.getRange(aberto.linha, cHora + 1);
    celH.setValue(agora);
    celH.setNumberFormat('HH:mm');
  }
  if (cResp >= 0 && p.resposta) {
    aba.getRange(aberto.linha, cResp + 1).setValue(String(p.resposta));
  }
  if (cRespondeu >= 0) {
    var celR = aba.getRange(aberto.linha, cRespondeu + 1);
    celR.setValue(agora);
    celR.setNumberFormat('HH:mm');
  }
  if (cSit >= 0) aba.getRange(aberto.linha, cSit + 1).setValue('A caminho');

  var minutos = 0;
  if (aberto.chamadoEm instanceof Date) {
    minutos = Math.max(0, Math.round((agora - aberto.chamadoEm) / 60000));
  }

  return { ok: true, hora: horaTxt(agora), minutosDesdeChamado: minutos };
}

/* O voluntário confirma que atendeu (a criança voltou / foi ao banheiro). */
function fecharChamado(p) {
  var id = String(p.id || '').trim();
  if (!id) throw new Error('Criança não identificada.');

  var agora = new Date();
  var aba = garantirAba(ABA_CHAMADOS, CAB_CHAMADOS);
  var aberto = acharChamadoAberto(aba, id, agora);
  if (!aberto) throw new Error('Não há chamado em aberto para esta criança.');

  var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
  var cSit = acharColuna(cab, ['situacao']);
  var cMin = acharColuna(cab, ['atendido']);
  var cObs = acharColuna(cab, ['resposta do responsavel', 'resposta']);

  var minutos = 0;
  if (aberto.chamadoEm instanceof Date) {
    minutos = Math.max(0, Math.round((agora - aberto.chamadoEm) / 60000));
  }

  if (cSit >= 0) aba.getRange(aberto.linha, cSit + 1).setValue('Atendido');
  if (cMin >= 0) aba.getRange(aberto.linha, cMin + 1).setValue(minutos);
  if (cObs >= 0 && p.observacao) {
    var atual = String(aba.getRange(aberto.linha, cObs + 1).getValue() || '');
    var novo = atual ? atual + ' · ' + String(p.observacao) : String(p.observacao);
    aba.getRange(aberto.linha, cObs + 1).setValue(novo);
  }

  return { ok: true, minutos: minutos };
}

/* Chamados de hoje — abertos para as telas, todos para o histórico. */
function lerChamados(p) {
  var aba = planilha().getSheetByName(ABA_CHAMADOS);
  if (!aba || aba.getLastRow() < 2) return { chamados: [] };

  var d = aba.getDataRange().getValues();
  var cab = d[0];
  var cData = acharColuna(cab, ['data']);
  var cCulto = acharColuna(cab, ['culto']);
  var cSala = acharColuna(cab, ['sala']);
  var cId = acharColuna(cab, ['id da crianca']);
  var cNome = acharColuna(cab, ['crianca', 'nome']);
  var cMotivo = acharColuna(cab, ['motivo']);
  var cQuem = acharColuna(cab, ['chamado por']);
  var cEm = acharColuna(cab, ['chamado em']);
  var cAviso = acharColuna(cab, ['pai avisou']);
  var cHoraAviso = acharColuna(cab, ['aviso em']);
  var cResp = acharColuna(cab, ['resposta do responsavel', 'resposta']);
  var cSit = acharColuna(cab, ['situacao']);
  var cMin = acharColuna(cab, ['atendido']);

  var idFiltro = String((p && p.id) || '').trim();
  var soHoje = !(p && p.todos);
  var ref = new Date();
  var out = [];

  for (var i = 1; i < d.length; i++) {
    var linha = d[i];
    var dd = linha[cData];
    if (soHoje && (!(dd instanceof Date) || !mesmoDia(dd, ref))) continue;
    var cid = String(linha[cId] || '').trim();
    if (idFiltro && cid !== idFiltro) continue;

    out.push({
      linha: i + 1,
      data: dd instanceof Date ? Utilities.formatDate(dd, Session.getScriptTimeZone(), 'dd/MM/yyyy') : String(dd || ''),
      culto: String(linha[cCulto] || '').trim(),
      sala: String(linha[cSala] || '').trim(),
      idCrianca: cid,
      crianca: String(linha[cNome] || '').trim(),
      motivo: String(linha[cMotivo] || '').trim(),
      chamadoPor: String(linha[cQuem] || '').trim(),
      chamadoEm: cEm >= 0 ? horaTxt(linha[cEm]) : '',
      paiAvisou: String(linha[cAviso] || '').trim(),
      avisoEm: cHoraAviso >= 0 ? horaTxt(linha[cHoraAviso]) : '',   // vazio se o pai não avisou
      resposta: String(linha[cResp] || '').trim(),
      situacao: String(linha[cSit] || '').trim(),
      minutos: cMin >= 0 ? linha[cMin] : ''
    });
  }
  out.reverse();
  return { chamados: out };
}

/* ==========================================================
 * QUEM ESTÁ NA AULA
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
    var vol = String(dados[i][cVol] || '').trim();
    if (!vol) continue;
    out.push({
      linha: i + 1,
      data: String(dados[i][cData] || '').trim(),
      culto: String(dados[i][cCulto] || '').trim(),
      sala: String(dados[i][cSala] || '').trim(),
      voluntario: vol
    });
  }
  return out;
}

// Trava: o ID (K0000 / F0000) é calculado lendo a planilha. Sem trava,
// dois cadastros ao mesmo tempo recebiam o MESMO ID.
function gravarAula(p) {
  return comTrava(function () { return gravarAulaSemTrava(p); });
}

function gravarAulaSemTrava(p) {
  var sala = String(p.sala || '').trim();
  if (!sala) throw new Error('Escolha a sala.');

  var culto = String(p.culto || cultoSugerido()).trim() || 'Outro';
  var dia = hojeTxt();

  var nomes = String(p.voluntarios || '')
    .split(/[;,]/)
    .map(function (n) { return n.trim(); })
    .filter(function (n) { return !!n; });

  // função de cada um: "Meire=Apoio;Ana=Discipuladora"
  var funcoes = {};
  String(p.funcoes || '').split(';').forEach(function (par) {
    var i = par.indexOf('=');
    if (i < 0) return;
    var nome = par.slice(0, i).trim();
    var f = par.slice(i + 1).trim();
    if (nome && f) funcoes[nome] = f;
  });

  var aba = garantirAba(ABA_AULAS, CAB_AULAS);
  var dados = aba.getDataRange().getValues();

  for (var i = dados.length - 1; i >= 1; i--) {
    if (String(dados[i][0] || '').trim() !== dia) continue;
    if (String(dados[i][2] || '').trim() !== culto) continue;
    if (String(dados[i][3] || '').trim() !== sala) continue;
    aba.deleteRow(i + 1);
  }

  // "Fulana (Apoio)" — a função vai junto do nome, sem coluna nova
  var nomesComFuncao = nomes.map(function (n) {
    return funcoes[n] ? n + ' (' + funcoes[n] + ')' : n;
  });

  nomesComFuncao.forEach(function (n) {
    aba.appendRow([dia, DIAS_SEMANA[new Date().getDay()], culto, sala, n, new Date()]);
  });

  atualizarPresencasLogo();
  return { ok: true, sala: sala, culto: culto, voluntarios: nomes };
}

function lerAulaDeHoje(p) {
  var sala = String(p.sala || '').trim();
  var culto = String(p.culto || cultoSugerido()).trim() || 'Outro';
  var dia = hojeTxt();
  return {
    sala: sala, culto: culto, data: dia,
    voluntarios: lerAulas().filter(function (a) {
      return a.data === dia && a.sala === sala && a.culto === culto;
    }).map(function (a) { return a.voluntario; })
  };
}


/* ==========================================================
 * CONFERÊNCIA NA PORTA DA SALA
 *
 * O pai faz o check-in no celular; a criança ainda não está
 * na sala. Quando ela chega, o voluntário toca no nome e a
 * presença é confirmada com hora. É isso que separa
 * "fez check-in" de "está aqui".
 * ========================================================== */
function confirmarPresenca(p) {
  var id = String(p.id || '').trim();
  if (!id) throw new Error('Criança não identificada.');

  var aba = planilha().getSheetByName(ABA_CHECKINS);
  if (!aba || aba.getLastRow() < 2) throw new Error('Nenhum check-in hoje.');

  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cId = acharColuna(cab, ['id da crianca', 'id']);
  var cEnt = acharColuna(cab, ['entrada']);
  var cConf = acharColuna(cab, ['conferido em']);
  var cQuem = acharColuna(cab, ['conferido por']);
  if (cConf < 0) throw new Error('Falta a coluna de conferência na planilha.');

  var agora = new Date();
  var alvo = -1;
  for (var i = dados.length - 1; i >= 1; i--) {
    var ent = dados[i][cEnt];
    if (!(ent instanceof Date) || !mesmoDia(ent, agora)) continue;
    if (String(dados[i][cId] || '').trim() !== id) continue;
    alvo = i + 1;
    break;
  }
  if (alvo < 0) throw new Error('Esta criança não tem check-in hoje.');

  var jaEstava = dados[alvo - 1][cConf] instanceof Date;

  comTrava(function () {
    aba.getRange(alvo, cConf + 1).setValue(agora).setNumberFormat('HH:mm');
    if (cQuem >= 0) aba.getRange(alvo, cQuem + 1).setValue(String(p.quem || ''));
    SpreadsheetApp.flush();
  });

  return { ok: true, id: id, jaEstava: jaEstava,
           hora: Utilities.formatDate(agora, Session.getScriptTimeZone(), 'HH:mm') };
}

/* Desfaz a conferência (tocou sem querer) */
function desfazerPresenca(p) {
  var id = String(p.id || '').trim();
  var aba = planilha().getSheetByName(ABA_CHECKINS);
  if (!aba || aba.getLastRow() < 2) throw new Error('Nenhum check-in hoje.');

  var dados = aba.getDataRange().getValues();
  var cab = dados[0];
  var cId = acharColuna(cab, ['id da crianca', 'id']);
  var cEnt = acharColuna(cab, ['entrada']);
  var cConf = acharColuna(cab, ['conferido em']);

  var agora = new Date();
  for (var i = dados.length - 1; i >= 1; i--) {
    var ent = dados[i][cEnt];
    if (!(ent instanceof Date) || !mesmoDia(ent, agora)) continue;
    if (String(dados[i][cId] || '').trim() !== id) continue;
    comTrava(function () {
      aba.getRange(i + 1, cConf + 1).clearContent();
      SpreadsheetApp.flush();
    });
    return { ok: true };
  }
  throw new Error('Check-in não encontrado.');
}

/* ==========================================================
 * FECHAMENTO DA SALA — checklist do fim do culto
 * ========================================================== */
function itensFechamento() {
  return { itens: ITENS_FECHAMENTO };
}

/* ==========================================================
 * ENCERRAMENTO DA AULA
 *
 * Só encerra quando: nenhuma criança com checkout pendente e
 * todos os itens do checklist conferidos. Impede encerramento
 * duplicado. Devolve o texto do relatório pronto para a
 * liderança (WhatsApp) e o registro completo fica na planilha.
 * ========================================================== */

/* Configuração de contato da liderança: aba Config (Chave | Valor).
 * Sem ela, o relatório só é salvo — nunca fingimos um envio. */
function configValor(chave) {
  // a aba Config muda pouco: fica 5 minutos na memória rápida
  var lerConfig = function () {
    var aba = planilha().getSheetByName('Config');
    var m = {};
    if (!aba || aba.getLastRow() < 2) return m;
    var d = aba.getDataRange().getValues();
    for (var i = 1; i < d.length; i++) {
      var k = normalizar(d[i][0]);
      if (k && !(k in m)) m[k] = String(d[i][1] || '').trim();
    }
    return m;
  };
  var mapa = emCache('config', 300, lerConfig);
  var k = normalizar(chave);
  if (!(k in mapa)) {                 // chave nova na planilha: lê de novo na hora
    mapa = lerConfig();
    esquecerCache('config');
  }
  return mapa[k] || '';
}

/* Aceita um ou mais contatos na aba Config, ex.:
 * "Júlio 32991434090; Evelyn 21969737925" */
function liderancaKids() {
  var txt = String(configValor('WhatsApp liderança') || configValor('WhatsApp lideranca') || '');
  var lista = [];
  txt.split(/[;\n]+/).forEach(function (parte) {
    var tel = soDigitos(parte);
    if (tel.length < 10) return;
    var nome = String(parte).replace(/[\d()+\-.:\s]+$/g, '').replace(/[\d()+\-.]/g, '').trim();
    lista.push({ nome: nome || 'Liderança', whatsapp: tel });
  });
  var mail = configValor('E-mail liderança') || configValor('E-mail lideranca');
  return { whatsapp: lista.length ? lista[0].whatsapp : '', lista: lista, email: mail };
}

/* Crianças que ainda impedem o encerramento */
function criancasPendentes(sala, culto) {
  var salas = salasAtuais();
  var alvo = salas.filter(function (s) { return s.nome === sala; })[0];
  var aceitas = [sala];
  if (alvo && alvo.mistas && alvo.mistas.length) {
    salas.forEach(function (t) {
      if (t.mistas && t.mistas.length) return;
      if (t.min >= alvo.min && t.max <= alvo.max) aceitas.push(t.nome);
    });
  }
  return lerCheckinsDoDia(new Date()).filter(function (c) {
    return aceitas.indexOf(c.sala) !== -1 && c.culto === culto && !c.saida;
  });
}

/* Situação da aula ANTES de encerrar: o que falta para liberar */
function situacaoEncerramento(p) {
  var sala = String(p.sala || '').trim();
  if (!sala) throw new Error('Escolha a sala.');
  var culto = String(p.culto || cultoSugerido()).trim() || 'Outro';
  var dia = hojeTxt();

  var pendentes = criancasPendentes(sala, culto);
  var todas = lerCheckinsDoDia(new Date()).filter(function (c) {
    return c.sala === sala && c.culto === culto;
  });

  // já encerrada?
  var ja = lerFechamento({ sala: sala, culto: culto });

  return {
    sala: sala, culto: culto, data: dia,
    diaSemana: DIAS_SEMANA[new Date().getDay()],
    itens: ITENS_FECHAMENTO,
    criancas: todas.length,
    pendentes: pendentes.map(function (c) {
      return { id: c.id, nome: c.nome, entrada: c.entrada };
    }),
    podeEncerrar: pendentes.length === 0,
    jaEncerrada: !!ja.fechado,
    fechamento: ja.fechado ? ja : null,
    lideranca: liderancaKids()
  };
}

function fecharAula(p) {
  var sala = String(p.sala || '').trim();
  if (!sala) throw new Error('Escolha a sala.');
  var culto = String(p.culto || cultoSugerido()).trim() || 'Outro';
  var quem = String(p.quem || '').trim();
  if (!quem) throw new Error('Não consegui identificar o voluntário.');
  var funcao = String(p.funcao || '').trim();
  var dia = hojeTxt();

  // 1. itens obrigatórios
  var marcados = String(p.itens || '').split(';')
    .map(function (x) { return x.trim(); })
    .filter(function (x) { return !!x; });
  var faltam = ITENS_FECHAMENTO.filter(function (i) { return marcados.indexOf(i) === -1; });
  if (faltam.length) {
    throw new Error('Ainda falta conferir: ' + faltam[0]);
  }

  // 2. nenhuma criança pendente de checkout
  var pendentes = criancasPendentes(sala, culto);
  if (pendentes.length) {
    throw new Error('Ainda há ' + pendentes.length + ' criança(s) sem checkout: ' +
      pendentes.map(function (c) { return c.nome; }).join(', '));
  }

  // 3. não encerrar duas vezes
  var ja = lerFechamento({ sala: sala, culto: culto });
  if (ja.fechado) {
    throw new Error('Esta aula já foi encerrada por ' + (ja.quem || 'alguém') +
      (ja.hora ? ' às ' + ja.hora : '') + '.');
  }

  var todas = lerCheckinsDoDia(new Date()).filter(function (c) {
    return c.sala === sala && c.culto === culto;
  });
  var obs = String(p.observacao || '').trim();
  var agora = new Date();

  var aba = garantirAba('Fechamentos', CAB_FECHAMENTO);
  comTrava(function () {
    aba.appendRow([dia, culto, sala, quem, funcao,
                   marcados.join(' · '), agora, todas.length, obs]);
    SpreadsheetApp.flush();
  });

  var hora = Utilities.formatDate(agora, Session.getScriptTimeZone(), 'HH:mm');
  var relatorio = montarRelatorio({
    data: dia, culto: culto, sala: sala, quem: quem,
    funcao: funcao, obs: obs, hora: hora
  });

  var envio = { whatsapp: '', email: '' };

  // e-mail automático: isso SIM é envio de verdade, sem depender de toque
  var mail = liderancaKids().email;
  if (mail) {
    try {
      MailApp.sendEmail({
        to: mail,
        subject: 'Encerramento Kids — ' + sala + ' · ' + culto + ' · ' + dia,
        body: relatorio.replace(/[*_]/g, '')
      });
      envio.email = mail;
    } catch (e) {
      envio.emailErro = String(e.message || e);
    }
  }

  return {
    ok: true, sala: sala, culto: culto, data: dia, hora: hora,
    criancas: todas.length,
    relatorio: relatorio,
    whatsappLideranca: liderancaKids().whatsapp,
    lideres: liderancaKids().lista,
    enviadoPorEmail: envio.email || '',
    emailErro: envio.emailErro || ''
  };
}

/* Texto exato do relatório de encerramento */
function montarRelatorio(d) {
  var linhas = [];
  linhas.push('📋 *RELATÓRIO DE ENCERRAMENTO – KIDS*');
  linhas.push('');
  linhas.push('📅 Data: ' + d.data);
  linhas.push('⛪ Culto: ' + d.culto);
  linhas.push('🏫 Sala: ' + d.sala);
  linhas.push('👤 Voluntário: ' + d.quem);
  linhas.push('🎖️ Função: ' + (d.funcao || 'não informada'));
  linhas.push('');
  linhas.push('✅ Checklist de encerramento concluído.');
  if (d.obs) {
    linhas.push('');
    linhas.push('📝 *Observação para a liderança:*');
    linhas.push(d.obs);
  }
  linhas.push('');
  linhas.push('🕒 Encerramento: ' + d.hora);
  return linhas.join('\n');
}

function lerFechamento(p) {
  var sala = String(p.sala || '').trim();
  var culto = String(p.culto || cultoSugerido()).trim() || 'Outro';
  var dia = hojeTxt();
  var aba = planilha().getSheetByName('Fechamentos');
  if (!aba || aba.getLastRow() < 2) {
    return { fechado: false, itens: ITENS_FECHAMENTO };
  }
  var d = aba.getDataRange().getValues();
  for (var i = d.length - 1; i >= 1; i--) {
    if (String(d[i][0] || '').trim() !== dia) continue;
    if (String(d[i][1] || '').trim() !== culto) continue;
    if (String(d[i][2] || '').trim() !== sala) continue;
    var quando = d[i][6];
    return {
      fechado: true,
      quem: String(d[i][3] || ''),
      funcao: String(d[i][4] || ''),
      marcados: String(d[i][5] || '').split('·').map(function (x) { return x.trim(); }),
      hora: quando instanceof Date
        ? Utilities.formatDate(quando, Session.getScriptTimeZone(), 'HH:mm') : '',
      criancas: parseInt(d[i][7], 10) || 0,
      observacao: String(d[i][8] || ''),
      itens: ITENS_FECHAMENTO
    };
  }
  return { fechado: false, itens: ITENS_FECHAMENTO };
}

/* Presenças do dia por sala, para o painel (sem nome de criança) */
function painelDoDia(p) {
  var hoje = lerCheckinsDoDia(new Date());
  var salas = salasAtuais();
  var cultos = {};

  hoje.forEach(function (c) {
    var k = c.culto || 'Outro';
    if (!cultos[k]) cultos[k] = { culto: k, total: 0, naSala: 0, sairam: 0,
                                  conferidas: 0, porSala: {} };
    var g = cultos[k];
    g.total++;
    if (c.saida) g.sairam++; else g.naSala++;
    if (c.conferidoEm) g.conferidas++;
    var s = c.sala || '—';
    if (!g.porSala[s]) g.porSala[s] = { sala: s, total: 0, naSala: 0, sairam: 0 };
    g.porSala[s].total++;
    if (c.saida) g.porSala[s].sairam++; else g.porSala[s].naSala++;
  });

  var lista = Object.keys(cultos).map(function (k) {
    var g = cultos[k];
    g.salas = Object.keys(g.porSala).map(function (x) { return g.porSala[x]; });
    delete g.porSala;
    return g;
  });

  // observações e chamados do dia
  var obs = 0, cham = 0, chamAtendidos = 0;
  try { obs = lerObservacoesDoDia().length; } catch (e) { obs = 0; }
  try {
    var ch = lerChamados({}).chamados.filter(function (x) { return x.data === hojeTxt(); });
    cham = ch.length;
    chamAtendidos = ch.filter(function (x) { return x.situacao === 'Atendido'; }).length;
  } catch (e) { cham = 0; }

  return {
    data: hojeTxt(), diaSemana: DIAS_SEMANA[new Date().getDay()],
    cultos: lista,
    totalDia: hoje.length,
    naSalaAgora: hoje.filter(function (c) { return !c.saida; }).length,
    saidas: hoje.filter(function (c) { return !!c.saida; }).length,
    conferidas: hoje.filter(function (c) { return !!c.conferidoEm; }).length,
    observacoes: obs, chamados: cham, chamadosAtendidos: chamAtendidos,
    salas: salas.map(function (s) { return { nome: s.nome, cor: s.cor, idade: s.idade }; })
  };
}

function lerObservacoesDoDia() {
  var aba = planilha().getSheetByName(ABA_OBSERVACOES);
  if (!aba || aba.getLastRow() < 2) return [];
  var d = aba.getDataRange().getValues();
  var dia = hojeTxt();
  return d.slice(1).filter(function (r) { return String(r[0] || '').trim() === dia; });
}

/* Observação sobre a SALA (não sobre uma criança específica).
 * Grava na aba Observacoes com a criança vazia. */
function observacaoSala(p) {
  var sala = String(p.sala || '').trim();
  var texto = String(p.texto || '').trim();
  if (!sala) throw new Error('Escolha a sala.');
  if (!texto) throw new Error('Escreva a observação.');

  var culto = String(p.culto || cultoSugerido()).trim() || 'Outro';
  var aba = garantirAba(ABA_OBSERVACOES, CAB_OBSERVACOES);
  var dia = hojeTxt();

  comTrava(function () {
    aba.appendRow([dia, culto, sala, '', '(sala)', texto,
                   String(p.quem || ''), new Date()]);
    SpreadsheetApp.flush();
  });
  return { ok: true };
}


/* ==========================================================
   MEMÓRIA RÁPIDA (CacheService do Google, gratuito)
   Salas, cultos e equipe mudam pouco: ficam guardados 2 minutos
   para o motor não reler a planilha a cada pedido.
   Se o Júlio editar a planilha à mão, aparece em até 2 minutos.
   ========================================================== */
var CACHE_VERSAO = 'v1_';
function emCache(chave, segundos, fn) {
  try {
    var v = CacheService.getScriptCache().get(CACHE_VERSAO + chave);
    if (v) return JSON.parse(v);
  } catch (e) {}
  var r = fn();
  try {
    var txt = JSON.stringify(r);
    if (txt.length < 90000) CacheService.getScriptCache().put(CACHE_VERSAO + chave, txt, segundos);
  } catch (e) {}
  return r;
}
function esquecerCache(chave) {
  try { CacheService.getScriptCache().remove(CACHE_VERSAO + chave); } catch (e) {}
}

/* ==========================================================
   FOTOS MAIS RÁPIDAS
   A aba Fotos tem as imagens inteiras (≈40 KB cada). Ler a aba toda
   a cada pedido era o que deixava a lista da sala lenta.
   Agora: a lista de QUEM tem foto lê só a coluna A, e cada foto fica
   na memória rápida do Google por 6 horas.
   ========================================================== */
function chaveFoto(id) { return CACHE_VERSAO + 'foto_' + id; }

function idsComFoto() {
  return emCache('fotoIds', 600, function () {
    var aba = planilha().getSheetByName(ABA_FOTOS);
    if (!aba || aba.getLastRow() < 2) return [];
    return aba.getRange(2, 1, aba.getLastRow() - 1, 1).getValues()
      .map(function (l) { return String(l[0] || '').trim(); })
      .filter(function (x) { return !!x; });
  });
}
function mapaFotosSoIds() {
  var m = {};
  idsComFoto().forEach(function (id) { m[id] = true; });
  return m;
}
/* fotos só das crianças pedidas */
function fotosDe(ids) {
  var out = {};
  var tem = mapaFotosSoIds();
  var quer = [];
  (ids || []).forEach(function (id) {
    id = String(id || '').trim();
    if (id && tem[id] && quer.indexOf(id) === -1) quer.push(id);
  });
  if (!quer.length) return out;
  var cache = null;
  try {
    cache = CacheService.getScriptCache();
    var achou = cache.getAll(quer.map(chaveFoto));
    quer.forEach(function (id) { if (achou[chaveFoto(id)]) out[id] = achou[chaveFoto(id)]; });
  } catch (e) { cache = null; }
  var faltam = quer.filter(function (id) { return !out[id]; });
  if (faltam.length) {
    var tudo = mapaFotosDaPlanilha();       // uma leitura só, e já guarda todas
    faltam.forEach(function (id) { if (tudo[id]) out[id] = tudo[id]; });
    if (cache) {
      try {
        var lote = {};
        Object.keys(tudo).forEach(function (id) {
          if (String(tudo[id]).length < 95000) lote[chaveFoto(id)] = tudo[id];
        });
        cache.putAll(lote, 21600);
      } catch (e) {}
    }
  }
  return out;
}

/* ==========================================================
   ABA PRESENCAS SEM TRAVAR O CHECK-IN
   A aba Presencas é um relatório refeito a partir de Checkins.
   Refazer a cada check-in deixava tudo lento quando muitos chegam
   juntos (e dois refazendo ao mesmo tempo podiam se atropelar).
   Agora: refaz no máximo 1 vez a cada 30 s, um de cada vez; o que
   ficar pendente é refeito no próximo check-in, saída ou quando a
   equipe abre a lista da sala.
   ========================================================== */
function atualizarPresencasLogo() {
  var c = null;
  try { c = CacheService.getScriptCache(); } catch (e) { c = null; }
  if (!c) return atualizarPresencas();          // (testes no computador)
  if (c.get(CACHE_VERSAO + 'presencasRecente')) {
    c.put(CACHE_VERSAO + 'presencasPendente', '1', 21600);
    return { ok: true, adiado: true };
  }
  var trava = null;
  try { trava = LockService.getDocumentLock() || LockService.getUserLock(); } catch (e) { trava = null; }
  var pegou = false;
  try { pegou = trava ? trava.tryLock(100) : true; } catch (e) { pegou = false; }
  if (!pegou) {                                   // outro já está refazendo
    c.put(CACHE_VERSAO + 'presencasPendente', '1', 21600);
    return { ok: true, adiado: true };
  }
  try {
    c.put(CACHE_VERSAO + 'presencasRecente', '1', 30);
    c.remove(CACHE_VERSAO + 'presencasPendente');
    return atualizarPresencas();
  } catch (e) {
    c.put(CACHE_VERSAO + 'presencasPendente', '1', 21600);
    return { ok: false };
  } finally {
    try { if (trava) trava.releaseLock(); } catch (e) {}
  }
}
function presencasPendentes() {
  try {
    var c = CacheService.getScriptCache();
    if (c.get(CACHE_VERSAO + 'presencasPendente') && !c.get(CACHE_VERSAO + 'presencasRecente')) {
      atualizarPresencasLogo();
    }
  } catch (e) {}
}

/* ==========================================================
   SENHA PESSOAL DO VOLUNTÁRIO
   Cada voluntário tem a sua senha de 6 números (guardada só como
   código embaralhado na aba Equipe, coluna "Senha (protegida)").
   - 1º acesso: escolhe o nome, digita a senha da equipe e cria a sua.
   - Depois: só a sua senha. O celular fica conectado.
   - Esqueceu: a coordenação apaga a célula da senha na aba Equipe
     e a pessoa cria outra.
   O nome de quem faz cada registro (presença na aula, conferência,
   observação, chamado, fechamento) vem da senha, não do celular.
   ========================================================== */
var COL_SENHA_VOL = 'Senha (protegida)';

function colunaExata(cab, titulo) {
  var alvo = normalizar(titulo);
  for (var i = 0; i < cab.length; i++) if (normalizar(cab[i]) === alvo) return i;
  return -1;
}

function acharVoluntario(nome) {
  var alvo = normalizar(nome);
  if (!alvo) return null;
  var aba = planilha().getSheetByName(ABA_EQUIPE);
  if (!aba || aba.getLastRow() < 2) return null;
  var d = aba.getDataRange().getValues();
  var cNome = acharColuna(d[0], ['nome']);
  var cSenha = colunaExata(d[0], COL_SENHA_VOL);
  for (var i = 1; i < d.length; i++) {
    if (normalizar(d[i][cNome]) === alvo) {
      return { linha: i + 1, nome: String(d[i][cNome]).trim(),
               pin: cSenha >= 0 ? String(d[i][cSenha] || '').trim() : '' };
    }
  }
  return null;
}

function gerarTokenVol(v) {
  var exp = Date.now() + VALIDADE_TOKEN_DIAS * 86400000;
  var corpo = 'V.' + Utilities.base64EncodeWebSafe(Utilities.newBlob(normalizar(v.nome)).getBytes()).replace(/=+$/, '') +
              '.' + exp + '.' + marcaDoPin(v.pin);
  return corpo + '.' + assinar(corpo);
}

function voluntarioDoToken(token) {
  var partes = String(token || '').split('.');
  if (partes.length !== 5 || partes[0] !== 'V') return null;
  var corpo = partes.slice(0, 4).join('.');
  if (assinar(corpo) !== partes[4]) return null;
  if (!(Number(partes[2]) > Date.now())) return null;
  var nome;
  try {
    var b64 = partes[1] + '==='.slice((partes[1].length + 3) % 4);
    nome = Utilities.newBlob(Utilities.base64DecodeWebSafe(b64)).getDataAsString();
  } catch (e) { return null; }
  var v = acharVoluntario(nome);
  if (!v || !v.pin) return null;
  if (marcaDoPin(v.pin) !== partes[3]) return null;     // senha trocada/apagada depois
  return v;
}

function exigirVoluntario(p) {
  var v = voluntarioDoToken(p && p.tokenVol);
  if (!v) throw erroCom('LOGIN_VOL', 'Entre de novo com a sua senha de voluntário.');
  return v;
}

function chaveTentativaVol(nome) { return 'erro:vol:' + normalizar(nome).slice(0, 60); }

function entrarVoluntario(p) {
  var v = acharVoluntario(p.nome);
  if (!v) throw new Error('Não achei o seu nome na lista da equipe.');
  if (!v.pin) throw erroCom('SEM_SENHA_VOL', 'Primeiro acesso: crie a sua senha.');
  var chave = chaveTentativaVol(v.nome);
  if (errosEm(chave) >= TENTATIVAS_PIN) {
    throw new Error('Senha errada muitas vezes. Aguarde 15 minutos.');
  }
  if (!confereHashPin(v.pin, String(p.pin || '').trim())) {
    var n = somarErro(chave);
    var resta = TENTATIVAS_PIN - n;
    throw new Error(resta > 0
      ? 'Senha incorreta. ' + (resta === 1 ? 'Resta 1 tentativa.' : 'Restam ' + resta + ' tentativas.')
      : 'Senha errada muitas vezes. Aguarde 15 minutos.');
  }
  zerarErros(chave);
  return { ok: true, nome: v.nome, tokenVol: gerarTokenVol(v) };
}

function criarSenhaVoluntario(p) {
  conferirSenhaEquipe(p.senhaEquipe);            // quem não é da equipe não cria
  var pin = String(p.pin || '').trim();
  if (!pinValido(pin)) throw new Error('A senha precisa ter 6 números.');
  if (pinFraco(pin)) throw new Error('Essa senha é fácil demais (ex.: 123456 ou 111111). Escolha outra.');
  garantirColuna(ABA_EQUIPE, COL_SENHA_VOL);
  var feito = comTrava(function () {
    var v = acharVoluntario(p.nome);               // relê dentro da trava
    if (!v) return null;
    if (v.pin) return 'JA';
    var aba = planilha().getSheetByName(ABA_EQUIPE);
    var cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
    var col = colunaExata(cab, COL_SENHA_VOL);
    v.pin = gerarHashPin(pin);
    aba.getRange(v.linha, col + 1).setValue(v.pin);
    return v;
  });
  if (!feito) throw new Error('Não achei o seu nome na lista da equipe.');
  if (feito === 'JA') throw erroCom('JA_TEM_SENHA_VOL', 'Este nome já tem senha. Entre com ela, ou peça à coordenação para apagar se esqueceu.');
  esquecerCache('equipe');
  return { ok: true, nome: feito.nome, tokenVol: gerarTokenVol(feito) };
}

/* "2018-03-15" vira 15/03/2018 ao meio-dia, no horário de Brasília.
 * (new Date("2018-03-15") é meia-noite de Londres = 14/03 21h aqui:
 *  a criança ficava um dia mais velha no cadastro.) */
function dataDoFormulario(txt) {
  if (txt instanceof Date) return txt;
  var t = String(txt || '').trim();
  var m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3], 12, 0, 0);
  var b = t.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (b) return new Date(+b[3], +b[2] - 1, +b[1], 12, 0, 0);
  return new Date(t);
}

/* Número sequencial guardado no próprio motor (Propriedades do script).
 * Dentro da trava, é a fonte segura para "qual é o próximo ID": não
 * depende da leitura da planilha, que o Google pode entregar atrasada. */
function reservarNumero(chave, minimo) {
  var pr = PropertiesService.getScriptProperties();
  var atual = parseInt(pr.getProperty(chave) || '0', 10) || 0;
  var n = Math.max(atual + 1, minimo || 1);
  pr.setProperty(chave, String(n));
  return n;
}

/* Check-ins de hoje lidos UMA vez por passagem na fila. Os que este
 * pedido grava são acrescentados à lista (irmãos no mesmo pedido). */
var _checkinsDaTrava = null;
function checkinsDaTrava() {
  if (!_dentroDaTrava) return lerCheckinsDoDia(new Date());
  if (!_checkinsDaTrava) _checkinsDaTrava = lerCheckinsDoDia(new Date());
  return _checkinsDaTrava;
}
function codigoDoDiaLivre(hoje) {
  var usados = {};
  (hoje || []).forEach(function (c) {
    var k = String(c.codigoDia || c.codigo || '').trim().toUpperCase();
    if (k) usados[k] = true;
  });
  for (var t = 0; t < 500; t++) {
    var c = '';
    for (var j = 0; j < 3; j++) {
      c += ALFABETO_CODIGO.charAt(Math.floor(Math.random() * ALFABETO_CODIGO.length));
    }
    if (!usados[c]) return c;
  }
  throw new Error('Não consegui gerar o código do dia.');
}
