/* ==========================================================
   AVATAR DOS VOLUNTÁRIOS — rosto "Avataaars" + nossos enfeites
   O avatar é só um código curto (ex.: "f2.p1.h0.c3...") guardado na
   aba Equipe. O desenho é feito aqui no celular (dicebear-avataaars.js):
   não usa internet nem pesa na planilha.
   Arte do rosto: Avataaars, de Pablo Stanley (livre para uso pessoal e
   comercial). Código: DiceBear (licença MIT).
   ========================================================== */

var AV_FUNDO = ['#FFD5DC', '#FFDFBF', '#C0AEDE', '#D1D4F9', '#B6E3F4', '#C8F0D8', '#F6C600', '#F25940'];
var AV_PELE = ['#FFDBB4', '#EDB98A', '#D08B5B', '#AE5D29', '#8D5524', '#614335'];
var AV_CABELO_COR = ['#2C1B18', '#4A312C', '#724133', '#A55728', '#B58143', '#D6B370', '#ECDCBF', '#C93305', '#E8E1E1', '#F59797', '#B39DDB', '#7A1F3D', '#3753D2'];
var AV_VEU_COR = ['#FF488E', '#FFAFB9', '#9B7BEA', '#65C9FF', '#5199E4', '#25557C', '#A7FFC4', '#FFFFB1', '#FF5C5C', '#262E33', '#E6E6E6', '#FFFFFF'];
var AV_ARMACAO = ['#262E33', '#FF488E', '#9B7BEA', '#65C9FF', '#FF5C5C', '#E0A800', '#FFFFFF'];
var AV_ROUPA = ['#FF488E', '#FFAFB9', '#FF5C5C', '#9B7BEA', '#F6C600', '#FFFFB1', '#A7FFC4', '#1FA971', '#65C9FF', '#5199E4', '#25557C', '#929598', '#262E33', '#FFFFFF'];

var AV_CHAPEUS = ['hijab', 'turban', 'hat', 'winterHat1', 'winterHat02', 'winterHat03', 'winterHat04'];

