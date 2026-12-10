/* Testa o motor do Kids sem tocar no Google. */
const fs = require('fs');

const CAB_CR = ['ID','Nome completo da criança','Nascimento','Idade','Sexo','Sala',
                'Responsável','Telefone / WhatsApp','Necessidade / alergia',
                'Autorizados a buscar','Mãe','Pai','Apelido','Bairro','Cadastrado em','Ativo'];
const CAB_CK = ['Carimbo de data/hora','ID da criança','Nome','Sala','Código','Entrada',
                'Saída','Culto','Observação do voluntário','Registrado por'];
const CAB_EQ = ['Nome','Sala','Função'];

const store = {
  Criancas: [CAB_CR.slice()],
  Checkins: [CAB_CK.slice()],
  Equipe: [CAB_EQ.slice()],
};

function abaFalsa(nome) {
  const linhas = store[nome];
  const largura = linhas[0].length;
  return {
    getName: () => nome,
    getLastRow: () => linhas.length,
    getLastColumn: () => largura,
    setFrozenRows: () => {},
    appendRow: (l) => {
      const linha = [];
      for (let i = 0; i < largura; i++) linha.push(l[i] === undefined ? '' : l[i]);
      linhas.push(linha);
    },
    getRange: (r, c, nr, nc) => ({
      getValues: () => {
        const out = [];
        for (let i = 0; i < nr; i++) {
          const row = linhas[r - 1 + i] || [];
          const cells = [];
          for (let j = 0; j < nc; j++) cells.push(row[c - 1 + j] === undefined ? '' : row[c - 1 + j]);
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
      setValue: (v) => { linhas[r - 1][c - 1] = v; },
      setFontWeight: () => {},
      setNumberFormat: () => {},
    }),
    getDataRange: () => ({
      getValues: () => linhas.map(r => {
        const o = [];
        for (let j = 0; j < largura; j++) o.push(r[j] === undefined ? '' : r[j]);
        return o;
      }),
    }),
  };
}

global.SpreadsheetApp = {
  getActiveSpreadsheet: () => ({
    getSheetByName: (n) => (store[n] ? abaFalsa(n) : null),
    insertSheet: (n) => { store[n] = [[]]; return abaFalsa(n); },
    getSheets: () => Object.keys(store).map(abaFalsa),
  }),
  openById: () => global.SpreadsheetApp.getActiveSpreadsheet(),
};
global.Utilities = {
  formatDate: (d, tz, fmt) => {
    const p = n => String(n).padStart(2, '0');
    if (fmt === 'HH:mm') return p(d.getHours()) + ':' + p(d.getMinutes());
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
  },
};
global.Session = { getScriptTimeZone: () => 'America/Sao_Paulo' };
global.ContentService = {
  createTextOutput: (t) => ({ setMimeType: () => ({ t }), t }),
  MimeType: { JSON: 'json' },
};
global.Logger = { log: () => {} };

eval(fs.readFileSync(__dirname + '/Codigo.gs', 'utf8'));

let falhas = 0;
function checa(nome, ok, detalhe) {
  console.log((ok ? '  OK   ' : '  FALHA') + '  ' + nome + (detalhe ? '  -> ' + detalhe : ''));
  if (!ok) falhas++;
}

console.log('\n1. Salas pela data de nascimento');
checa('1 ano -> Berçário', salaDaIdade(1) === 'Berçário', salaDaIdade(1));
checa('5 anos -> Kids', salaDaIdade(5) === 'Kids', salaDaIdade(5));
checa('8 anos -> Juniores', salaDaIdade(8) === 'Juniores', salaDaIdade(8));
checa('12 anos -> Link', salaDaIdade(12) === 'Link', salaDaIdade(12));
checa('15 anos -> fora', salaDaIdade(15) === 'Fora do Kids', salaDaIdade(15));

console.log('\n2. Idade pela data (não pela idade digitada)');
const hoje = new Date();
const nasc = new Date(hoje.getFullYear() - 6, hoje.getMonth(), hoje.getDate() + 1);
checa('quem faz 6 amanhã ainda tem 5', idadeEm(nasc, hoje) === 5, String(idadeEm(nasc, hoje)));

console.log('\n3. Cadastro de uma família com dois filhos');
const cad = cadastrar({
  responsavel: 'Evelyn Ramalho',
  telefone: '(35) 99999-0000',
  filhos: JSON.stringify([
    { nome: 'Júlia Ramalho de Souza', nascimento: '2019-09-08', sexo: 'Feminino',
      necessidade: '' },
    { nome: 'Maria Ramalho de Souza', nascimento: '2025-01-09', sexo: 'Feminino',
      necessidade: 'Alergia a leite' },
  ]),
});
checa('criou 2 crianças', cad.criados.length === 2);
checa('IDs sequenciais', cad.criados[0].id === 'K0001' && cad.criados[1].id === 'K0002',
      cad.criados.map(c => c.id).join(','));
checa('Júlia em Juniores', cad.criados[0].sala === 'Juniores', cad.criados[0].sala);
checa('Maria em Berçário', cad.criados[1].sala === 'Berçário', cad.criados[1].sala);

console.log('\n4. Busca pelo telefone do responsável');
const busca = buscarPorTelefone('35999990000');
checa('achou a família', busca.encontrou === true);
checa('devolveu as 2 crianças', busca.criancas.length === 2);
checa('nenhuma presente ainda', busca.criancas.every(c => !c.presente));

console.log('\n5. Check-in');
const ck = fazerCheckin({ id: 'K0001', culto: 'Família Noite' });
checa('gerou código', !!ck.codigo, ck.codigo);
checa('código com 3 caracteres', String(ck.codigo).length === 3, ck.codigo);
checa('sala correta', ck.sala === 'Juniores');

console.log('\n6. Check-in repetido não duplica');
const ck2 = fazerCheckin({ id: 'K0001' });
checa('avisou que já estava', ck2.jaEstava === true);
checa('mesmo código', ck2.codigo === ck.codigo);
checa('uma linha só em Checkins', store.Checkins.length === 2, String(store.Checkins.length - 1));

console.log('\n7. Lista da sala do voluntário');
const sala = listaDaSala({ sala: 'Juniores' });
checa('1 criança na sala', sala.total === 1);
checa('1 presente', sala.presentes === 1);
checa('código aparece na lista', sala.criancas[0].codigo === ck.codigo);

console.log('\n8. Observação do voluntário');
gravarObservacao({ id: 'K0001', observacao: 'Chorou no início, depois brincou bem.' });
const sala2 = listaDaSala({ sala: 'Juniores' });
checa('observação gravada', sala2.criancas[0].observacao.indexOf('Chorou') === 0);

console.log('\n9. Check-out');
const out = fazerCheckout({ id: 'K0001' });
checa('registrou hora', /^\d{2}:\d{2}$/.test(out.hora), out.hora);
const sala3 = listaDaSala({ sala: 'Juniores' });
checa('saiu da lista de presentes', sala3.presentes === 0);
checa('saída preenchida', !!sala3.criancas[0].saida, sala3.criancas[0].saida);

console.log('\n10. Check-out repetido é recusado');
let recusou = false;
try { fazerCheckout({ id: 'K0001' }); } catch (e) { recusou = true; }
checa('recusou o segundo check-out', recusou);

console.log('\n11. Código não se repete no mesmo dia');
const codigos = new Set([ck.codigo]);
for (let i = 0; i < 40; i++) codigos.add(codigoUnico(new Date()));
checa('41 códigos, todos diferentes', codigos.size === 41, codigos.size + ' únicos');

console.log('\n12. Cadastro incompleto é barrado');
let barrou = false;
try {
  cadastrar({ responsavel: 'X', telefone: '35999990000',
    filhos: JSON.stringify([{ nome: 'Sem data' }]) });
} catch (e) { barrou = /nascimento/i.test(e.message); }
checa('exige data de nascimento', barrou);

console.log('\n' + (falhas === 0 ? 'TODOS OS TESTES PASSARAM' : falhas + ' TESTE(S) FALHARAM'));
process.exit(falhas === 0 ? 0 : 1);
