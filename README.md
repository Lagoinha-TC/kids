# Lagoinha Kids — check-in

Sistema de check-in e check-out de crianças do Ministério Kids.

- **Responsável:** `https://consolidacaotc.github.io/kids/`
- **Voluntário:** `https://consolidacaotc.github.io/kids/sala.html`

## Como funciona

O pai digita o WhatsApp. Se já tem cadastro, aparecem os filhos dele com o
botão de check-in. Se é a primeira vez, cai no cadastro — nome completo, data de
nascimento, sexo, alergia/necessidade e quem mais pode buscar.

Ao fazer o check-in, o sistema gera um **código de 3 caracteres**, que aparece
grande na tela do pai e na lista do voluntário. A criança cai automaticamente na
sala pela data de nascimento:

| Sala | Idade |
|---|---|
| Berçário | 0 a 2 |
| Kids | 3 a 6 |
| Juniores | 7 a 9 |
| Link | 10 a 13 |

O voluntário escolhe a sala, vê quem fez check-in, escreve observação e pode
registrar a saída de quem não tem o celular na mão. O pai também faz o checkout
sozinho, no botão "Retirar agora".

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` · `app.js` | tela do responsável |
| `sala.html` · `sala.js` | tela do voluntário |
| `style.css` | estilo |
| `config.js` | endereço do motor — **é o único lugar a trocar** |
| `Codigo.gs` | motor (Apps Script), fora deste repositório |
| `INSTALAR.md` | passo a passo de instalação |
| `teste-motor.js` | roda o motor em Node, sem tocar no Google |

## Planilha

`1nHgivmkjZGlxKprHb6PTVrA988MG-HFZmJ8FlY6bsZE` — abas `Dashboard`, `Criancas`,
`Checkins`, `Equipe`.

A sala **nunca** é digitada: é calculada pela data de nascimento. Assim a criança
muda de sala sozinha no aniversário.

## Aviso

São dados de criança. Não deixar link público na planilha nem divulgar os
arquivos.
