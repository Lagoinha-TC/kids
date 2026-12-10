/* ==========================================================
   CÂMERA DENTRO DA PÁGINA
   Abre a autorização da câmera, mostra o que está sendo
   enquadrado e devolve a foto JÁ COMPRIMIDA — o pai não
   precisa mexer em nada.
   Se o navegador não deixar usar a câmera, cai no seletor
   de arquivo do celular (que também abre a câmera).
   ========================================================== */
(function () {
  'use strict';

  var LADO = 360;      // a foto sai quadrada, 360x360
  var QUALIDADE = 0.62; // ~10 KB em base64

  function podeUsarCamera() {
    return !!(navigator.mediaDevices &&
              navigator.mediaDevices.getUserMedia &&
              (location.protocol === 'https:' ||
               location.hostname === 'localhost' ||
               location.hostname === '127.0.0.1'));
  }

  /* Enquadra no centro em formato quadrado, que é como o rosto aparece
     no cartão — nada de foto esticada. */
  /* Limite do motor: 45.000 caracteres de base64. A foto sai com folga,
     mas se o enquadramento for muito detalhado ela cresce — então
     reduzimos o lado e a qualidade até caber. Nunca sobe grande demais. */
  var LIMITE = 42000;

  function desenhar(fonte, larguraFonte, alturaFonte, lado, qualidade) {
    var corte = Math.min(larguraFonte, alturaFonte);
    var sx = (larguraFonte - corte) / 2;
    var sy = (alturaFonte - corte) / 2;

    var tela = document.createElement('canvas');
    tela.width = lado;
    tela.height = lado;
    var ctx = tela.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, lado, lado);
    ctx.drawImage(fonte, sx, sy, corte, corte, 0, 0, lado, lado);
    return tela.toDataURL('image/jpeg', qualidade);
  }

  function recortar(fonte, larguraFonte, alturaFonte) {
    var lado = LADO, q = QUALIDADE, dados = '';
    for (var i = 0; i < 6; i++) {
      dados = desenhar(fonte, larguraFonte, alturaFonte, lado, q);
      if (dados.length <= LIMITE) return dados;
      lado = Math.max(140, Math.round(lado * 0.82));
      q = Math.max(0.32, q - 0.07);
    }
    return dados;
  }

  function comprimirArquivo(arquivo) {
    return new Promise(function (resolve, reject) {
      var leitor = new FileReader();
      leitor.onload = function () {
        var img = new Image();
        img.onload = function () {
          try { resolve(recortar(img, img.width, img.height)); }
          catch (e) { reject(new Error('Não consegui preparar a foto.')); }
        };
        img.onerror = function () { reject(new Error('Não consegui abrir a foto.')); };
        img.src = leitor.result;
      };
      leitor.onerror = function () { reject(new Error('Não consegui ler o arquivo.')); };
      leitor.readAsDataURL(arquivo);
    });
  }

  function abrirSeletor() {
    return new Promise(function (resolve, reject) {
      var inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'image/*';
      inp.setAttribute('capture', 'user');
      inp.onchange = function () {
        var f = inp.files && inp.files[0];
        if (!f) { reject(new Error('Nenhuma foto escolhida.')); return; }
        comprimirArquivo(f).then(resolve).catch(reject);
      };
      inp.click();
    });
  }

  /* A tela da câmera: vídeo ao vivo dentro de uma moldura redonda. */
  function telaCamera(rotulo) {
    return new Promise(function (resolve, reject) {
      var fluxo = null;
      var foto = null;

      var caixa = document.createElement('div');
      caixa.className = 'cam-fundo';
      caixa.innerHTML =
        '<div class="cam-caixa">' +
          '<div class="cam-titulo">' + (rotulo || 'Foto do rosto') + '</div>' +
          '<div class="cam-moldura">' +
            '<video class="cam-video" playsinline autoplay muted></video>' +
            '<div class="cam-mascara"></div>' +
            '<img class="cam-preview" alt="">' +
          '</div>' +
          '<div class="cam-dica">Enquadre o rosto dentro do círculo. A foto é' +
            ' ajustada e comprimida sozinha.</div>' +
          '<div class="cam-botoes">' +
            '<button class="cam-btn cam-cancelar" type="button">Cancelar</button>' +
            '<button class="cam-btn cam-tirar" type="button">Tirar foto</button>' +
          '</div>' +
          '<div class="cam-botoes cam-botoes-ok" style="display:none">' +
            '<button class="cam-btn cam-repetir" type="button">Tirar outra</button>' +
            '<button class="cam-btn cam-usar" type="button">Usar esta foto</button>' +
          '</div>' +
        '</div>';

      document.body.appendChild(caixa);
      document.body.style.overflow = 'hidden';

      var video = caixa.querySelector('.cam-video');
      var preview = caixa.querySelector('.cam-preview');
      var btnTirar = caixa.querySelector('.cam-tirar');
      var btnCancelar = caixa.querySelector('.cam-cancelar');
      var btnRepetir = caixa.querySelector('.cam-repetir');
      var btnUsar = caixa.querySelector('.cam-usar');
      var botoes1 = caixa.querySelector('.cam-botoes');
      var botoes2 = caixa.querySelector('.cam-botoes-ok');
      var dica = caixa.querySelector('.cam-dica');

      function limpar() {
        if (fluxo) {
          fluxo.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
          fluxo = null;
        }
        try { caixa.remove(); } catch (e) {}
        document.body.style.overflow = '';
      }

      function fecharErro(msg) {
        limpar();
        reject(new Error(msg || 'Não consegui usar a câmera.'));
      }

      btnCancelar.onclick = function () { limpar(); reject(new Error('Cancelado.')); };

      btnTirar.onclick = function () {
        if (!video.videoWidth) { fecharErro('A câmera ainda não carregou.'); return; }
        try {
          foto = recortar(video, video.videoWidth, video.videoHeight);
        } catch (e) {
          fecharErro('Não consegui capturar a foto.'); return;
        }
        preview.src = foto;
        caixa.querySelector('.cam-moldura').classList.add('com-foto');
        botoes1.style.display = 'none';
        botoes2.style.display = 'flex';
        dica.textContent = 'Ficou boa? Toque em "Usar esta foto".';
      };

      btnRepetir.onclick = function () {
        foto = null;
        preview.removeAttribute('src');
        caixa.querySelector('.cam-moldura').classList.remove('com-foto');
        botoes1.style.display = 'flex';
        botoes2.style.display = 'none';
        dica.textContent = 'Enquadre o rosto dentro do círculo. A foto é' +
          ' ajustada e comprimida sozinha.';
      };

      btnUsar.onclick = function () {
        if (!foto) return;
        var f = foto;
        limpar();
        resolve(f);
      };

      // Câmera TRASEIRA: quem fotografa é o adulto, apontando para a criança.
      // 'exact' força a traseira; se o aparelho não tiver, cai para 'ideal'
      // e depois para qualquer câmera disponível.
      var pedido = {
        video: { facingMode: { exact: 'environment' },
                 width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false
      };
      navigator.mediaDevices.getUserMedia(pedido)
        .catch(function () {
          return navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' },
                     width: { ideal: 1280 }, height: { ideal: 1280 } },
            audio: false
          });
        })
        .catch(function () {
          return navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        })
        .then(function (s) {
          fluxo = s;
          video.srcObject = s;
          var p = video.play();
          if (p && p.catch) p.catch(function () {});
        })
        .catch(function (e) {
          var motivo = (e && e.name) || '';
          if (motivo === 'NotAllowedError' || motivo === 'SecurityError') {
            fecharErro('A câmera não foi liberada. Toque em "Permitir" quando o' +
              ' celular perguntar, ou use a galeria.');
          } else if (motivo === 'NotFoundError' || motivo === 'OverconstrainedError') {
            fecharErro('Não encontrei câmera neste aparelho.');
          } else {
            fecharErro('Não consegui abrir a câmera.');
          }
        });
    });
  }

  /* Função principal: tira a foto (ou pega da galeria) e entrega comprimida. */
  window.tirarFoto = function (opcoes) {
    opcoes = opcoes || {};
    if (!podeUsarCamera()) return abrirSeletor();
    return telaCamera(opcoes.rotulo).catch(function (e) {
      // se desistiu, respeita; se a câmera falhou, oferece a galeria
      if (/Cancelado/.test(e.message)) throw e;
      return abrirSeletor();
    });
  };

  window.tirarFotoComprimida = function (arquivo) { return comprimirArquivo(arquivo); };
})();
