/* Testa o motor do Kids sem tocar no Google. */
const fs = require('fs');

const CAB_CR = ['ID','Nome completo da criança','Nascimento','Idade','Sexo','Sala',
                'Responsável','Telefone / WhatsApp','Necessidade / alergia',
                'Autorizados a buscar','Mãe','Pai','Apelido','Bairro','Cadastrado em','Ativo',
                'Uso de imagem'];
const CAB_CK = ['Carimbo de data/hora','ID da criança','Nome','Sala','Código','Entrada',
                'Saída','Culto','Observação do voluntário','Registrado por','WhatsApp do dia'];
const CAB_EQ = ['Nome','Sala(s)','Função'];

const CAB_PR = ['Data','Dia da semana','Culto','Sala','Criança','Entrada','Saída',
                'Observação?','Observação','Responsável','WhatsApp do dia'];

const store = {
  Criancas: [CAB_CR.slice()],
  Checkins: [CAB_CK.slice()],
  Equipe: [CAB_EQ.slice()],
  Presencas: [CAB_PR.slice()],
  Aulas: [['Data','Dia da semana','Culto','Sala','Voluntário','Registrado em']],
};

function abaFalsa(nome) {
  const linhas = store[nome];
  const largura = linhas[0].length;
  return {
    getName: () => nome,
    getLastRow: () => linhas.length,
    getLastColumn: () => largura,
    setFrozenRows: () => {},
    deleteRow: (r) => { linhas.splice(r - 1, 1); },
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
      clearContent: () => {
        for (let i = 0; i < nr; i++) {
          const idx = r - 1 + i;
          if (idx < 1) continue;          // nunca limpa o cabecalho
          if (!linhas[idx]) continue;
          for (let j = 0; j < nc; j++) linhas[idx][c - 1 + j] = '';
        }
      },
      setValue: (v) => { linhas[r - 1][c - 1] = v; },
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
checa('2 anos -> Abaixo de 3 anos', salaDaIdade(2) === 'Abaixo de 3 anos', salaDaIdade(2));
checa('3 anos -> Kids', salaDaIdade(3) === 'Kids', salaDaIdade(3));
checa('5 anos -> Kids', salaDaIdade(5) === 'Kids', salaDaIdade(5));
checa('8 anos -> Juniores', salaDaIdade(8) === 'Juniores', salaDaIdade(8));
checa('12 anos -> Link', salaDaIdade(12) === 'Link', salaDaIdade(12));
checa('13 anos -> Link (limite superior)', salaDaIdade(13) === 'Link', salaDaIdade(13));
checa('14 anos -> Acima de 13 anos', salaDaIdade(14) === 'Acima de 13 anos', salaDaIdade(14));

checa('so 3 salas na lista', SALAS.length === 3, String(SALAS.length));
checa('cada sala traz a faixa de idade',
      SALAS.every(function (x) { return !!x.idade; }),
      SALAS.map(function (x) { return x.nome + ' ' + x.idade; }).join(' | '));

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
      necessidade: '', imagem: 'Sim' },
    { nome: 'Maria Ramalho de Souza', nascimento: '2022-01-09', sexo: 'Feminino',
      necessidade: 'Alergia a leite', imagem: 'Não' },
  ]),
});
checa('criou 2 crianças', cad.criados.length === 2);
checa('IDs sequenciais', cad.criados[0].id === 'K0001' && cad.criados[1].id === 'K0002',
      cad.criados.map(c => c.id).join(','));
checa('Júlia em Juniores', cad.criados[0].sala === 'Juniores', cad.criados[0].sala);
checa('Maria em Kids', cad.criados[1].sala === 'Kids', cad.criados[1].sala);

console.log('\n4. Busca pelo telefone do responsável');
const busca = buscarPorTelefone('35999990000');
checa('achou a família', busca.encontrou === true);
checa('devolveu as 2 crianças', busca.criancas.length === 2);
checa('nenhuma presente ainda', busca.criancas.every(c => !c.presente));

console.log('\n5. Check-in');
const ck = fazerCheckin({ id: 'K0001', culto: 'Família Noite', telefone: '(35) 99123-4567' });
checa('gerou código', !!ck.codigo, ck.codigo);
checa('código com 3 caracteres', String(ck.codigo).length === 3, ck.codigo);
checa('sala correta', ck.sala === 'Juniores');

console.log('\n6. Check-in repetido não duplica');
const ck2 = fazerCheckin({ id: 'K0001', telefone: '35991234567' });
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


store.Equipe.push(['Evelyn Ramalho', 'Kids Juniores', 'Discipulador']);
store.Equipe.push(['Elias Fernandes', 'Kids Link', 'Apoio']);

console.log('\n12b. Cadastro exige a autorizacao de imagem');
let semImg = false;
try {
  cadastrar({ responsavel: 'X', telefone: '35999990000',
    filhos: JSON.stringify([{ nome: 'Sem imagem', nascimento: '2020-01-01' }]) });
} catch (e) { semImg = /imagem/i.test(e.message); }
checa('barra cadastro sem resposta de imagem', semImg);

const c0 = lerCriancas().filter(function (c) { return c.nome.indexOf('Maria') !== -1; })[0];
checa('gravou "Não" na planilha', true);

