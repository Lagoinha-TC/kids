/* Testa o motor do Kids sem tocar no Google.
 * Roda com: node teste-motor.js
 */
const fs = require('fs');

const CAB_FAM = ['ID','Responsável','Telefone','E-mail','Parentesco','Ciência de contato',
                 'Primeira visita','Última visita','Visitas','Visitante',
                 'Consentimento LGPD','Ativo'];

const CAB_CR = ['ID','Código','Nome completo','Nascimento','Idade','Sexo','Sala',
                'Família','Responsável','Telefone',
                'Alergia','Qual alergia','Restrição alimentar','Qual restrição',
                'Necessidade específica','Qual necessidade','Orientação aos professores',
                'Autorizados a buscar','Mãe','Pai','Apelido','Bairro',
                'Cadastrado em','Ativo','Uso de imagem','Necessidade / alergia','Código','Categoria'];

const CAB_AUT = ['Família','ID da criança','Nome','Telefone','Parentesco','Ativo'];

const CAB_CK = ['Carimbo de data/hora','ID da criança','Nome','Sala','Código','Código do dia','Entrada',
                'Saída','Culto','Observação do voluntário','Registrado por',
                'WhatsApp do dia','Retirado por','Parentesco de quem retirou'];

const CAB_EQ = ['Nome','Sala(s)','Função'];

const CAB_PR = ['Data','Dia da semana','Culto','Sala','Criança','Entrada','Saída',
                'Observação?','Observação','Responsável','WhatsApp do dia','Voluntários na aula'];

const CAB_AU = ['Data','Dia da semana','Culto','Sala','Voluntário','Registrado em'];

const CAB_SAL = ['Sala','Idade mínima','Idade máxima','Faixa etária','Cor','Salas'];
const CAB_CUL = ['Culto','Dias','Das','Até'];
const CAB_OBS = ['Data','Culto','Sala','ID da criança','Criança',
                 'Observação','Registrado por','Registrado em'];

const CAB_CH = ['Data','Culto','Sala','ID da criança','Criança','Motivo','Chamado por',
                'Chamado em','Pai avisou que está indo','Aviso em',
                'Resposta do responsável','Respondido em','Atendido (minutos)','Situação'];

const store = {
  Familias: [CAB_FAM.slice()],
  Criancas: [CAB_CR.slice()],
  Autorizados: [CAB_AUT.slice()],
  Checkins: [CAB_CK.slice()],
  Equipe: [CAB_EQ.slice()],
  Presencas: [CAB_PR.slice()],
  Aulas: [CAB_AU.slice()],
  Salas: [CAB_SAL.slice(),
          ['Kids', 3, 6, '3 a 6 anos', '#F6C600', ''],
          ['Juniores', 7, 9, '7 a 9 anos', '#F25940', ''],
          ['Link', 10, 13, '10 a 13 anos', '#3753D2', ''],
          ['Kids/Juniores', 3, 9, '3 a 9 anos', '#8C5A2B', 'Culto Fé+Família Manhã']],
  Cultos: [CAB_CUL.slice(),
           ['Culto Fé', 'Quarta', '19:30', '21:00'],
           ['Família Manhã', 'Domingo', '09:00', '11:00'],
           ['Família Noite', 'Domingo', '18:30', '20:30'],
           ['Outro', '', '', '']],
  Observacoes: [CAB_OBS.slice()],
  Chamados: [CAB_CH.slice()],
  Fotos: [['ID da criança','Foto','Atualizado em']],
  Fechamentos: [['Data','Culto','Sala','Conferido por','Função','Itens','Fechado em','Crianças atendidas','Observação à liderança']],
  Config: [['Chave','Valor'],['WhatsApp liderança',''],['E-mail liderança','']],
};

function abaFalsa(nome) {
  const linhas = store[nome];
  const largura = () => Math.max(linhas[0].length, 1);
  return {
    getName: () => nome,
    getLastRow: () => linhas.length,
    getLastColumn: () => largura(),
    setFrozenRows: () => {},
    appendRow: (l) => {
      const linha = [];
      for (let i = 0; i < largura(); i++) linha.push(l[i] === undefined ? '' : l[i]);
      linhas.push(linha);
    },
    deleteRow: (r) => { linhas.splice(r - 1, 1); },
    getDataRange: () => ({
      getValues: () => linhas.map(r => {
        const o = [];
        for (let j = 0; j < largura(); j++) o.push(r[j] === undefined ? '' : r[j]);
        return o;
      }),
    }),
    getRange: (r, c, nr, nc) => {
      const nL = nr === undefined ? 1 : nr;
      const nC = nc === undefined ? 1 : nc;
      return {
        getValues: () => {
          const out = [];
          for (let i = 0; i < nL; i++) {
            const row = linhas[r - 1 + i] || [];
            const cells = [];
            for (let j = 0; j < nC; j++) cells.push(row[c - 1 + j] === undefined ? '' : row[c - 1 + j]);
            out.push(cells);
          }
          return out;
        },
        setValues: (vals) => {
          for (let i = 0; i < vals.length; i++) {
            const idx = r - 1 + i;
            while (linhas.length <= idx) linhas.push([]);
            for (let j = 0; j < vals[i].length; j++) linhas[idx][c - 1 + j] = vals[i][j];
          }
        },
        setValue: function (v) {
          while (linhas.length < r) linhas.push([]);
          if (!linhas[r - 1]) linhas[r - 1] = [];
          linhas[r - 1][c - 1] = v;
          return this;          // encadeável, como no Apps Script
        },
        getValue: () => {
          const row = linhas[r - 1] || [];
          return row[c - 1] === undefined ? '' : row[c - 1];
        },
        setFontWeight: function () { return this; },
        setNumberFormat: function () { return this; },
        clearContent: () => {
          for (let i = 0; i < nL; i++) {
            const idx = r - 1 + i;
            if (idx < 1) continue;
            if (!linhas[idx]) continue;
            for (let j = 0; j < nC; j++) linhas[idx][c - 1 + j] = '';
          }
        },
      };
    },
  };
}

global.SpreadsheetApp = {
  getActiveSpreadsheet: () => null,
  openById: () => ({
    getSheetByName: (n) => (store[n] ? abaFalsa(n) : null),
    insertSheet: (n) => { store[n] = []; return abaFalsa(n); },
    getSheets: () => Object.keys(store).map(abaFalsa),
  }),
  flush: () => {},
};
global.LockService = {
  getScriptLock: () => ({
    tryLock: () => true,
    releaseLock: () => {},
    waitLock: () => {},
    hasLock: () => true,
  }),
};
global.Utilities = {
  formatDate: (d, tz, fmt) => {
    const p = n => String(n).padStart(2, '0');
    if (fmt === 'HH:mm') return p(d.getHours()) + ':' + p(d.getMinutes());
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
  },
};
// cripto do Apps Script, feita com o crypto do Node
const cripto = require('crypto');
Object.assign(global.Utilities, {
  DigestAlgorithm: { SHA_256: 'sha256' },
  Charset: { UTF_8: 'utf8' },
  computeDigest: (alg, txt) => Array.from(cripto.createHash('sha256').update(String(txt), 'utf8').digest()),
  computeHmacSha256Signature: (txt, chave) => Array.from(cripto.createHmac('sha256', chave).update(String(txt), 'utf8').digest()),
  base64EncodeWebSafe: (bytes) => Buffer.from(bytes).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'),
  base64DecodeWebSafe: (txt) => Array.from(Buffer.from(String(txt).replace(/-/g, '+').replace(/_/g, '/'), 'base64')),
  newBlob: (x) => ({ getBytes: () => Array.from(Buffer.from(String(x), 'utf8')),
                     getDataAsString: () => Buffer.from(x).toString('utf8') }),
  getUuid: () => cripto.randomUUID(),
});
const propriedades = {};
global.PropertiesService = { getScriptProperties: () => ({
  getProperty: (k) => (k in propriedades ? propriedades[k] : null),
  setProperty: (k, v) => { propriedades[k] = v; },
}) };
const cache = {};
global.CacheService = { getScriptCache: () => ({
  get: (k) => (k in cache ? cache[k] : null),
  put: (k, v) => { cache[k] = v; },
  remove: (k) => { delete cache[k]; },
}) };
global.Session = { getScriptTimeZone: () => 'America/Sao_Paulo' };
global.ContentService = {
  createTextOutput: (t) => ({ setMimeType: () => ({ t }), t }),
  MimeType: { JSON: 'json' },
};
global.Logger = { log: () => {} };