/* gen: uma letra por opção — F = só feminino, M = só masculino, B = os dois */
var AV_PARTES = [
  { k: 'm', tit: 'Modelo', nomes: ['Feminino', 'Masculino'] },
  { k: 'h', tit: 'Cabelo', aba: 'cabelo', zoom: 'cabeca',
    ids: ['bigHair', 'longButNotTooLong', 'straight01', 'straight02', 'straightAndStrand', 'curvy', 'miaWallace', 'bob', 'bun', 'curly', 'frida', 'froBand', 'fro', 'dreads', 'frizzle', 'shaggy', 'shortCurly', 'shortWaved', 'dreads01', 'dreads02', 'shortFlat', 'shortRound', 'theCaesarAndSidePart', 'theCaesar', 'sides', 'shavedSides', 'shaggyMullet', '', 'hijab', 'turban', 'hat', 'winterHat1', 'winterHat02', 'winterHat03', 'winterHat04'],
    gen: 'FFFFFFFFFFFFBBBBBMMMMMMMMMMMFBBBBBB',
    nomes: ['Volumoso', 'Longo', 'Liso longo', 'Liso repicado', 'Liso com mecha', 'Ondulado', 'Franja reta', 'Chanel', 'Coque', 'Cacheado', 'Trança com flores', 'Black com faixa', 'Black power', 'Dreads', 'Crespo curto', 'Repicado', 'Cacheado curto', 'Curto ondulado', 'Dreads curtinho', 'Dreads presos', 'Curto liso', 'Curto redondo', 'Social', 'Militar', 'Calvo', 'Raspado dos lados', 'Mullet', 'Careca', 'Véu', 'Turbante', 'Chapéu', 'Touca de lã', 'Touca com pompom', 'Touca de orelhas', 'Gorro de tricô'] },
  { k: 'c', tit: 'Cor do cabelo', aba: 'cabelo', cores: AV_CABELO_COR, so: function (o) { return !avTemChapeu(o) || o.x > 0; } },
  { k: 't', tit: 'Cor do véu / chapéu', aba: 'cabelo', cores: AV_VEU_COR, so: avTemChapeu },

  { k: 'p', tit: 'Tom de pele', aba: 'rosto', cores: AV_PELE },
  { k: 'o', tit: 'Olhos', aba: 'rosto', zoom: 'rosto',
    ids: ['default', 'happy', 'wink', 'hearts', 'side', 'squint', 'surprised', 'winkWacky', 'eyeRoll', 'closed', 'xDizzy', 'cry'],
    nomes: ['Normal', 'Feliz', 'Piscadinha', 'Apaixonada', 'Olhando de lado', 'Desconfiada', 'Surpresa', 'Maluquinha', 'Revirando', 'Fechados', 'Tonta', 'Emocionada'] },
  { k: 's', tit: 'Sobrancelhas', aba: 'rosto', zoom: 'rosto',
    ids: ['defaultNatural', 'raisedExcitedNatural', 'flatNatural', 'upDownNatural', 'sadConcernedNatural', 'angryNatural', 'default', 'raisedExcited', 'unibrowNatural'],
    gen: 'BBBBBBFFM',
    nomes: ['Natural', 'Animada', 'Reta', 'Uma levantada', 'Preocupada', 'Brava', 'Fininha', 'Fininha animada', 'Monocelha'] },
  { k: 'b', tit: 'Boca', aba: 'rosto', zoom: 'rosto',
    ids: ['smile', 'twinkle', 'default', 'tongue', 'eating', 'screamOpen', 'serious', 'concerned', 'disbelief', 'grimace', 'sad'],
    nomes: ['Sorriso', 'Sorrisinho', 'Tranquila', 'Língua de fora', 'Comendo', 'Gritando', 'Séria', 'Preocupada', 'Ué?', 'Dentes cerrados', 'Triste'] },
  { k: 'e', tit: 'Detalhe no rosto', aba: 'rosto', zoom: 'rosto',
    gen: 'BFBFFBBB',
    nomes: ['Nada', 'Bochechas coradas', 'Sardas', 'Pintinha charmosa', 'Brilhinhos', 'Nariz de palhaço', 'Curativo', 'Pintura de gatinho'] },
  { k: 'x', tit: 'Bigode e barba', aba: 'rosto', zoom: 'rosto',
    ids: ['', 'beardLight', 'beardMedium', 'beardMajestic', 'moustacheFancy', 'moustacheMagnum'],
    gen: 'BMMMMM',
    nomes: ['Nada', 'Barba rala', 'Barba', 'Barbona', 'Bigode chique', 'Bigodão'] },

  { k: 'a', tit: 'Na cabeça', aba: 'enfeites', zoom: 'cabeca',
    velho: [0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
    gen: 'BFFFFFBFFBBBBBBBBBBMBB',
    nomes: ['Nada', 'Tiara de flores', 'Coroa de princesa', 'Laço', 'Presilha de flor', 'Arco', 'Orelhas de coelho', 'Chapéu de sol', 'Orelhas de gato', 'Unicórnio', 'Auréola', 'Coroa', 'Chapéu de festa', 'Gorro de Natal', 'Antenas de abelha', 'Fone de ouvido', 'Boné', 'Boné de hélice', 'Chef de cozinha', 'Viking', 'Pirata', 'Cartola mágica'] },
  { k: 'g', tit: 'Óculos', aba: 'enfeites', zoom: 'rosto',
    ids: ['', 'round', 'prescription02', 'prescription01', 'kurt', 'sunglasses', 'wayfarers', 'eyepatch', '#4', '#5', '#7', '#8'],
    gen: 'BBBBBBBBFBBM',
    nomes: ['Nada', 'Redondo', 'Quadrado', 'Leitura', 'Estrela de cinema', 'Escuro', 'Estiloso', 'Tapa-olho', 'Coração', 'Estrela', 'Mergulho', 'Monóculo'] },
  { k: 'u', tit: 'Cor dos óculos', aba: 'enfeites', cores: AV_ARMACAO, so: function (o) { return o.g >= 1 && o.g <= 6; } },
  { k: 'j', tit: 'Brincos', aba: 'enfeites', zoom: 'rosto', gen: 'BFFFFFF',
    nomes: ['Nada', 'Argola dourada', 'Pérola', 'Estrelinha', 'Coraçãozinho', 'Gota brilhante', 'Florzinha'] },
  { k: 'n', tit: 'Colar e gola', aba: 'enfeites', gen: 'BFFBFBM',
    nomes: ['Nada', 'Colar de pérolas', 'Colar de coração', 'Cruz', 'Gola de babado', 'Cachecol', 'Gravata borboleta'] },

  { k: 'r', tit: 'Roupa', aba: 'roupa',
    ids: ['shirtScoopNeck', 'shirtVNeck', 'shirtCrewNeck', 'collarAndSweater', 'hoodie', 'overall', 'blazerAndShirt', 'blazerAndSweater', 'graphicShirt'],
    gen: 'FBBBBBBBB',
    nomes: ['Decote redondo', 'Gola V', 'Camiseta', 'Suéter com gola', 'Moletom', 'Jardineira', 'Blazer', 'Blazer e suéter', 'Camiseta com desenho'] },
  { k: 'w', tit: 'Desenho da camiseta', aba: 'roupa', so: function (o) { return o.r === 8; },
    ids: ['bear', 'deer', 'diamond', 'pizza', 'hola', 'bat'],
    nomes: ['Ursinho', 'Cervo', 'Diamante', 'Pizza', 'Hola!', 'Morcego'] },
  { k: 'k', tit: 'Cor da roupa', aba: 'roupa', cores: AV_ROUPA },
  { k: 'f', tit: 'Fundo', aba: 'roupa', cores: AV_FUNDO }
];

var AV_ABAS = [['cabelo', '💇‍♀️ Cabelo'], ['rosto', '😊 Rosto'], ['enfeites', '👑 Enfeites'], ['roupa', '👕 Roupa']];

function avParte(k) { return AV_PARTES.filter(function (x) { return x.k === k; })[0]; }
function avQtd(parte) { return parte.cores ? parte.cores.length : parte.nomes.length; }
function avTemChapeu(o) { return AV_CHAPEUS.indexOf(avParte('h').ids[o.h]) >= 0; }
function avMostrar(pt, o) { return !pt.so || pt.so(o); }

/* a opção i desta parte combina com o modelo (0 feminino, 1 masculino)? */
function avPermitido(pt, i, m) {
  if (!pt.gen) return true;
  var g = pt.gen.charAt(i) || 'B';
  return g === 'B' || g === (m ? 'M' : 'F');
}
function avOpcoesDe(pt, m) {
  var out = [];
  for (var i = 0; i < avQtd(pt); i++) if (avPermitido(pt, i, m)) out.push(i);
  return out;
}
/* troca o modelo e tira tudo o que não combina (barba no feminino, brinco no masculino...) */
function avAjustarModelo(o, m) {
  o.m = m;
  AV_PARTES.forEach(function (pt) {
    if (!pt.gen || avPermitido(pt, o[pt.k], m)) return;
    if (pt.k === 'h') o.h = m ? 20 : 0;       // curto liso / volumoso
    else if (pt.k === 'r') o.r = 2;           // camiseta
    else o[pt.k] = avOpcoesDe(pt, m)[0];
  });
  return o;
}

/* "h2.c3..." -> {h:2, c:3, ...}; o que faltar vira 0 */
function avLer(codigo) {
  var o = {};
  AV_PARTES.forEach(function (pt) { o[pt.k] = 0; });
  String(codigo || '').split('.').forEach(function (par) {
    var m = /^([a-z])(\d{1,2})$/.exec(par);
    if (!m || !(m[1] in o)) return;
    o[m[1]] = Math.min(parseInt(m[2], 10), avQtd(avParte(m[1])) - 1);
  });
  // avatar salvo antes de existir o "modelo": com barba ou cabelo curto masculino vira masculino
  if (!/(^|\.)m\d/.test(String(codigo || '')) && (o.x > 0 || !avPermitido(avParte('h'), o.h, 0))) o.m = 1;
  return o;
}
function avCodigo(o) {
  return AV_PARTES.map(function (pt) { return pt.k + (o[pt.k] || 0); }).join('.');
}
function avSorte(n) { return Math.floor(Math.random() * n); }
function avUm(lista) { return lista[avSorte(lista.length)]; }
function avSortear(modelo) {
  var m = (modelo === 0 || modelo === 1) ? modelo : (Math.random() < 0.9 ? 0 : 1);   // 90% da equipe são mulheres
  var o = { m: m };
  AV_PARTES.forEach(function (pt) {
    if (pt.k === 'm') return;
    o[pt.k] = avUm(avOpcoesDe(pt, m));
  });
  // os enfeites aparecem bastante, mas nem sempre tudo junto
  if (Math.random() < 0.08 && !m) o.h = 28;                      // véu, às vezes
  if (!m) o.x = 0; else if (Math.random() < 0.5) o.x = 0;
  if (Math.random() < 0.7) o.o = avUm([0, 1, 2, 3]);
  if (Math.random() < 0.75) o.b = avUm([0, 1, 2]);
  if (Math.random() < 0.8) o.s = avUm([0, 1, 2, 3]);
  if (Math.random() < 0.6) o.g = 0;
  if (Math.random() < 0.55) o.a = 0;
  if (Math.random() < 0.35) o.j = 0;
  if (Math.random() < 0.5) o.n = 0;
  if (Math.random() < 0.5) o.e = m ? 0 : avUm([0, 1]);
  if (Math.random() < 0.6) o.c = avSorte(9);            // cores naturais na maioria
  if (Math.random() < 0.6) o.f = avSorte(AV_FUNDO.length);
  return avAjustarModelo(o, m);
}

/* iniciais coloridas: enquanto a pessoa não monta o avatar */
function avIniciais(nome, tam) {
  var p = String(nome || '').trim().split(/\s+/);
  var ini = ((p[0] || '')[0] || '') + (p.length > 1 ? (p[p.length - 1][0] || '') : '');
  var soma = 0;
  for (var i = 0; i < String(nome).length; i++) soma += String(nome).charCodeAt(i);
  var cores = ['#F25940', '#3753D2', '#1FA971', '#9B7BEA', '#E2357B', '#F6C600'];
  var cor = cores[soma % cores.length];
  return '<svg class="avatar" viewBox="0 0 100 100" width="' + tam + '" height="' + tam + '" aria-hidden="true">' +
    '<circle cx="50" cy="50" r="50" fill="' + cor + '"/>' +
    '<text x="50" y="50" dy=".35em" text-anchor="middle" font-family="Nunito,Inter,system-ui,sans-serif" ' +
    'font-weight="800" font-size="38" fill="' + (cor === '#F6C600' ? '#1D1D1B' : '#fff') + '">' +
    esc(ini.toUpperCase()) + '</text></svg>';
}

/* avatar pronto para pôr na tela */
function avatarDe(nome, codigo, tam) {
  return codigo ? desenharAvatar(codigo, tam) : avIniciais(nome, tam);
}

function avSemCerquilha(c) { return String(c).replace('#', '').toLowerCase(); }

/* nossos enfeites foram desenhados num rosto de 100x100; aqui eles são
   colocados no rosto do Avataaars (280x280) */
var AV_ENCAIXE = 'translate(141 115) scale(2.4) translate(-50 -53)';
var AV_CABELO_ALTO = ['bigHair', 'curly', 'fro', 'froBand', 'frizzle', 'dreads', 'curvy', 'frida', 'shaggy', 'bun'];

var _avId = 0;
/* zoom: 'rosto' ou 'cabeca' aproxima a imagem (miniaturas do montador) */
function desenharAvatar(codigo, tam, zoom) {
  var o = avLer(codigo);
  var cabelo = avParte('h').ids[o.h];
  var oculos = avParte('g').ids[o.g];
  var barba = avParte('x').ids[o.x];
  var opc = {
    seed: 'lagoinha', randomizeIds: true,
    skinColor: [avSemCerquilha(AV_PELE[o.p])],
    top: cabelo ? [cabelo] : ['shortFlat'], topProbability: cabelo ? 100 : 0,
    hairColor: [avSemCerquilha(AV_CABELO_COR[o.c])],
    hatColor: [avSemCerquilha(AV_VEU_COR[o.t])],
    eyes: [avParte('o').ids[o.o]],
    eyebrows: [avParte('s').ids[o.s]],
    mouth: [avParte('b').ids[o.b]],
    facialHair: barba ? [barba] : ['beardLight'], facialHairProbability: barba ? 100 : 0,
    facialHairColor: [avSemCerquilha(AV_CABELO_COR[o.c])],
    accessories: (oculos && oculos[0] !== '#') ? [oculos] : ['round'],
    accessoriesProbability: (oculos && oculos[0] !== '#') ? 100 : 0,
    accessoriesColor: [avSemCerquilha(AV_ARMACAO[o.u])],
    clothing: [avParte('r').ids[o.r]],
    clothesColor: [avSemCerquilha(AV_ROUPA[o.k])],
    clothingGraphic: [avParte('w').ids[o.w]]
  };
  var rosto = window.DBAvatar(opc).replace(/<metadata[\s\S]*?<\/metadata>/, '')
                .replace('<svg ', '<svg x="0" y="0" width="280" height="280" ');

  var id = 'avc' + (++_avId);
  var caixa = zoom === 'rosto' ? '62 50 158 158' : zoom === 'cabeca' ? '30 0 222 222' : '0 0 280 280';
  var s = '<svg class="avatar" viewBox="' + caixa + '" width="' + tam + '" height="' + tam + '" aria-hidden="true">';
  if (!zoom) s += '<defs><clipPath id="' + id + '"><circle cx="140" cy="140" r="140"/></clipPath></defs><g clip-path="url(#' + id + ')">';
  else s += '<g>';
  s += '<rect x="-20" y="-20" width="320" height="320" fill="' + AV_FUNDO[o.f] + '"/>';
  s += rosto;

  var enfeites = '';
  enfeites += avBrinco(o.j);
  enfeites += avDetalhe(o.e, AV_PELE[o.p]);
  if (oculos && oculos[0] === '#') enfeites += avOculos(parseInt(oculos.slice(1), 10));
  s += '<g transform="' + AV_ENCAIXE + '">' + enfeites + '</g>';
  // colar: um pouco mais para baixo (o pescoço do Avataaars é mais comprido)
  s += '<g transform="translate(0 22) ' + AV_ENCAIXE + '">' + avColar(o.n, AV_ROUPA[o.k]) + '</g>';
  // na cabeça: sobe um pouco mais quando o cabelo é volumoso
  var subir = AV_CABELO_ALTO.indexOf(cabelo) >= 0 ? -28 : avTemChapeu(o) ? -22 : -14;
  s += '<g transform="translate(0 ' + subir + ') ' + AV_ENCAIXE + '">' + avChapeu(avParte('a').velho[o.a], id) + '</g>';

  s += '</g></svg>';
  return s;
}

function avEscurecer(hex, f) {
  var h = String(hex || '').replace('#', '');
  if (h.length !== 6) return hex;
  return '#' + [0, 2, 4].map(function (i) {
    return ('0' + Math.round(parseInt(h.slice(i, i + 2), 16) * f).toString(16)).slice(-2);
  }).join('');
}

function avBrinco(j) {
  function dois(f) { return f(26.5, 62) + f(73.5, 62); }
  switch (j) {
    case 1: return dois(function (x, y) { return '<circle cx="' + x + '" cy="' + (y + 4) + '" r="5.2" fill="none" stroke="#E0A800" stroke-width="2.2"/>'; });
    case 2: return dois(function (x, y) { return '<circle cx="' + x + '" cy="' + (y + 1) + '" r="3.3" fill="#FFFDF5" stroke="#C9C0AA" stroke-width="1"/>'; });
    case 3: return dois(function (x, y) { return '<path transform="translate(' + x + ' ' + (y + 3) + ') scale(.42)" d="M0 -10 L2.9 -3.1 L10 -3.1 L4.3 1.4 L6.4 8.6 L0 4.2 L-6.4 8.6 L-4.3 1.4 L-10 -3.1 L-2.9 -3.1Z" fill="#F6C600" stroke="#B88E00" stroke-width="2"/>'; });
    case 4: return dois(function (x, y) { return '<path transform="translate(' + x + ' ' + (y + 4) + ') scale(.4)" d="M0 8 C-12 -2 -9 -12 -3 -11 C-1 -11 0 -9 0 -8 C0 -9 1 -11 3 -11 C9 -12 12 -2 0 8Z" fill="#F25940"/>'; });
    case 5: return dois(function (x, y) { return '<path d="M' + x + ' ' + y + ' L' + x + ' ' + (y + 2) + '" stroke="#C9A227" stroke-width="1"/><path d="M' + x + ' ' + (y + 2) + ' Q' + (x + 3.6) + ' ' + (y + 8) + ' ' + x + ' ' + (y + 10) + ' Q' + (x - 3.6) + ' ' + (y + 8) + ' ' + x + ' ' + (y + 2) + 'Z" fill="#7CC7F2" stroke="#3B8FC2" stroke-width=".8"/>'; });
    case 6: return dois(function (x, y) {
      return '<g transform="translate(' + x + ' ' + (y + 2) + ')">' + [0, 72, 144, 216, 288].map(function (a) {
        return '<circle cx="0" cy="-2.8" r="2.1" fill="#FF8FB1" transform="rotate(' + a + ')"/>';
      }).join('') + '<circle r="1.5" fill="#F6C600"/></g>';
    });
  }
  return '';
}

function avColar(n, camisa) {
  switch (n) {
    case 1: return '<g fill="#FFFDF5" stroke="#D9D2C0" stroke-width=".6">' + [[40, 82], [43.5, 85], [47, 86.6], [50, 87], [53, 86.6], [56.5, 85], [60, 82]].map(function (p) {
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.9"/>';
    }).join('') + '</g>';
    case 2: return '<path d="M40 81 Q50 90 60 81" fill="none" stroke="#E0A800" stroke-width="1"/><path transform="translate(50 90) scale(.3)" d="M0 8 C-12 -2 -9 -12 -3 -11 C-1 -11 0 -9 0 -8 C0 -9 1 -11 3 -11 C9 -12 12 -2 0 8Z" fill="#F25940"/>';
    case 3: return '<path d="M40 81 Q50 90 60 81" fill="none" stroke="#E0A800" stroke-width="1"/><path d="M50 88 L50 96 M47 90.5 L53 90.5" stroke="#E0A800" stroke-width="2" stroke-linecap="round"/>';
    case 4: return '<path d="M38 81 Q41 86 44 81 Q47 86 50 81.5 Q53 86 56 81 Q59 86 62 81 L60 80 Q50 85 40 80Z" fill="#fff" stroke="#E5E3DF" stroke-width=".8"/>';
    case 5: return '<path d="M30 82 Q50 92 70 82 L72 88 Q50 98 28 88Z" fill="#F25940"/><path d="M58 88 L62 102 L68 100 L64 86Z" fill="#E04A35"/><path d="M34 84 L36 89 M42 86 L43 92 M52 87 L52 93 M62 85 L61 91" stroke="#F6C600" stroke-width="1.4"/>';
    case 6: return '<path d="M50 84 L42 80 L42 88Z M50 84 L58 80 L58 88Z" fill="#F25940"/><circle cx="50" cy="84" r="2.2" fill="#C43C26"/>';
  }
  return '';
}

function avDetalhe(e, pele) {
  switch (e) {
    case 1: return '<circle cx="35" cy="62" r="5" fill="#FF7F8F" opacity=".45"/><circle cx="65" cy="62" r="5" fill="#FF7F8F" opacity=".45"/>';
    case 2: return '<g fill="' + avEscurecer(pele, 0.68) + '">' + [[34, 59], [37, 62], [39, 58], [66, 59], [63, 62], [61, 58]].map(function (p) {
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1"/>';
    }).join('') + '</g>';
    case 3: return '<circle cx="60" cy="66" r="1.2" fill="#3B2416"/>';
    case 4: return '<g fill="#fff">' + [[33, 47, 1.6], [69, 60, 1.3], [66, 44, 1]].map(function (p) {
      return '<path transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')" d="M0 -3 L.8 -.8 L3 0 L.8 .8 L0 3 L-.8 .8 L-3 0 L-.8 -.8Z"/>';
    }).join('') + '</g>';
    case 5: return '<circle cx="50" cy="60" r="4.6" fill="#F25940"/><circle cx="48.6" cy="58.6" r="1.3" fill="#fff" opacity=".7"/>';
    case 6: return '<g transform="rotate(-25 64 44)"><rect x="57" y="41.5" width="14" height="5" rx="2" fill="#F2C79A" stroke="#D9A574" stroke-width=".8"/>' +
                   '<rect x="62" y="41.5" width="4" height="5" fill="#E3B183"/></g>';
    case 7: return '<path d="M31 60 L40 61 M31 64 L40 63 M69 60 L60 61 M69 64 L60 63" stroke="#2B2B2B" stroke-width="1" stroke-linecap="round"/>';
  }
  return '';
}