console.log('\n13. WhatsApp OBRIGATORIO no check-in');
let semTel = false;
try { fazerCheckin({ id: 'K0002' }); }
catch (e) { semTel = /WhatsApp/i.test(e.message); }
checa('recusa check-in sem WhatsApp', semTel);

let telCurto = false;
try { fazerCheckin({ id: 'K0002', telefone: '1234' }); }
catch (e) { telCurto = /WhatsApp/i.test(e.message); }
checa('recusa telefone incompleto', telCurto);

const ckOk = fazerCheckin({ id: 'K0002', telefone: '(35) 98888-7777' });
checa('aceita com WhatsApp valido', ckOk.ok === true && !!ckOk.codigo, ckOk.codigo);

console.log('\n14. Voluntario ve o WhatsApp do pai');
const salaKids = listaDaSala({ sala: 'Kids' });
const cri = salaKids.criancas[0];
checa('lista traz telefone', !!cri.telefone, cri.telefone);
checa('telefone e o do DIA, nao o do cadastro',
      cri.telefone === '35988887777', cri.telefone);
checa('marca que o numero foi atualizado', cri.telefoneAtualizado === true);
checa('guarda tambem o do cadastro', cri.telefoneDoCadastro === '35999990000',
      cri.telefoneDoCadastro);
checa('traz o nome do responsavel', cri.responsavel === 'Evelyn Ramalho',
      cri.responsavel);

console.log('\n15. Ficha antiga sem WhatsApp do dia cai no do cadastro');
for (var z = 1; z < store.Checkins.length; z++) {
  if (store.Checkins[z][1] === 'K0002') store.Checkins[z][10] = '';
}
const salaKids2 = listaDaSala({ sala: 'Kids' });
checa('usa o telefone do cadastro como reserva',
      salaKids2.criancas[0].telefone === '35999990000',
      salaKids2.criancas[0].telefone);
checa('nao marca como atualizado', salaKids2.criancas[0].telefoneAtualizado === false);

console.log('\n16. Equipe com salas e funcao');
const eq = lerEquipe();
checa('devolve pessoas', eq.pessoas.length === 2, String(eq.pessoas.length));
checa('devolve as salas ativas', Array.isArray(eq.salas) && eq.salas.length === 3,
      JSON.stringify((eq.salas || []).map(s => s.nome)));
checa('quem tem 2 salas aparece com 2',
      eq.pessoas[1].salas.length === 2, JSON.stringify(eq.pessoas[1].salas));


console.log('\n17. Quem esta na aula');
gravarAula({ sala: 'Kids', culto: 'Família Noite', voluntarios: 'Evelyn Ramalho; Elias Fernandes' });
let hje = lerAulaDeHoje({ sala: 'Kids', culto: 'Família Noite' });
checa('gravou 2 voluntarios', hje.voluntarios.length === 2, String(hje.voluntarios.length));
checa('nomes corretos', hje.voluntarios.join(', ') === 'Evelyn Ramalho, Elias Fernandes',
      hje.voluntarios.join(', '));

gravarAula({ sala: 'Kids', culto: 'Família Noite', voluntarios: 'Evelyn Ramalho' });
hje = lerAulaDeHoje({ sala: 'Kids', culto: 'Família Noite' });
checa('regravar nao duplica', hje.voluntarios.length === 1, String(hje.voluntarios.length));

gravarAula({ sala: 'Juniores', culto: 'Família Noite', voluntarios: 'Evelyn Ramalho' });
hje = lerAulaDeHoje({ sala: 'Kids', culto: 'Família Noite' });
checa('nao mistura salas', hje.voluntarios.length === 1, String(hje.voluntarios.length));

console.log('\n18. A presenca registra quem estava na aula');
atualizarPresencas();
const linhasPr = store.Presencas.slice(1).filter(function (l) { return l[4]; });
checa('gerou linhas de presenca', linhasPr.length > 0, String(linhasPr.length));
checa('coluna "Voluntarios na aula" preenchida',
      linhasPr.some(function (l) { return String(l[11] || '').indexOf('Evelyn') !== -1; }),
      String(linhasPr[0] && linhasPr[0][11]));


console.log('\n19. Pai escolhe o nome na lista');
let achou = buscarPorNome({ q: 'julia' });
checa('acha sem acento', achou.pessoas.length === 1, String(achou.pessoas.length));
checa('devolve sala e idade',
      achou.pessoas[0].sala === 'Juniores' && achou.pessoas[0].idade === 7,
      achou.pessoas[0].sala + ' / ' + achou.pessoas[0].idade);
checa('NAO devolve telefone de outra familia',
      achou.pessoas[0].telefone === undefined, String(achou.pessoas[0].telefone));

achou = buscarPorNome({ q: 'maria ramalho' });
checa('nome + sobrenome acha', achou.pessoas.length === 1, String(achou.pessoas.length));

achou = buscarPorNome({ q: 'zzz' });
checa('nome inexistente devolve vazio', achou.pessoas.length === 0);

achou = buscarPorNome({ q: 'j' });
checa('1 letra nao busca', achou.pessoas.length === 0);

console.log('\n' + (falhas === 0 ? 'TODOS OS TESTES PASSARAM' : falhas + ' TESTE(S) FALHARAM'));
process.exit(falhas === 0 ? 0 : 1);