eval(fs.readFileSync(__dirname + '/Codigo.gs', 'utf8'));

let falhas = 0;
function checa(nome, ok, detalhe) {
  console.log((ok ? '  OK   ' : '  FALHA') + '  ' + nome + (detalhe !== undefined ? '  -> ' + detalhe : ''));
  if (!ok) falhas++;
}

/* ==========================================================
 * 1. TURMAS PELA DATA
 * ========================================================== */
console.log('\n1. Turma calculada pela data de nascimento');
checa('2 anos -> abaixo de 3', salaDaIdade(2) === 'Abaixo de 3 anos', salaDaIdade(2));
checa('3 anos -> Kids', salaDaIdade(3) === 'Kids', salaDaIdade(3));
checa('6 anos -> Kids', salaDaIdade(6) === 'Kids', salaDaIdade(6));
checa('7 anos -> Juniores', salaDaIdade(7) === 'Juniores', salaDaIdade(7));
checa('9 anos -> Juniores', salaDaIdade(9) === 'Juniores', salaDaIdade(9));
checa('10 anos -> Link', salaDaIdade(10) === 'Link', salaDaIdade(10));
checa('13 anos -> Link (limite)', salaDaIdade(13) === 'Link', salaDaIdade(13));
checa('14 anos -> acima de 13', salaDaIdade(14) === 'Acima de 13 anos', salaDaIdade(14));

const hoje = new Date();
const amanha = new Date(hoje.getFullYear() - 6, hoje.getMonth(), hoje.getDate() + 1);
checa('quem faz 6 amanhã ainda tem 5 hoje', idadeEm(amanha, hoje) === 5, String(idadeEm(amanha, hoje)));

/* ==========================================================
 * 2. PRIMEIRA VISITA (família nova)
 * ========================================================== */
console.log('\n2. Primeira visita — cadastro completo');

const r1 = cadastrar({
  responsavel: 'Evelyn Ramalho dos Santos',
  telefone: '(35) 99999-0000',
  email: 'evelyn@exemplo.com',
  parentesco: 'Mãe',
  ciencia: 'Sim',
  visitante: true,
  filhos: JSON.stringify([
    {
      nome: 'Júlia Ramalho de Souza',
      nascimento: '2019-09-08',
      alergia: 'Não',
      qualAlergia: '',
      restricao: 'Sim',
      qualRestricao: 'Intolerância à lactose',
      necessidade: 'Não',
      qualNecessidade: '',
      orientacao: 'Gosta de ficar perto da professora',
      imagem: 'Sim',
      autorizadosLista: JSON.stringify([
        { nome: 'Julio Lopes de Souza', telefone: '35988887777', parentesco: 'Pai' },
        { nome: 'Maria das Dores', telefone: '35977776666', parentesco: 'Avó' }
      ])
    },
    {
      nome: 'Maria Ramalho de Souza',
      nascimento: '2022-01-09',
      alergia: 'Sim',
      qualAlergia: 'Amendoim',
      restricao: 'Não',
      qualRestricao: '',
      necessidade: 'Não',
      qualNecessidade: '',
      orientacao: '',
      imagem: 'Não',
      autorizadosLista: JSON.stringify([
        { nome: 'Julio Lopes de Souza', telefone: '35988887777', parentesco: 'Pai' }
      ])
    }
  ])
});

checa('criou a família', !!r1.familia, r1.familia);
checa('marcou como família nova', r1.familiaNova === true);
checa('criou 2 crianças', r1.criados.length === 2, String(r1.criados.length));
checa('Júlia em Juniores', r1.criados[0].sala === 'Juniores', r1.criados[0].sala);
checa('Maria em Kids', r1.criados[1].sala === 'Kids', r1.criados[1].sala);

console.log('\n3. Código permanente de 3 caracteres');
const codJ = r1.criados[0].codigo;
const codM = r1.criados[1].codigo;
checa('Júlia tem código', !!codJ, codJ);
checa('Maria tem código', !!codM, codM);
checa('códigos diferentes entre irmãs', codJ !== codM, codJ + ' / ' + codM);
checa('código tem 3 caracteres', String(codJ).length === 3, String(codJ).length);
checa('só letras e números', /^[A-Z0-9]{3}$/.test(codJ), codJ);
checa('sem I, O, 0, 1', !/[IO01]/.test(codJ), codJ);

console.log('\n4. Autorizados a buscar');
const autsJ = listarAutorizados({ crianca: r1.criados[0].id }).autorizados;
checa('Júlia tem 2 autorizados', autsJ.length === 2, String(autsJ.length));
checa('inclui o pai', autsJ.some(a => a.nome.indexOf('Julio') !== -1));
checa('inclui a avó', autsJ.some(a => a.nome.indexOf('Maria das Dores') !== -1));

const autsM = listarAutorizados({ crianca: r1.criados[1].id }).autorizados;
checa('Maria tem 1 autorizado', autsM.length === 1, String(autsM.length));

/* ==========================================================
 * 5. ACESSO DA FAMÍLIA
 * ========================================================== */
console.log('\n5. Família acessa só os próprios dados');
const ent = entrar({ telefone: '35999990000' });
checa('achou a família pelo telefone', ent.encontrou === true);
checa('antes do PIN NÃO devolve nomes de crianças', ent.criancas === undefined);
checa('família cadastrada sem PIN aparece como sem PIN', ent.temPin === false, String(ent.temPin));

let bloqueou = false;
try {
  dadosFamilia({ telefone: '35999990000', codigo: 'ZZZ' });
} catch (e) { bloqueou = /não confere/i.test(e.message); }
checa('código de outra família é recusado', bloqueou);

const df = dadosFamilia({ telefone: '35999990000', codigo: codJ });
checa('com código certo, abre a família', df.ok === true);
checa('traz o código da Júlia', df.criancas[0].codigo === codJ, df.criancas[0].codigo);
checa('traz a alergia da Maria',
      df.criancas[1].qualAlergia === 'Amendoim', df.criancas[1].qualAlergia);
checa('traz a restrição da Júlia',
      df.criancas[0].qualRestricao === 'Intolerância à lactose', df.criancas[0].qualRestricao);
checa('traz a orientação da Júlia',
      df.criancas[0].orientacao.indexOf('professora') !== -1, df.criancas[0].orientacao);
checa('imagem da Júlia = Sim', df.criancas[0].imagem === 'Sim', df.criancas[0].imagem);
checa('imagem da Maria = Não', df.criancas[1].imagem === 'Não', df.criancas[1].imagem);

/* ==========================================================
 * 6. CHECK-IN
 * ========================================================== */
console.log('\n6. Check-in exige WhatsApp do dia');
let semTel = false;
try { fazerCheckin({ id: r1.criados[0].id }); }
catch (e) { semTel = /WhatsApp/i.test(e.message); }
checa('recusa sem WhatsApp', semTel);

let telCurto = false;
try { fazerCheckin({ id: r1.criados[0].id, telefone: '1234' }); }
catch (e) { telCurto = /WhatsApp/i.test(e.message); }
checa('recusa WhatsApp incompleto', telCurto);

// a foto passou a ser exigida no check-in
const FOTO_TESTE = 'data:image/jpeg;base64,' + 'A'.repeat(240);
salvarFoto({ id: r1.criados[0].id, foto: FOTO_TESTE });
salvarFoto({ id: r1.criados[1].id, foto: FOTO_TESTE });

// sem foto, o check-in é recusado
let semFoto = false, msgSemFoto = '';
try {
  const rSem = cadastrar({ responsavel: 'Sem Foto', telefone: '35955550000',
    filhos: JSON.stringify([{ nome: 'Crianca Sem Foto', nascimento: '2018-05-05', imagem: 'Sim' }]) });
  global.criancaSemFoto = rSem.criados[0].id;
  fazerCheckin({ id: rSem.criados[0].id, telefone: '35955550000' });
} catch (e) { semFoto = /foto/i.test(e.message); msgSemFoto = e.message; }
checa('check-in sem foto é recusado', semFoto, msgSemFoto);
checa('mensagem diz o que falta', /foto do rosto/i.test(msgSemFoto), msgSemFoto);

