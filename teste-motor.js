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
                'Cadastrado em','Ativo','Uso de imagem','Necessidade / alergia'];

const CAB_AUT = ['Família','ID da criança','Nome','Telefone','Parentesco','Ativo'];

const CAB_CK = ['Carimbo de data/hora','ID da criança','Nome','Sala','Código','Código do dia','Entrada',
                'Saída','Culto','Observação do voluntário','Registrado por',
                'WhatsApp do dia','Retirado por','Parentesco de quem retirou'];

const CAB_EQ = ['Nome','Sala(s)','Função'];

const CAB_PR = ['Data','Dia da semana','Culto','Sala','Criança','Entrada','Saída',
                'Observação?','Observação','Responsável','WhatsApp do dia','Voluntários na aula'];

const CAB_AU = ['Data','Dia da semana','Culto','Sala','Voluntário','Registrado em'];

const store = {
  Familias: [CAB_FAM.slice()],
  Criancas: [CAB_CR.slice()],
  Autorizados: [CAB_AUT.slice()],
  Checkins: [CAB_CK.slice()],
  Equipe: [CAB_EQ.slice()],
  Presencas: [CAB_PR.slice()],
  Aulas: [CAB_AU.slice()],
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
        setValue: (v) => {
          while (linhas.length < r) linhas.push([]);
          if (!linhas[r - 1]) linhas[r - 1] = [];
          linhas[r - 1][c - 1] = v;
        },
        getValue: () => {
          const row = linhas[r - 1] || [];
          return row[c - 1] === undefined ? '' : row[c - 1];
        },
        setFontWeight: () => {},
        setNumberFormat: () => {},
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
    insertSheet: (n) => { store[n] = [[]]; return abaFalsa(n); },
    getSheets: () => Object.keys(store).map(abaFalsa),
  }),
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
checa('devolveu 2 crianças', ent.criancas.length === 2, String(ent.criancas.length));
checa('NÃO devolve telefone na busca', ent.criancas[0].telefone === undefined);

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

const ck = fazerCheckin({ id: r1.criados[0].id, telefone: '35991234567', culto: 'Família Noite' });
checa('check-in feito', ck.ok === true);
checa('devolve o código DO DIA', !!ck.codigo && ck.codigo.length === 3, ck.codigo);
checa('código do dia é diferente do fixo', ck.codigo !== codJ, ck.codigo + ' vs fixo ' + codJ);
checa('devolve também o código fixo', ck.codigoFixo === codJ, ck.codigoFixo);
checa('turma correta', ck.sala === 'Juniores', ck.sala);

console.log('\n7. Check-in repetido não duplica');
const ck2 = fazerCheckin({ id: r1.criados[0].id, telefone: '35991234567' });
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
checa('código do dia não repete', (function () {
  var vistos = {};
  var ok = true;
  for (var i = 0; i < 80; i++) {
    var c = codigoDoDia(new Date());
    if (vistos[c]) ok = false;
    vistos[c] = true;
  }
  return ok;
})());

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
catch (e) { duplo = /não está com check-in aberto/i.test(e.message); }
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
checa('uma família só', store.Familias.length === 2, String(store.Familias.length - 1));
checa('duas crianças só', store.Criancas.length === 3, String(store.Criancas.length - 1));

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

let fora = false;
try { fazerCheckin({ id: bebê.criados[0].id, telefone: '35955554444' }); }
catch (e) { fora = /fora das turmas/i.test(e.message); }
checa('check-in avisa que está fora', fora);

/* ==========================================================
 * 17. EQUIPE E AULA
 * ========================================================== */
console.log('\n17. Voluntário e quem está na aula');
store.Equipe.push(['Evelyn Ramalho', 'Kids Juniores', 'Discipulador']);
store.Equipe.push(['Elias Fernandes', 'Kids Link', 'Apoio']);
store.Equipe.push(['ANA CLARA KIDS', 'Kids', 'Apoio']);

const eq = lerEquipe();
checa('3 pessoas', eq.pessoas.length === 3, String(eq.pessoas.length));
checa('3 salas na lista', eq.salas.length === 3, JSON.stringify(eq.salas.map(s => s.nome)));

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
console.log('\n' + (falhas === 0 ? 'TODOS OS TESTES PASSARAM' : falhas + ' TESTE(S) FALHARAM'));
process.exit(falhas === 0 ? 0 : 1);
