# INSTALAR — Kids

Duas coisas de dez minutos. Depois funciona.

## 1. Ligar o motor (Apps Script)

1. Abra o Apps Script: <https://script.google.com> → **Novo projeto**
2. Apague o conteúdo e cole o arquivo `Codigo.gs` deste pacote
3. Salve (Ctrl+S) e renomeie o projeto para **Kids**
4. Rode uma vez a função `preparar` (menu de funções → `preparar` → Executar)
   — autorize o acesso à planilha
5. **Implantar → Nova implantação**
   - Tipo: **App da Web**
   - Executar como: **Eu**
   - Quem tem acesso: **Qualquer pessoa**
   - Implantar
6. Copie o endereço que aparece (termina em `/exec`)

## 2. Colar o endereço no site

Abra o arquivo `config.js` e troque:

```js
var KIDS_API = 'https://script.google.com/macros/s/COLE_AQUI/exec';
```

pelo endereço que você copiou. É o único lugar — vale para as duas telas.

## 3. Ligar o site (GitHub Pages)

No repositório `ConsolidacaoTC/kids`:

1. **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: **main** · Pasta: **/ (root)**
4. Save

Em ~1 minuto o site abre em:

- **Responsável:** `https://consolidacaotc.github.io/kids/`
- **Voluntário:** `https://consolidacaotc.github.io/kids/sala.html`

## Teste rápido

1. Abra a tela do responsável, digite seu WhatsApp
2. Se não achar, cai no cadastro — cadastre a Júlia
3. Volte e faça o check-in: aparece um código de 3 caracteres
4. Abra a tela do voluntário, escolha a sala — ela aparece na lista
5. Escreva uma observação e salve
6. Volte ao responsável e toque em **Retirar agora**

Se os cinco passos funcionaram, está tudo ligado.

## Como as salas são calculadas

Pela **data de nascimento**, nunca pela idade digitada:

| Sala | Idade |
|---|---|
| Berçário | 0 a 2 |
| Kids | 3 a 6 |
| Juniores | 7 a 9 |
| Link | 10 a 13 |

A criança muda de sala sozinha no aniversário. Por isso o cadastro pede a data,
não a idade.

## O que cada aba da planilha guarda

**Criancas** — o cadastro. Uma linha por criança, com o ID `K0001` em diante.
Traz também os dados que vieram do formulário antigo: mãe, pai, apelido, bairro
e quem mais está autorizado a buscar.

**Checkins** — uma linha por check-in do dia. Guarda o código de 3 caracteres,
a entrada, a saída e a observação do voluntário.

**Equipe** — os nomes dos voluntários, para a tela pedir "quem é você".
Ainda não é obrigatório; a tela do voluntário hoje só pergunta a sala.

**Dashboard** — os números do dia. Tudo por fórmula, atualiza sozinho.

## Se algo der errado

**"Ação desconhecida"** — o motor publicado é uma versão antiga. Publique uma
**Nova versão** da mesma implantação (nunca "Nova implantação", ou o endereço muda).

**A lista não atualiza** — o celular guardou o arquivo antigo. Suba a versão no
`index.html` (`app.js?v=1` → `v=2`) ou recarregue forçado.

**Criança na sala errada** — confira a coluna Nascimento em `Criancas`. Se a data
estiver como texto em vez de data, a conta não fecha.