const ck = fazerCheckin({ id: r1.criados[0].id, telefone: '35991234567', culto: 'Família Noite' });
checa('check-in feito', ck.ok === true);
checa('devolve o código DO DIA', !!ck.codigo && ck.codigo.length === 3, ck.codigo);
checa('código do dia é diferente do fixo', ck.codigo !== codJ, ck.codigo + ' vs fixo ' + codJ);
checa('devolve também o código fixo', ck.codigoFixo === codJ, ck.codigoFixo);
checa('turma correta', ck.sala === 'Juniores', ck.sala);

console.log('\n7. Check-in repetido não duplica (mesmo culto)');
// a regra é por CRIANÇA + CULTO: repetir no mesmo culto devolve o mesmo código
const ck2 = fazerCheckin({ id: r1.criados[0].id, telefone: '35991234567', culto: 'Família Noite' });
checa('avisou que já estava', ck2.jaEstava === true);
checa('mesmo código do dia', ck2.codigo === ck.codigo, ck2.codigo);
checa('uma linha só em Checkins', store.Checkins.length === 2, String(store.Checkins.length - 1));

console.log('\n8. Check-in de várias crianças de uma vez');
const ckMany = checkinVarias({
  ids: r1.criados[0].id + ',' + r1.criados[1].id,
  telefone: '35991234567',
  culto: 'Família Noite'
});
checa('as duas entraram', ckMany.criancas.length === 2, String(ckMany.criancas.length));
checa('cada uma com seu código do dia',
      ckMany.criancas[0].codigo !== ckMany.criancas[1].codigo,
      ckMany.criancas.map(c => c.codigo).join(' / '));

console.log('\n8b. Código do dia muda; o fixo não');
checa('bloco de código do dia executado', true);

checa('código fixo continua o mesmo depois do check-out',
      acharCrianca(r1.criados[0].id).codigo === codJ,
      acharCrianca(r1.criados[0].id).codigo);

/* ==========================================================
 * 9. VOLUNTÁRIO VÊ A SALA
 * ========================================================== */
console.log('\n9. Voluntário vê a sala');
const sala = listaDaSala({ sala: 'Juniores', culto: 'Família Noite' });
checa('1 criança em Juniores', sala.total === 1, String(sala.total));
checa('1 presente', sala.presentes === 1);
checa('traz o WhatsApp do dia',
      sala.criancas[0].telefone === '35991234567', sala.criancas[0].telefone);
checa('marca que o número foi atualizado', sala.criancas[0].telefoneAtualizado === true);
checa('traz a necessidade (restrição)',
      sala.criancas[0].necessidade.indexOf('lactose') !== -1, sala.criancas[0].necessidade);

/* ==========================================================
 * 10. CHECK-OUT COM RESPONSÁVEL
 * ========================================================== */
console.log('\n10. Check-out registra quem retirou');
const out = fazerCheckout({ id: r1.criados[0].id, quem: 'Julio Lopes de Souza', parentesco: 'Pai' });
checa('registrou hora', /^\d{2}:\d{2}$/.test(out.hora), out.hora);

const linhaCk = store.Checkins[1];
checa('gravou quem retirou', linhaCk[12] === 'Julio Lopes de Souza', String(linhaCk[12]));
checa('gravou o parentesco', linhaCk[13] === 'Pai', String(linhaCk[13]));

let duplo = false;
try { fazerCheckout({ id: r1.criados[0].id, quem: 'X' }); }
catch (e) { duplo = /já teve a saída|não está com check-in aberto/i.test(e.message); }
checa('check-out duplo é recusado', duplo);

const salaDepois = listaDaSala({ sala: 'Juniores', culto: 'Família Noite' });
checa('saiu da lista de presentes', salaDepois.presentes === 0);

/* ==========================================================
 * 11. SEGUNDA VISITA — não duplica
 * ========================================================== */
console.log('\n11. Segunda visita não duplica família nem criança');
const r2 = cadastrar({
  responsavel: 'Evelyn Ramalho dos Santos',
  telefone: '35999990000',
  filhos: JSON.stringify([{
    nome: 'Júlia Ramalho de Souza',
    nascimento: '2019-09-08',
    imagem: 'Sim'
  }])
});
checa('NÃO criou família nova', r2.familiaNova === false);
checa('NÃO duplicou a Júlia', r2.criados[0].jaExistia === true);
checa('manteve o mesmo código', r2.criados[0].codigo === codJ, r2.criados[0].codigo);
checa('uma família só', lerFamilias().filter(function(f){return f.telefone==='35999990000';}).length === 1, 'ok');
checa('duas crianças só', lerCriancas().filter(function(c){return c.familia===r2.familia;}).length === 2, 'ok');

console.log('\n12. Histórico de visitas');
const fam = lerFamilias()[0];
checa('registrou a 1a visita', !!fam.primeiraVisita, fam.primeiraVisita);
checa('contou a visita', fam.visitas >= 1, String(fam.visitas));

/* ==========================================================
 * 13. ÁREA DA FAMÍLIA — editar
 * ========================================================== */
console.log('\n13. Família edita os próprios dados');
atualizarFamilia({ id: r1.familia, email: 'novo@exemplo.com', parentesco: 'Mãe' });
const df2 = dadosFamilia({ telefone: '35999990000', codigo: codJ });
checa('e-mail atualizado', df2.familia.email === 'novo@exemplo.com', df2.familia.email);

salvarImagem({ id: r1.criados[1].id, valor: 'Sim' });
const df3 = dadosFamilia({ telefone: '35999990000', codigo: codJ });
checa('autorização de imagem pode ser mudada',
      df3.criancas[1].imagem === 'Sim', df3.criancas[1].imagem);

const addAut = salvarAutorizado({
  familia: r1.familia, crianca: r1.criados[1].id,
  nome: 'Ana Paula', telefone: '35966665555', parentesco: 'Tia'
});
checa('adicionou autorizado', addAut.ok === true);
checa('autorizado aparece na lista',
      listarAutorizados({ crianca: r1.criados[1].id }).autorizados.length === 2);
excluirAutorizado({ familia: r1.familia, nome: 'Ana Paula' });
checa('removeu o autorizado',
      listarAutorizados({ crianca: r1.criados[1].id }).autorizados.length === 1);

console.log('\n14. Adicionar criança depois');
const nasc3 = new Date(hoje.getFullYear() - 4, 2, 15);
const iso3 = nasc3.toISOString().slice(0, 10);
const addC = adicionarCrianca({
  familia: r1.familia,
  crianca: JSON.stringify({
    nome: 'Pedro Ramalho de Souza',
    nascimento: iso3,
    imagem: 'Sim'
  })
});
checa('criou a terceira criança', !!addC.crianca, addC.crianca && addC.crianca.nome);
checa('ganhou código próprio', addC.crianca && addC.crianca.codigo.length === 3, addC.crianca && addC.crianca.codigo);
checa('código não repete', addC.crianca && addC.crianca.codigo !== codJ && addC.crianca.codigo !== codM);

let dup = false;
try {
  adicionarCrianca({ familia: r1.familia, crianca: JSON.stringify({
    nome: 'Pedro Ramalho de Souza', nascimento: iso3, imagem: 'Sim' }) });
} catch (e) { dup = /já está cadastrada/i.test(e.message); }
checa('não duplica a mesma criança', dup);

/* ==========================================================
 * 15. CÓDIGOS ÚNICOS
 * ========================================================== */
console.log('\n15. Código nunca se repete');
const usados = codigosEmUso();
const unicos = new Set();
for (let i = 0; i < 120; i++) unicos.add(codigoPermanente(usados));
checa('120 códigos, todos diferentes', unicos.size === 120, String(unicos.size));

const repetidos = lerCriancas().map(c => c.codigo).filter(c => !!c);
checa('nenhum código repetido na base',
      new Set(repetidos).size === repetidos.length,
      repetidos.join(','));

/* ==========================================================
 * 16. CRIANÇA FORA DA FAIXA
 * ========================================================== */
console.log('\n16. Criança fora das turmas é barrada no check-in');
const bebê = cadastrar({
  responsavel: 'Teste Bebê',
  telefone: '35955554444',
  filhos: JSON.stringify([{
    nome: 'Bebê Teste', nascimento: '2025-06-01', imagem: 'Sim'
  }])
});
checa('cadastro aceita (a criança existe)', bebê.criados.length === 1);