function avOculos(g) {
  var a = '#1D1D1B';
  switch (g) {
    case 1: return '<circle cx="41" cy="52" r="7" fill="#fff" fill-opacity=".15" stroke="' + a + '" stroke-width="2"/><circle cx="59" cy="52" r="7" fill="#fff" fill-opacity=".15" stroke="' + a + '" stroke-width="2"/><path d="M48 52 Q50 50 52 52 M34 51 L27 49 M66 51 L73 49" stroke="' + a + '" stroke-width="1.8" fill="none"/>';
    case 2: return '<rect x="33" y="46" width="15" height="11" rx="2" fill="#fff" fill-opacity=".15" stroke="' + a + '" stroke-width="2"/><rect x="52" y="46" width="15" height="11" rx="2" fill="#fff" fill-opacity=".15" stroke="' + a + '" stroke-width="2"/><path d="M48 50 L52 50 M33 50 L27 49 M67 50 L73 49" stroke="' + a + '" stroke-width="1.8"/>';
    case 3: return '<path d="M32 47 H48 V52 Q48 59 40 59 Q32 59 32 52Z M52 47 H68 V52 Q68 59 60 59 Q52 59 52 52Z" fill="#1D1D1B"/><path d="M48 49 L52 49 M32 49 L27 48 M68 49 L73 48" stroke="#1D1D1B" stroke-width="1.8"/><path d="M35 50 L39 50" stroke="#fff" stroke-width="1.4" opacity=".6"/>';
    case 4: return '<path transform="translate(40.5 53) scale(.72)" d="M0 8 C-12 -2 -9 -12 -3 -11 C-1 -11 0 -9 0 -8 C0 -9 1 -11 3 -11 C9 -12 12 -2 0 8Z" fill="#FF6FA8" fill-opacity=".55" stroke="#E2357B" stroke-width="2.4"/>' +
                   '<path transform="translate(59.5 53) scale(.72)" d="M0 8 C-12 -2 -9 -12 -3 -11 C-1 -11 0 -9 0 -8 C0 -9 1 -11 3 -11 C9 -12 12 -2 0 8Z" fill="#FF6FA8" fill-opacity=".55" stroke="#E2357B" stroke-width="2.4"/>' +
                   '<path d="M47 50 L53 50" stroke="#E2357B" stroke-width="1.8"/>';
    case 5: return '<path transform="translate(40.5 52) scale(.8)" d="M0 -10 L2.9 -3.1 L10 -3.1 L4.3 1.4 L6.4 8.6 L0 4.2 L-6.4 8.6 L-4.3 1.4 L-10 -3.1 L-2.9 -3.1Z" fill="#F6C600" fill-opacity=".35" stroke="#E0A800" stroke-width="2.2"/>' +
                   '<path transform="translate(59.5 52) scale(.8)" d="M0 -10 L2.9 -3.1 L10 -3.1 L4.3 1.4 L6.4 8.6 L0 4.2 L-6.4 8.6 L-4.3 1.4 L-10 -3.1 L-2.9 -3.1Z" fill="#F6C600" fill-opacity=".35" stroke="#E0A800" stroke-width="2.2"/>' +
                   '<path d="M47 51 L53 51" stroke="#E0A800" stroke-width="1.8"/>';
    case 6: return '<rect x="32" y="45.5" width="16" height="12" rx="3" fill="#fff" fill-opacity=".2" stroke="#1D1D1B" stroke-width="3.4"/><rect x="52" y="45.5" width="16" height="12" rx="3" fill="#fff" fill-opacity=".2" stroke="#1D1D1B" stroke-width="3.4"/><rect x="47" y="48" width="6" height="4" fill="#fff" stroke="#BDBDBD" stroke-width=".6"/>';
    case 7: return '<path d="M24 50 L76 50" stroke="#F25940" stroke-width="4"/><rect x="31" y="44" width="38" height="15" rx="7" fill="#7CC7F2" fill-opacity=".75" stroke="#1D1D1B" stroke-width="2.2"/><path d="M50 44 L50 59" stroke="#1D1D1B" stroke-width="1.6"/><path d="M35 48 L40 48" stroke="#fff" stroke-width="1.6"/>';
    case 8: return '<circle cx="59" cy="52" r="7.2" fill="#fff" fill-opacity=".2" stroke="#C9A227" stroke-width="2.2"/><path d="M66 55 Q70 66 64 78" fill="none" stroke="#C9A227" stroke-width="1.2"/>';
  }
  return '';
}