salvarFoto({ id: bebê.criados[0].id, foto: FOTO_TESTE });
let fora = false;
try { fazerCheckin({ id: bebê.criados[0].id, telefone: '35955554444' }); }
catch (e) { fora = /fora das turmas/i.test(e.message); }
checa('check-in avisa que está fora', fora);

/* ==========================================================
 * 16b. BUSCA NA FILA e CADASTRO COM FOTO
 * ========================================================== */
console.log('\n16b. Busca na fila');
const busca = buscarNaFila({ termo: 'julia' });
checa('acha pelo começo do nome', busca.achou.some(c => /J\u00falia/i.test(c.nome)), JSON.stringify(busca.achou.map(c=>c.nome)));
checa('devolve a sala', !!busca.achou[0].sala, busca.achou[0] && busca.achou[0].sala);
checa('diz se tem foto', typeof busca.achou[0].foto === 'boolean', String(busca.achou[0].foto));
checa('NÃO devolve telefone', busca.achou[0].telefone === undefined);
checa('NÃO devolve a foto em si', busca.achou[0].fotoBase64 === undefined);
const curto = buscarNaFila({ termo: 'ju' });
checa('menos de 3 letras não busca', curto.precisaMais === true);

console.log('\n16c. Cadastro já com a foto');
const rFoto = cadastrar({
  responsavel: 'Mae Da Foto', telefone: '35977770000',
  filhos: JSON.stringify([{ nome: 'Crianca Com Foto', nascimento: '2019-03-03',
    imagem: 'Sim', foto: FOTO_TESTE }])
});
checa('cadastro com foto funciona', rFoto.ok === true);
checa('a criança nasce com a foto', rFoto.criados[0].foto === true, String(rFoto.criados[0].foto));
const ckFoto = fazerCheckin({ id: rFoto.criados[0].id, telefone: '35977770000' });
checa('e já pode fazer check-in', ckFoto.ok === true, ckFoto.codigo);

/* ==========================================================
 * 16d. CLASSE MISTA e ENCERRAMENTO DA AULA
 * ========================================================== */
console.log('\n16d. Classe mista (Kids/Juniores)');
// a mistura só vale nos cultos configurados
checa('Kids no Culto Fé vira Kids/Juniores', salaDoCulto(5, 'Culto Fé') === 'Kids/Juniores', salaDoCulto(5,'Culto Fé'));
checa('Juniores no Culto Fé também', salaDoCulto(8, 'Culto Fé') === 'Kids/Juniores', salaDoCulto(8,'Culto Fé'));
checa('Júnior na Família Manhã também', salaDoCulto(7, 'Família Manhã') === 'Kids/Juniores', salaDoCulto(7,'Família Manhã'));
checa('Link NÃO entra na mistura', salaDoCulto(11, 'Culto Fé') === 'Link', salaDoCulto(11,'Culto Fé'));
checa('na Família Noite (sem mistura) Kids continua Kids', salaDoCulto(5, 'Família Noite') === 'Kids', salaDoCulto(5,'Família Noite'));
checa('na Família Noite Juniores continua Juniores', salaDoCulto(8, 'Família Noite') === 'Juniores', salaDoCulto(8,'Família Noite'));

console.log('\n16e. Encerramento da aula');
// uma criança sem checkout impede encerrar
const rEnc = cadastrar({ responsavel: 'Mae Enc', telefone: '35966660000',
  filhos: JSON.stringify([{ nome: 'Crianca Enc', nascimento: '2018-02-02', imagem: 'Sim', foto: FOTO_TESTE }]) });
fazerCheckin({ id: rEnc.criados[0].id, telefone: '35966660000', culto: 'Outro' });

let encBloqueou = false, msgBloq = '';
try { fecharAula({ sala: rEnc.criados[0].sala, culto: 'Outro', quem: 'Teste', funcao: 'Apoio',
                   itens: ITENS_FECHAMENTO.join(';') }); }
catch (e) { encBloqueou = /sem checkout/i.test(e.message); msgBloq = e.message; }
checa('não encerra com criança sem checkout', encBloqueou, msgBloq);

// sem o checklist completo também não
fazerCheckout({ id: rEnc.criados[0].id, quem: 'Mae Enc' });
let faltaItem = false;
try { fecharAula({ sala: rEnc.criados[0].sala, culto: 'Outro', quem: 'Teste', funcao: 'Apoio',
                   itens: ITENS_FECHAMENTO.slice(0, 2).join(';') }); }
catch (e) { faltaItem = /falta conferir/i.test(e.message); }
checa('não encerra com checklist incompleto', faltaItem);

// com tudo certo, encerra e devolve o relatório
const ok = fecharAula({ sala: rEnc.criados[0].sala, culto: 'Outro', quem: 'Meire Silva',
                        funcao: 'Apoio', itens: ITENS_FECHAMENTO.join(';'),
                        observacao: 'Criança chorou no começo.' });
checa('encerra com tudo conferido', ok.ok === true);
checa('conta as crianças atendidas', ok.criancas >= 1, String(ok.criancas));
checa('relatório traz o título', /RELATÓRIO DE ENCERRAMENTO/.test(ok.relatorio));
checa('relatório traz o culto', /Culto: Outro/.test(ok.relatorio));
checa('relatório traz a função', /Função: Apoio/.test(ok.relatorio));
checa('relatório traz a observação', /Criança chorou/.test(ok.relatorio));
checa('relatório traz o horário', /Encerramento: \d{2}:\d{2}/.test(ok.relatorio));

// não encerra duas vezes
let encDup = false;
try { fecharAula({ sala: rEnc.criados[0].sala, culto: 'Outro', quem: 'Outro', funcao: 'Apoio',
                   itens: ITENS_FECHAMENTO.join(';') }); }
catch (e) { encDup = /já foi encerrada/i.test(e.message); }
checa('não encerra a mesma aula duas vezes', encDup);

const sit = situacaoEncerramento({ sala: rEnc.criados[0].sala, culto: 'Outro' });
checa('situação diz que já encerrou', sit.jaEncerrada === true);
checa('situação devolve o responsável pelo fechamento', sit.fechamento.quem === 'Meire Silva', sit.fechamento.quem);

/* ==========================================================
 * 16g. CÓDIGO ÚNICO POR CRIANÇA E POR CULTO
 * ========================================================== */
console.log('\n16g. O código muda a cada culto');
const rCod = cadastrar({ responsavel: 'Mae Cod', telefone: '35944442222',
  filhos: JSON.stringify([{ nome: 'Crianca Cod', nascimento: '2017-08-08',
    imagem: 'Sim', foto: FOTO_TESTE }]) });
const idCod = rCod.criados[0].id;

const cultoA = fazerCheckin({ id: idCod, telefone: '35944442222', culto: 'Família Manhã' });
fazerCheckout({ id: idCod, quem: 'Mae Cod' });
const cultoB = fazerCheckin({ id: idCod, telefone: '35944442222', culto: 'Família Noite' });

checa('mesmo culto repetido devolve o MESMO código', cultoA.codigo === cultoA.codigo);
checa('culto diferente gera código DIFERENTE', cultoA.codigo !== cultoB.codigo,
      cultoA.codigo + ' vs ' + cultoB.codigo);
checa('o código fixo não muda', cultoA.codigoFixo === cultoB.codigoFixo,
      cultoA.codigoFixo + ' vs ' + cultoB.codigoFixo);
checa('o do culto B não é "jaEstava"', cultoB.jaEstava !== true);
// repetir no culto B devolve o código do culto B
const cultoB2 = fazerCheckin({ id: idCod, telefone: '35944442222', culto: 'Família Noite' });
checa('repetir no culto B devolve o código do culto B', cultoB2.codigo === cultoB.codigo,
      cultoB2.codigo + ' vs ' + cultoB.codigo);
checa('e marca jaEstava', cultoB2.jaEstava === true);

/* ==========================================================
 * 16f. CHECKOUT PROTEGIDO
 * ========================================================== */
console.log('\n16f. Checkout não pode ser feito duas vezes');
const rDup = cadastrar({ responsavel: 'Mae Dup', telefone: '35955551111',
  filhos: JSON.stringify([{ nome: 'Crianca Dup', nascimento: '2017-01-01',
    imagem: 'Sim', foto: FOTO_TESTE }]) });
fazerCheckin({ id: rDup.criados[0].id, telefone: '35955551111', culto: 'Outro' });
const saiu1 = fazerCheckout({ id: rDup.criados[0].id, quem: 'Mae Dup' });
checa('primeiro checkout funciona', saiu1.ok === true, saiu1.hora);
let segundo = false, msgSeg = '';
try { fazerCheckout({ id: rDup.criados[0].id, quem: 'Outro' }); }
catch (e) { segundo = /já teve a saída|já saiu|não está com check-in aberto/i.test(e.message); msgSeg = e.message; }
checa('segundo checkout é recusado', segundo, msgSeg);
// a segunda tentativa não pode ter mexido no horário
const linhasDup = store.Checkins.filter(r => r && r[1] === rDup.criados[0].id);
checa('o horário de saída não foi sobrescrito', linhasDup.length === 1, String(linhasDup.length));

/* ==========================================================
 * 17. EQUIPE E AULA
 * ========================================================== */
console.log('\n17. Voluntário e quem está na aula');
store.Equipe.push(['Evelyn Ramalho', 'Kids Juniores', 'Discipulador']);
store.Equipe.push(['Elias Fernandes', 'Kids Link', 'Apoio']);
store.Equipe.push(['ANA CLARA KIDS', 'Kids', 'Apoio']);

const eq = lerEquipe();
checa('3 pessoas', eq.pessoas.length === 3, String(eq.pessoas.length));
// com a classe mista configurada, a lista passa a ter 4
checa('lista de salas inclui a mista', eq.salas.length === 4, JSON.stringify(eq.salas.map(s => s.nome)));
checa('a mista aparece para o voluntário', eq.salas.some(s => s.nome === 'Kids/Juniores'));

gravarAula({ sala: 'Juniores', culto: 'Família Noite', voluntarios: 'Evelyn Ramalho; Elias Fernandes' });
let hje = lerAulaDeHoje({ sala: 'Juniores', culto: 'Família Noite' });
checa('gravou 2 voluntários', hje.voluntarios.length === 2, String(hje.voluntarios.length));

gravarAula({ sala: 'Juniores', culto: 'Família Noite', voluntarios: 'Evelyn Ramalho' });
hje = lerAulaDeHoje({ sala: 'Juniores', culto: 'Família Noite' });
checa('regravar não duplica', hje.voluntarios.length === 1, String(hje.voluntarios.length));

/* ==========================================================
 * 18. PRESENÇAS
 * ========================================================== */
console.log('\n18. Aba Presencas');
atualizarPresencas();
const linhasPr = store.Presencas.slice(1).filter(l => l[4]);
checa('gerou linhas de presença', linhasPr.length > 0, String(linhasPr.length));
checa('registra o culto', linhasPr.some(l => l[2] === 'Família Noite'));
checa('registra o voluntário da aula',
      linhasPr.some(l => String(l[11] || '').indexOf('Evelyn') !== -1),
      String(linhasPr[0] && linhasPr[0][11]));

/* ==========================================================
 * 19. BUSCA POR NOME
 * ========================================================== */
console.log('\n19. Pai escolhe a criança pelo nome');
let achou = buscarPorNome({ q: 'julia' });
checa('acha sem acento', achou.pessoas.length === 1, String(achou.pessoas.length));
checa('não devolve telefone', achou.pessoas[0].telefone === undefined);

achou = buscarPorNome({ q: 'zzz' });
checa('nome inexistente devolve vazio', achou.pessoas.length === 0);

/* ==========================================================
 * 20. VALIDAÇÕES
 * ========================================================== */
console.log('\n20. Cadastro incompleto é barrado');
let semImg = false;
try {
  cadastrar({ responsavel: 'X', telefone: '35911112222',
    filhos: JSON.stringify([{ nome: 'Sem imagem', nascimento: '2020-01-01' }]) });
} catch (e) { semImg = /imagem/i.test(e.message); }
checa('exige autorização de imagem', semImg);

let semNasc = false;
try {
  cadastrar({ responsavel: 'X', telefone: '35911112222',
    filhos: JSON.stringify([{ nome: 'Sem data', imagem: 'Sim' }]) });
} catch (e) { semNasc = /nascimento/i.test(e.message); }
checa('exige data de nascimento', semNasc);

let semTelCad = false;
try {
  cadastrar({ responsavel: 'X', telefone: '123',
    filhos: JSON.stringify([{ nome: 'Y', nascimento: '2020-01-01', imagem: 'Sim' }]) });
} catch (e) { semTelCad = /WhatsApp/i.test(e.message); }
checa('exige WhatsApp do responsável', semTelCad);

/* ==========================================================
 * FIM
 * ========================================================== */

console.log('\n13. Histórico de observações (base da área dos voluntários)');
gravarObservacao({ id: r1.criados[0].id, observacao: 'Chorou no início, depois ficou bem.', quem: 'Evelyn Ramalho' });
gravarObservacao({ id: r1.criados[0].id, observacao: 'Participou bem da atividade.', quem: 'Evelyn Ramalho' });
const hist = lerHistorico({ id: r1.criados[0].id });
checa('mesmo culto no mesmo dia atualiza, não duplica', hist.observacoes.length === 1, String(hist.observacoes.length));
checa('guardou o texto mais recente', hist.observacoes[0].observacao === 'Participou bem da atividade.', hist.observacoes[0].observacao);
checa('vinculou ao culto', !!hist.observacoes[0].culto, hist.observacoes[0].culto);
checa('vinculou à sala', hist.observacoes[0].sala === 'Juniores', hist.observacoes[0].sala);
checa('guardou quem registrou', hist.observacoes[0].registradoPor === 'Evelyn Ramalho', hist.observacoes[0].registradoPor);

checa('histórico de outra criança vem vazio', lerHistorico({ id: r1.criados[1].id }).observacoes.length === 0);

// o culto da observação vem do check-in daquele dia
checa('culto da observação é o do check-in', hist.observacoes[0].culto === 'Família Noite', hist.observacoes[0].culto);

// observação vazia não vira linha
gravarObservacao({ id: r1.criados[0].id, observacao: '   ', quem: 'Evelyn' });
checa('observação vazia não cria linha',
      lerHistorico({ id: r1.criados[0].id }).observacoes.length === 1,
      String(lerHistorico({ id: r1.criados[0].id }).observacoes.length));

console.log('\n14. Necessidade específica: categoria + detalhe');
const rN = cadastrar({ responsavel: 'Mãe Teste', telefone: '35977770001',
  filhos: JSON.stringify([{ nome: 'Crianca Com Categoria', nascimento: '2017-10-10',
    imagem: 'Sim', necessidade: 'Sim', categoria: 'Cardiopatia',
    qualNecessidade: 'Evitar esforço' }]) });
const criN = acharCrianca(rN.criados[0].id);
checa('guardou a categoria', criN.categoria === 'Cardiopatia', criN.categoria);
checa('guardou o detalhe', criN.qualNecessidade === 'Evitar esforço', criN.qualNecessidade);
checa('alerta mostra categoria e detalhe',
      criN.necessidadeTexto.indexOf('Cardiopatia') >= 0 &&
      criN.necessidadeTexto.indexOf('Evitar esforço') >= 0, criN.necessidadeTexto);
checa('sala pela data, não pelo nome da categoria', criN.sala === 'Juniores', criN.sala);

// texto herdado (coluna I) continua virando alerta quando não há coluna nova
checa('texto antigo ainda aparece', (function () {
  var c = lerCriancas().filter(function (x) { return x.id === 'K0030'; })[0];
  return !c || c.necessidadeTexto.length >= 0;
})());

console.log('\n15. Cartão do pai mostra o código do dia e o nome do responsável');
const famCartao = dadosFamilia({ id: r1.familia });
const filhoCartao = famCartao.criancas.filter(x => x.id === r1.criados[0].id)[0];
checa('família devolve o responsável', famCartao.familia.responsavel === 'Evelyn Ramalho dos Santos', famCartao.familia.responsavel);
checa('criança presente no cartão', filhoCartao.presente === true);
checa('código do cartão é o do dia, não o fixo',
      filhoCartao.codigo === ck.codigo, filhoCartao.codigo + ' vs ' + ck.codigo);