function avFlor(x, y, cor, r) {
  r = r || 3;
  return '<g transform="translate(' + x + ' ' + y + ')">' + [0, 72, 144, 216, 288].map(function (a) {
    return '<circle cx="0" cy="' + (-r) + '" r="' + r + '" fill="' + cor + '" transform="rotate(' + a + ')"/>';
  }).join('') + '<circle r="' + (r * 0.8) + '" fill="#F6C600"/></g>';
}

function avChapeu(a, id) {
  switch (a) {
    case 1: return '<path d="M27 38 Q50 26 73 38" fill="none" stroke="#1FA971" stroke-width="2.5"/>' +
                   avFlor(30, 36, '#FF8FB1') + avFlor(40, 30.5, '#fff') + avFlor(50, 28.5, '#FF6FA8') + avFlor(60, 30.5, '#9B7BEA') + avFlor(70, 36, '#FF8FB1');
    case 2: return '<path d="M36 30 L38 20 L44 26 L50 16 L56 26 L62 20 L64 30Z" fill="#F6C600" stroke="#C99700" stroke-width="1.2"/><circle cx="50" cy="24" r="2" fill="#FF6FA8"/><circle cx="41" cy="27" r="1.4" fill="#7CC7F2"/><circle cx="59" cy="27" r="1.4" fill="#7CC7F2"/>';
    case 3: return '<path d="M50 30 L36 21 Q32 30 36 39Z M50 30 L64 21 Q68 30 64 39Z" fill="#FF6FA8" stroke="#E2357B" stroke-width="1.2"/><circle cx="50" cy="30" r="4" fill="#E2357B"/>';
    case 4: return avFlor(68, 36, '#FF6FA8', 4) + '<path d="M60 40 L66 41" stroke="#1FA971" stroke-width="2"/>';
    case 5: return '<path d="M25 44 C25 22 75 22 75 44" fill="none" stroke="#9B7BEA" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="34" r="2" fill="#fff" opacity=".7"/>';
    case 6: return '<path d="M24 44 C22 18 40 12 50 12 C60 12 78 18 76 44 C68 34 58 31 50 31 C42 31 32 34 24 44Z" fill="#F25940"/><path d="M30 34 C40 22 58 20 70 32" fill="none" stroke="#F6C600" stroke-width="3"/><path d="M40 24 C46 30 54 30 60 24" fill="none" stroke="#3753D2" stroke-width="3"/><circle cx="50" cy="16" r="5" fill="#F25940" stroke="#C43C26" stroke-width="1"/>';
    case 7: return '<path d="M24 46 C24 22 38 16 50 16 C62 16 76 22 76 46 C68 38 60 35 50 35 C40 35 32 38 24 46Z" fill="#9B7BEA"/>' +
                   [[34, 30], [46, 24], [58, 26], [68, 34], [40, 38]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2" fill="#fff" opacity=".8"/>'; }).join('') +
                   '<path d="M72 40 Q82 44 80 54 Q76 46 70 46Z" fill="#9B7BEA"/>';
    case 8: return '<ellipse cx="40" cy="14" rx="5" ry="16" fill="#fff" stroke="#E5E3DF" stroke-width="1.2" transform="rotate(-12 40 14)"/><ellipse cx="40" cy="15" rx="2.4" ry="11" fill="#FF8FB1" transform="rotate(-12 40 15)"/>' +
                   '<ellipse cx="60" cy="14" rx="5" ry="16" fill="#fff" stroke="#E5E3DF" stroke-width="1.2" transform="rotate(12 60 14)"/><ellipse cx="60" cy="15" rx="2.4" ry="11" fill="#FF8FB1" transform="rotate(12 60 15)"/>';
    case 9: return '<ellipse cx="50" cy="34" rx="36" ry="7" fill="#F4D58D"/><path d="M32 34 C32 16 68 16 68 34Z" fill="#F4D58D"/><path d="M32 31 Q50 27 68 31 L68 34 Q50 30 32 34Z" fill="#FF6FA8"/>' + avFlor(64, 29, '#fff', 2.6);
    case 10: return '<path d="M27 36 L29 14 L43 28Z" fill="#1D1D1B"/><path d="M73 36 L71 14 L57 28Z" fill="#1D1D1B"/><path d="M30.5 30 L31.5 20 L38 27Z M69.5 30 L68.5 20 L62 27Z" fill="#FF8FB1"/>';
    case 11: return '<path d="M44 30 L50 3 L56 30Z" fill="#FFD84D" stroke="#E0A800" stroke-width="1.2"/><path d="M45.5 24 L54.5 21 M47 16 L53.5 13.5" stroke="#E0A800" stroke-width="1.4"/><path d="M30 34 Q50 26 70 34" fill="none" stroke="#FF8FB1" stroke-width="4"/><circle cx="34" cy="31" r="3.5" fill="#9B7BEA"/><circle cx="66" cy="31" r="3.5" fill="#7CC7F2"/>';
    case 12: return '<ellipse cx="50" cy="12" rx="17" ry="5" fill="none" stroke="#F6C600" stroke-width="3.5"/><ellipse cx="50" cy="12" rx="17" ry="5" fill="none" stroke="#FFF4B0" stroke-width="1.2"/>';
    case 13: return '<path d="M30 32 L32 14 L41 23 L50 10 L59 23 L68 14 L70 32Z" fill="#F6C600" stroke="#C99700" stroke-width="1.5"/><circle cx="50" cy="26" r="2.6" fill="#F25940"/><circle cx="38" cy="27" r="2" fill="#3753D2"/><circle cx="62" cy="27" r="2" fill="#1FA971"/>';
    case 14: return '<path d="M38 30 L52 -2 L64 30Z" fill="#9B7BEA"/><path d="M41 23 L61 23 M44.5 15 L58 15 M48 7 L55 7" stroke="#F6C600" stroke-width="3"/><circle cx="52" cy="-1" r="4" fill="#F25940"/>';
    case 15: return '<path d="M26 36 C28 16 48 8 66 14 C74 17 80 24 82 34 L74 30 C70 22 64 20 60 22 Q72 26 74 36Z" fill="#E8322E"/><path d="M24 34 Q50 26 76 34 L76 40 Q50 32 24 40Z" fill="#fff"/><circle cx="80" cy="36" r="5" fill="#fff"/>';
    case 16: return '<path d="M42 28 Q38 16 32 10 M58 28 Q62 16 68 10" fill="none" stroke="#1D1D1B" stroke-width="2"/><circle cx="32" cy="10" r="4" fill="#F6C600" stroke="#1D1D1B" stroke-width="1.5"/><circle cx="68" cy="10" r="4" fill="#F6C600" stroke="#1D1D1B" stroke-width="1.5"/>';
    case 17: return '<path d="M24 54 C22 24 78 24 76 54" fill="none" stroke="#1D1D1B" stroke-width="4"/><rect x="18" y="48" width="10" height="16" rx="5" fill="#FF6FA8" stroke="#1D1D1B" stroke-width="2"/><rect x="72" y="48" width="10" height="16" rx="5" fill="#FF6FA8" stroke="#1D1D1B" stroke-width="2"/>';
    case 18: return '<path d="M25 38 C25 22 37 17 50 17 C63 17 75 22 75 38Z" fill="#3753D2"/><path d="M50 38 L88 38 Q86 44 76 43 L50 42Z" fill="#2A41A8"/><circle cx="50" cy="18" r="2.5" fill="#2A41A8"/><text x="50" y="33" text-anchor="middle" font-family="system-ui" font-size="10" font-weight="900" fill="#F6C600">K</text>';
    case 19: return '<path d="M25 38 C25 22 37 17 50 17 C63 17 75 22 75 38Z" fill="#F25940"/><path d="M25 38 C25 22 37 17 50 17 L50 38Z" fill="#F6C600"/><path d="M50 17 L50 38" stroke="#3753D2" stroke-width="2"/>' +
                    '<path d="M50 17 L50 9" stroke="#1D1D1B" stroke-width="2"/><ellipse cx="42" cy="8" rx="9" ry="3" fill="#3753D2"/><ellipse cx="58" cy="8" rx="9" ry="3" fill="#1FA971"/><circle cx="50" cy="8" r="2" fill="#1D1D1B"/>';
    case 20: return '<path d="M32 34 L32 22 C24 22 22 10 32 9 C34 1 46 0 50 6 C54 0 66 1 68 9 C78 10 76 22 68 22 L68 34Z" fill="#fff" stroke="#D8D6D2" stroke-width="1.5"/><path d="M32 30 L68 30" stroke="#D8D6D2" stroke-width="1.2"/>';
    case 21: return '<path d="M25 40 C25 22 37 16 50 16 C63 16 75 22 75 40Z" fill="#9AA3AD"/><path d="M25 40 L75 40 L75 36 L25 36Z" fill="#7A838C"/><circle cx="50" cy="26" r="2" fill="#7A838C"/>' +
                    '<path d="M27 32 C16 30 10 20 12 8 C16 18 22 22 29 24Z" fill="#FFF4D6" stroke="#D9C79A" stroke-width="1.2"/><path d="M73 32 C84 30 90 20 88 8 C84 18 78 22 71 24Z" fill="#FFF4D6" stroke="#D9C79A" stroke-width="1.2"/>';
    case 22: return '<path d="M20 36 Q22 14 50 12 Q78 14 80 36 Q50 28 20 36Z" fill="#1D1D1B"/><path d="M44 22 L56 30 M56 22 L44 30" stroke="#fff" stroke-width="2"/><circle cx="50" cy="24" r="3.4" fill="#fff"/>' +
                    '<path d="M34 46 L48 46 L46 56 Q40 59 35 55Z" fill="#1D1D1B"/><path d="M27 40 L73 52" stroke="#1D1D1B" stroke-width="1.6"/>';
    case 23: return '<rect x="34" y="4" width="32" height="28" rx="2" fill="#1D1D1B"/><rect x="34" y="22" width="32" height="6" fill="#F25940"/><path d="M24 33 Q50 28 76 33 L76 36 Q50 31 24 36Z" fill="#1D1D1B"/>' +
                    '<path transform="translate(70 12) scale(.32)" d="M0 -10 L2.9 -3.1 L10 -3.1 L4.3 1.4 L6.4 8.6 L0 4.2 L-6.4 8.6 L-4.3 1.4 L-10 -3.1 L-2.9 -3.1Z" fill="#F6C600"/>';
  }
  return '';
}