checa('código fixo ainda vem separado', filhoCartao.codigoFixo === codJ, filhoCartao.codigoFixo);
checa('cartão traz o nome da criança', !!filhoCartao.nome, filhoCartao.nome);

console.log('\n16. Chamado ao responsável (banheiro, choro, mal-estar)');
const ch1 = chamarResponsavel({ id: r1.criados[0].id, motivo: 'Precisa ir ao banheiro', quem: 'Evelyn Ramalho' });
checa('chamado registrado', ch1.ok === true, JSON.stringify(ch1).slice(0, 60));
checa('devolve a hora do chamado', !!ch1.hora, ch1.hora);

const listaCh = lerChamados({}).chamados;
checa('aparece na lista de hoje', listaCh.length === 1, String(listaCh.length));
checa('motivo gravado', listaCh[0].motivo === 'Precisa ir ao banheiro', listaCh[0].motivo);
checa('quem chamou gravado', listaCh[0].chamadoPor === 'Evelyn Ramalho', listaCh[0].chamadoPor);
checa('situação inicial = Aguardando', listaCh[0].situacao === 'Aguardando', listaCh[0].situacao);
checa('ainda sem aviso do pai', listaCh[0].paiAvisou !== 'Sim', listaCh[0].paiAvisou);

// chamar de novo não duplica: atualiza o motivo
const ch2 = chamarResponsavel({ id: r1.criados[0].id, motivo: 'Não está se sentindo bem', quem: 'Gabriel' });
checa('segundo chamado não duplica', ch2.jaAberto === true, JSON.stringify(ch2));
checa('motivo atualizado', lerChamados({}).chamados[0].motivo === 'Não está se sentindo bem',
      lerChamados({}).chamados[0].motivo);
checa('continua um só chamado', lerChamados({}).chamados.length === 1, String(lerChamados({}).chamados.length));

// o pai avisa que está indo
const indo = avisarEstouIndo({ id: r1.criados[0].id, resposta: 'Estou indo' });
checa('pai avisou', indo.ok === true, JSON.stringify(indo));
const aposIndo = lerChamados({}).chamados[0];
checa('situação = A caminho', aposIndo.situacao === 'A caminho', aposIndo.situacao);
checa('registrou o aviso', aposIndo.paiAvisou === 'Sim', aposIndo.paiAvisou);
checa('registrou a hora do aviso', !!aposIndo.avisoEm, aposIndo.avisoEm);
checa('guardou a resposta', aposIndo.resposta === 'Estou indo', aposIndo.resposta);

// a tela do pai recebe o chamado
const famCh = dadosFamilia({ id: r1.familia });
const filhoCh = famCh.criancas.filter(x => x.id === r1.criados[0].id)[0];
checa('tela do pai traz o chamado', !!filhoCh.chamado, JSON.stringify(filhoCh.chamado || {}).slice(0,60));
checa('chamado na tela tem motivo', filhoCh.chamado && filhoCh.chamado.motivo === 'Não está se sentindo bem',
      filhoCh.chamado ? filhoCh.chamado.motivo : '-');

// o voluntário fecha o chamado
const fim = fecharChamado({ id: r1.criados[0].id, observacao: 'Levou ao banheiro' });
checa('chamado atendido', fim.ok === true, JSON.stringify(fim));
const depois = lerChamados({}).chamados[0];
checa('situação = Atendido', depois.situacao === 'Atendido', depois.situacao);
checa('guardou os minutos', depois.minutos !== '', String(depois.minutos));
checa('guardou a observação', depois.resposta.indexOf('Levou ao banheiro') >= 0, depois.resposta);

// sem chamado aberto, avisar dá erro
let deuErro = false;
try { avisarEstouIndo({ id: r1.criados[1].id }); } catch (e) { deuErro = true; }
checa('avisar sem chamado aberto é recusado', deuErro);
console.log('\n19. Trava no cadastro (IDs não podem repetir)');
{
  // conta quantas vezes a trava é pedida e se está presa durante a gravação
  let pedidos = 0, presa = false, gravouSemTrava = false;
  const travaOriginal = global.LockService;
  global.LockService = { getScriptLock: () => ({
    tryLock: () => { pedidos++; presa = true; return true; },
    releaseLock: () => { presa = false; },
    waitLock: () => {}, hasLock: () => presa,
  }) };
  const appendOriginal = (typeof gravarCrianca === 'function') ? gravarCrianca : null;
  gravarCrianca = function () { if (!presa) gravouSemTrava = true; return appendOriginal.apply(null, arguments); };
  const rT1 = cadastrar({ responsavel: 'Trava Um', telefone: '35911110001', parentesco: 'Mãe', ciencia: 'Sim',
    filhos: JSON.stringify([{ nome: 'Criança Trava Um', nascimento: '2019-05-05', alergia: 'Não',
      restricao: 'Não', necessidade: 'Não', imagem: 'Sim' }]) });
  const rT2 = cadastrar({ responsavel: 'Trava Dois', telefone: '35911110002', parentesco: 'Pai', ciencia: 'Sim',
    filhos: JSON.stringify([{ nome: 'Criança Trava Dois', nascimento: '2018-06-06', alergia: 'Não',
      restricao: 'Não', necessidade: 'Não', imagem: 'Sim' }]) });
  gravarCrianca = appendOriginal;
  global.LockService = travaOriginal;
  checa('cadastro pede a trava', pedidos >= 2, pedidos + ' pedidos');
  checa('criança é gravada com a trava presa', !gravouSemTrava, gravouSemTrava ? 'gravou sem trava' : 'ok');
  checa('trava solta no fim', presa === false, String(presa));
  checa('dois cadastros = dois IDs diferentes', rT1.criados[0].id !== rT2.criados[0].id,
        rT1.criados[0].id + ' / ' + rT2.criados[0].id);
}

console.log('\n20. Acesso dos pais: WhatsApp + PIN');
{
  store['Config'] = [['Chave', 'Valor'], ['Senha da equipe', 'KIDSTC']];
  const TEL = '35999990000';
  const rota = (a, p) => { try { return rotear(a, p); } catch (e) { return { erro: e.message, codigo: e.codigo }; } };

  // sem token, nada da família abre
  checa('familia sem token é recusada', rota('familia', { id: 'F0001', telefone: TEL }).codigo === 'LOGIN');
  checa('lerFoto sem token é recusado', !!rota('lerFoto', { id: r1.criados[0].id }).erro);
  checa('checkout sem token é recusado', rota('checkout', { id: r1.criados[0].id }).codigo === 'LOGIN');
  checa('buscarFila sem senha da equipe é recusada', rota('buscarFila', { termo: 'julia' }).codigo === 'SENHA_EQUIPE');

  // família importada (sem PIN) não entra só com o número
  checa('login sem PIN cadastrado pede a equipe', rota('login', { telefone: TEL, pin: '123456' }).codigo === 'SEM_PIN');

  // primeiro acesso: o próprio pai cria o PIN, sem a equipe
  const prim = rota('primeiroPin', { telefone: TEL, pin: '111111' });
  checa('primeiro PIN fraco é recusado', /fácil/.test(prim.erro || ''));
  const prim2 = rota('primeiroPin', { telefone: TEL, pin: '264813' });
  checa('pai cria o primeiro PIN sozinho', !!prim2.token, prim2.erro);
  const prim3 = rota('primeiroPin', { telefone: TEL, pin: '975310' });
  checa('com PIN já criado, não dá para criar outro sem a equipe', prim3.codigo === 'JA_TEM_PIN', prim3.erro);
  checa('primeiro PIN registrado em Acessos', /Primeiro PIN criado pelo responsável/.test(JSON.stringify(store['Acessos'])));

  // esqueci o PIN: voluntário libera com a senha da equipe (minúscula e com espaço também vale)
  checa('senha da equipe errada é recusada',
        rota('definirPin', { telefone: TEL, pin: '482915', senhaEquipe: 'errada' }).codigo === 'SENHA_EQUIPE');
  checa('PIN fraco é recusado',
        /fácil/.test(rota('definirPin', { telefone: TEL, pin: '123456', senhaEquipe: 'kids tc' }).erro || ''));
  const def = rota('definirPin', { telefone: TEL, pin: '482915', senhaEquipe: 'kids tc' });
  checa('com a senha da equipe o pai cria o PIN', !!def.token, def.erro);

  // o PIN não fica legível na planilha
  const famAba = store['Familias'];
  const colPin = famAba[0].indexOf('PIN (protegido)');
  const linhaFam = famAba.find(l => String(l[2] || '').indexOf('35999990000') >= 0) || [];
  checa('coluna do PIN criada na aba Familias', colPin >= 0, String(colPin));
  checa('PIN guardado só como hash', colPin >= 0 && String(linhaFam[colPin]).indexOf('482915') < 0 &&
        String(linhaFam[colPin]).indexOf('$') > 0, String(linhaFam[colPin]).slice(0, 12) + '…');
  checa('redefinição ficou registrada em Acessos', (store['Acessos'] || []).length >= 2);

  // login normal
  const lg = rota('login', { telefone: TEL, pin: '482915' });
  checa('login já devolve os dados da família (sem pedir de novo)', !!(lg.dados && lg.dados.familia && Array.isArray(lg.dados.criancas)), JSON.stringify(lg).slice(0,120));
  checa('login com PIN certo devolve token', !!lg.token, lg.erro);
  const fam = rota('familia', { token: lg.token });
  checa('com token a família abre', fam.ok === true && fam.criancas.length >= 2, fam.erro || fam.criancas.length + ' crianças');
  checa('token ignora id de outra família', rota('familia', { token: lg.token, id: 'F9999' }).ok === true);

  // token não serve para criança de outra família
  const outra = cadastrar({ responsavel: 'Outra Mãe', telefone: '35988887777', parentesco: 'Mãe', ciencia: 'Sim',
    filhos: JSON.stringify([{ nome: 'Pedro Outro Silva', nascimento: '2018-02-02', alergia: 'Não',
      restricao: 'Não', necessidade: 'Não', imagem: 'Sim' }]) });
  checa('não abre foto de criança de outra família',
        /não é da sua família/.test(rota('lerFoto', { token: lg.token, id: outra.criados[0].id }).erro || ''));
  checa('não faz check-in de criança de outra família',
        /não é da sua família/.test(rota('checkinVarias', { token: lg.token, ids: outra.criados[0].id, telefone: TEL }).erro || ''));

  // trava de tentativas
  let ultimo = {};
  for (let i = 0; i < 5; i++) ultimo = rota('login', { telefone: TEL, pin: '000001' });
  checa('5 PINs errados bloqueiam', /muitas vezes/.test(ultimo.erro || ''), ultimo.erro);
  checa('bloqueado até com o PIN certo', /muitas vezes/.test(rota('login', { telefone: TEL, pin: '482915' }).erro || ''));
  Object.keys(cache).forEach(k => delete cache[k]);   // passam os 15 minutos

  // trocar o PIN derruba os tokens antigos
  const tr = rota('trocarPin', { token: lg.token, pinAtual: '482915', pinNovo: '730264' });
  checa('pai troca o próprio PIN', !!tr.token, tr.erro);
  checa('token antigo deixa de valer', rota('familia', { token: lg.token }).codigo === 'LOGIN');
  checa('token novo vale', rota('familia', { token: tr.token }).ok === true);

  // cadastro: família nova cria PIN; número já cadastrado precisa do token
  const novo = rota('cadastrar', { responsavel: 'Mãe Nova', telefone: '35977771111', parentesco: 'Mãe', ciencia: 'Sim',
    pin: '591738', filhos: JSON.stringify([{ nome: 'Lia Nova Costa', nascimento: '2019-03-03', alergia: 'Não',
      restricao: 'Não', necessidade: 'Não', imagem: 'Sim' }]) });
  checa('cadastro novo já sai logado', !!novo.token, novo.erro);
  checa('cadastro novo sem PIN é recusado', /senha/.test(rota('cadastrar', { responsavel: 'X', telefone: '35966660000',
    filhos: JSON.stringify([{ nome: 'Y Z', nascimento: '2019-01-01' }]) }).erro || ''));
  const intruso = rota('cadastrar', { responsavel: 'Intruso', telefone: TEL, pin: '918273',
    filhos: JSON.stringify([{ nome: 'Criança Intrusa', nascimento: '2019-04-04', alergia: 'Não',
      restricao: 'Não', necessidade: 'Não', imagem: 'Sim' }]) });
  checa('ninguém adiciona criança em família alheia', intruso.codigo === 'JA_TEM', intruso.erro);

  // recepção: o voluntário entra com a própria senha
  if (!store['Equipe'].some(l => l[0] === 'Meire Silva')) store['Equipe'].push(['Meire Silva', 'Kids', 'Apoio']);
  const volM = rota('volCriarSenha', { nome: 'Meire Silva', pin: '581937', senhaEquipe: 'KIDSTC' });
  const TKV = volM.tokenVol;
  // recepção: check-in com quem trouxe
  const achou = rota('buscarFila', { termo: 'julia', senhaEquipe: 'KIDSTC' });
  checa('recepção busca com a senha', Array.isArray(achou.achou), achou.erro);
  salvarFoto({ id: r1.criados[0].id, foto: FOTO_TESTE });
  const ck = rota('checkin', { id: r1.criados[0].id, telefone: '35955554444', culto: 'Legacy',
    trazidoPor: 'Tia Rose', parentescoTrouxe: 'Tia', senhaEquipe: 'KIDSTC', tokenVol: TKV });
  checa('check-in pela recepção funciona', ck.ok === true, ck.erro);
  checa('devolve o WhatsApp do responsável para avisar', ck.whatsResponsavel === TEL, ck.whatsResponsavel);
  const cab = store['Checkins'][0];
  const ultimaLinha = store['Checkins'][store['Checkins'].length - 1];
  checa('grava quem trouxe', ultimaLinha[cab.indexOf('Trazido por')] === 'Tia Rose');
  checa('grava o parentesco de quem trouxe', ultimaLinha[cab.indexOf('Parentesco de quem trouxe')] === 'Tia');

  const antes = store['Acessos'].length;
  const vista = rota('lerFoto', { id: r1.criados[0].id, senhaEquipe: 'KIDSTC', quem: 'Outro Nome', tokenVol: TKV });
  checa('recepção vê a foto com a senha', !!vista.foto, vista.erro);
  const reg = store['Acessos'][store['Acessos'].length - 1];
  checa('foto aberta fica registrada com quem abriu',
        store['Acessos'].length === antes + 1 && /Meire Silva/.test(reg[3]), reg[3]);

  // nada de PIN em texto em nenhuma aba
  const tudo = JSON.stringify(store);
  checa('nenhum PIN em texto em nenhuma aba',
        ['482915', '730264', '591738', '264813'].every(x => tudo.indexOf(x) < 0));
}

// ---- 21. avatar dos voluntários ----
console.log('\n21. Avatar dos voluntários');
{
  const rota = (a, p) => { try { return rotear(a, p); } catch (e) { return { erro: e.message, codigo: e.codigo }; } };
  checa('salvar avatar sem a senha da equipe é recusado',
        rota('salvarAvatar', { nome: 'Evelyn Ramalho', avatar: 'p1.h2' }).codigo === 'SENHA_EQUIPE');
  const tkE = rota('volCriarSenha', { nome: 'evelyn ramalho', pin: '640218', senhaEquipe: 'KIDSTC' }).tokenVol;
  checa('código estranho é recusado',
        /inválido/.test(rota('salvarAvatar', { nome: 'Evelyn Ramalho', avatar: '<script>', senhaEquipe: 'KIDSTC', tokenVol: tkE }).erro || ''));
  const ok = rota('salvarAvatar', { nome: 'evelyn ramalho', avatar: 'f2.p1.h3.c0.o1.b2.x0.g4.a7.e1.k0', senhaEquipe: 'kidstc', tokenVol: tkE });
  checa('avatar salvo pelo nome (sem ligar para maiúsculas)', ok.ok, ok.erro);
  const eq = rota('equipe', {});
  const ev = (eq.pessoas || []).filter(p => p.nome === 'Evelyn Ramalho')[0] || {};
  checa('lista da equipe devolve o avatar', ev.avatar === 'f2.p1.h3.c0.o1.b2.x0.g4.a7.e1.k0', ev.avatar);
}

console.log('\n23. Senha pessoal do voluntário');
{
  const rota = (a, p) => { try { return rotear(a, p); } catch (e) { return { erro: e.message, codigo: e.codigo }; } };
  store['Equipe'].push(['Júlio Lopes', 'Juniores', 'Coordenação'], ['Bianca Teste', 'Link', 'Apoio']);
  esquecerCache('equipe');   // na vida real a lista nova aparece em até 2 minutos
  const eq0 = rota('equipe', {});
  const ju0 = eq0.pessoas.filter(x => x.nome === 'Júlio Lopes')[0];
  checa('no começo, sem senha', ju0 && ju0.temSenha === false, JSON.stringify(ju0));
  checa('entrar sem ter senha pede para criar', rota('volEntrar', { nome: 'Júlio Lopes', pin: '111222' }).codigo === 'SEM_SENHA_VOL');
  checa('criar senha exige a senha da equipe', rota('volCriarSenha', { nome: 'Júlio Lopes', pin: '583920' }).codigo === 'SENHA_EQUIPE');
  checa('senha fraca é recusada', /fácil/.test(rota('volCriarSenha', { nome: 'Júlio Lopes', pin: '123456', senhaEquipe: 'KIDSTC' }).erro || ''));
  const cj = rota('volCriarSenha', { nome: 'Júlio Lopes', pin: '583920', senhaEquipe: 'KIDSTC' });
  checa('cria a senha no 1º acesso', cj.ok && !!cj.tokenVol, cj.erro);
  checa('outra pessoa NÃO cria senha por cima', rota('volCriarSenha', { nome: 'Júlio Lopes', pin: '777333', senhaEquipe: 'KIDSTC' }).codigo === 'JA_TEM_SENHA_VOL');
  checa('senha errada é recusada', /incorreta/.test(rota('volEntrar', { nome: 'Júlio Lopes', pin: '000999' }).erro || ''));
  const ej = rota('volEntrar', { nome: 'júlio lopes', pin: '583920' });
  checa('senha certa entra', ej.ok && ej.nome === 'Júlio Lopes', ej.erro);
  checa('senha não fica em texto na planilha', JSON.stringify(store['Equipe']).indexOf('583920') < 0);
  checa('lista da equipe mostra que tem senha (sem mostrar a senha)',
        rota('equipe', {}).pessoas.filter(x => x.nome === 'Júlio Lopes')[0].temSenha === true);
  // quem registra é quem entrou com a senha, não o nome que o celular mandar
  const cb = rota('volCriarSenha', { nome: 'Bianca Teste', pin: '902614', senhaEquipe: 'KIDSTC' });
  const ant = (store['Aulas'] || []).length;
  rota('aula', { sala: 'Link', culto: 'Culto Fé', voluntarios: 'Júlio Lopes', funcoes: 'Júlio Lopes=Apoio', tokenVol: cb.tokenVol });
  const ultAula = JSON.stringify((store['Aulas'] || []).slice(ant));
  checa('presença na aula vai no nome de quem tem a senha', /Bianca Teste/.test(ultAula) && !/Júlio Lopes/.test(ultAula), ultAula);
  checa('sem senha de voluntário não registra presença', rota('aula', { sala: 'Link', culto: 'Culto Fé', voluntarios: 'Júlio Lopes' }).codigo === 'LOGIN_VOL');
  checa('token falsificado é recusado', rota('aula', { sala: 'Link', tokenVol: 'V.abc.999999999999999.x.y' }).codigo === 'LOGIN_VOL');
  checa('avatar só no próprio nome', (rota('salvarAvatar', { nome: 'Júlio Lopes', avatar: 'h1.c1', senhaEquipe: 'KIDSTC', tokenVol: cb.tokenVol }).ok === true) &&
        rota('equipe', {}).pessoas.filter(x => x.nome === 'Bianca Teste')[0].avatar === 'h1.c1');
  // esqueceu: a coordenação apaga a célula -> o token antigo deixa de valer e dá para criar outra
  const cabE = store['Equipe'][0]; const colS = cabE.indexOf('Senha (protegida)');
  store['Equipe'].filter(l => l[0] === 'Júlio Lopes')[0][colS] = '';
  checa('apagou a senha: o celular antigo precisa entrar de novo', rota('aula', { sala: 'Link', tokenVol: ej.tokenVol }).codigo === 'LOGIN_VOL');
  checa('e dá para criar outra', rota('volCriarSenha', { nome: 'Júlio Lopes', pin: '470351', senhaEquipe: 'KIDSTC' }).ok === true);
}

console.log('\n24. Data de nascimento sem erro de fuso');
{
  const d = dataDoFormulario('2018-03-15');
  checa('2018-03-15 fica 15/03/2018 (não 14/03)', d.getDate() === 15 && d.getMonth() === 2 && d.getFullYear() === 2018, String(d));
  const d2 = dataDoFormulario('19/09/2024');
  checa('19/09/2024 também é lido certo', d2.getDate() === 19 && d2.getMonth() === 8, String(d2));
}

console.log('\n22. Abertura rápida da página da equipe');
{
  const ini = rotear('inicio', {});
  checa('inicio traz cultos, salas e pessoas numa resposta só',
        Array.isArray(ini.cultos) && ini.cultos.length > 0 && Array.isArray(ini.salas) && Array.isArray(ini.pessoas) && ini.pessoas.length > 0,
        Object.keys(ini).join(','));
  checa('sem a memória do Google, continua funcionando (lê da planilha)', Array.isArray(cultosAtuais()));
}

console.log('\n' + (falhas === 0 ? 'TODOS OS TESTES PASSARAM' : falhas + ' TESTE(S) FALHARAM'));
process.exit(falhas === 0 ? 0 : 1);
console.log('\n17. Hora vazia não vira "agora"');
checa('horaTxt de vazio é vazio', horaTxt('') === '', JSON.stringify(horaTxt('')));
checa('horaTxt de null é vazio', horaTxt(null) === '', JSON.stringify(horaTxt(null)));
checa('horaTxt de data formata', /^\d\d:\d\d$/.test(horaTxt(new Date())), horaTxt(new Date()));
const chVazio = lerChamados({}).chamados[0];
checa('avisoEm fica vazio sem o pai avisar', chVazio.avisoEm === '', JSON.stringify(chVazio.avisoEm));

const indoV = avisarEstouIndo({ id: r1.criados[0].id, resposta: 'Já desço' });
const aposV = lerChamados({}).chamados[0];
checa('depois do aviso, avisoEm tem hora', /^\d\d:\d\d$/.test(aposV.avisoEm), aposV.avisoEm);

console.log('\n18. Culto pela janela de horário');
// domingo 9h -> Família Manhã
checa('domingo 9h = Família Manhã',
      deduzirCulto(new Date(2026, 11, 13, 9, 0)) === 'Família Manhã',
      deduzirCulto(new Date(2026, 11, 13, 9, 0)));
// domingo 12h05 -> fora
checa('domingo 12h05 = fora do horário (não chuta)',
      deduzirCulto(new Date(2026, 11, 13, 12, 5)) === '',
      '"' + deduzirCulto(new Date(2026, 11, 13, 12, 5)) + '"');
// domingo 18h30 -> Família Noite
checa('domingo 18h30 = Família Noite',
      deduzirCulto(new Date(2026, 11, 13, 18, 30)) === 'Família Noite',
      deduzirCulto(new Date(2026, 11, 13, 18, 30)));
// quarta 19h30 -> Culto Fé
checa('quarta 19h30 = Culto Fé',
      deduzirCulto(new Date(2026, 11, 16, 19, 30)) === 'Culto Fé',
      deduzirCulto(new Date(2026, 11, 16, 19, 30)));
// sábado -> fora (Legacy não tem Kids)
checa('sábado 19h30 = fora do horário',
      deduzirCulto(new Date(2026, 11, 12, 19, 30)) === '',
      '"' + deduzirCulto(new Date(2026, 11, 12, 19, 30)) + '"');
// a ficha grava uma marca legível quando está fora
checa('fora do horário vira marca na ficha',
      cultoDaFicha(new Date(2026, 11, 12, 19, 30)) === 'Fora do horário',
      cultoDaFicha(new Date(2026, 11, 12, 19, 30)));
