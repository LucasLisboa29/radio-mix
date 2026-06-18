# 🎶 Radio Mix

Um web app (PWA, em construção) que conecta na sua conta do **Spotify** e funciona como
uma **vitrola digital**: você toca nas capas das suas playlists, álbuns salvos e artistas
seguidos — representados como **discos de vinil** — pra mandá-los a uma vitrola central.

Cada disco adicionado escreve as faixas daquela fonte numa playlist única ("Rádio Mix")
na sua conta. A **vitrola e a playlist ficam espelhadas e sincronizadas automaticamente**:
adicionar ou remover um disco já reflete na playlist. Depois é só dar play no Spotify e
deixar embaralhar (inclusive offline / com o app fechado).

> Projeto pessoal de **aprendizado de React** — o código prioriza clareza e passos
> pequenos, e os nomes estão em português de propósito.

## 📸 Demo

<!-- Troque pelos seus prints/GIF: coloque os arquivos em docs/ e atualize os caminhos -->
<!-- ![Tela principal](docs/tela-principal.png) -->
<!-- ![Gaveta de discos](docs/gaveta.png) -->

_em breve_ — prints e GIF da vitrola.

## ✨ Funcionalidades

- Login com Spotify via **OAuth 2.0 (Authorization Code + PKCE)**.
- Prateleiras com suas **playlists, álbuns salvos e artistas seguidos** como discos.
- Interação de **dois toques**: o disco sai da capa e "voa" pra vitrola.
- **Vitrola animada em SVG**: o vinil gira, o braço pousa/levanta e assume a cor do
  último disco adicionado.
- **Gaveta visual** "Discos na rádio": grade de capas com remover (×).
- **Sincronização automática** com a playlist "Rádio Mix" (sem botões de gerar/limpar).

## 🛠️ Stack

- **React 19 + Vite 8** (JavaScript, sem TypeScript)
- **React puro** — sem bibliotecas de estado, roteamento ou UI
- **CSS puro** + **SVG inline** (sem Tailwind/styled-components)
- **Spotify Web API** (REST)

## 🚀 Rodando localmente

Pré-requisitos: Node.js 18+ e uma conta no
[Spotify Developer Dashboard](https://developer.spotify.com/dashboard).

1. **Crie um app** no Spotify Developer Dashboard e copie o **Client ID**.
2. Em _Redirect URIs_, adicione exatamente:
   ```
   http://127.0.0.1:5173/callback
   ```
   > ⚠️ Use `127.0.0.1`, **nunca** `localhost` — o Spotify só aceita `127.0.0.1`, e o
   > Vite está fixado nesse host (ver `vite.config.js`).
3. Em _User Management_, adicione o e-mail da sua conta Spotify (o app fica em
   **Development Mode**, então só usuários autorizados conseguem logar).
4. Clone o repositório e instale as dependências:
   ```bash
   npm install
   ```
5. Configure o ambiente:
   ```bash
   cp .env.example .env
   # edite .env e coloque o seu VITE_SPOTIFY_CLIENT_ID
   ```
6. Rode o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
7. Abra **http://127.0.0.1:5173** no navegador.

### Outros comandos

```bash
npm run build     # build de produção
npm run preview   # pré-visualiza o build
npm run lint      # ESLint
```

## 🗂️ Estrutura

```
src/
├── spotify.js         # comunicação com a Spotify API (auth PKCE + chamadas REST)
├── App.jsx            # interface e estado principal
├── Disco.jsx          # disco da prateleira (capa + cor média via canvas)
├── Vitrola.jsx        # vitrola central animada (SVG)
├── GavetaDiscos.jsx   # gaveta "Discos na rádio" (modal com grade de capas)
└── *.css              # estilos (CSS puro, tema vintage)
```

## ⚠️ Limitações conhecidas

- O app fica em **Development Mode** no Spotify: só contas adicionadas na lista
  conseguem logar.
- Endpoints de Recommendations, Related Artists, Audio Features e Top Tracks estão
  **indisponíveis para apps novos** (restrições do Spotify de 2024-2026).
- Artistas seguidos ainda **não geram faixas** (entram na lista, mas adicionam 0 — em
  desenvolvimento).

## 🧭 Próximos passos

- Componentizar as prateleiras (Playlists / Álbuns / Artistas) num componente reutilizável.
- **Motor de moods**: moods próprios (Festa/Calmo/Relax) pra filtrar fontes, aprendendo do
  uso — lógica própria, já que a API não oferece mais essa "inteligência".
- Gerar faixas a partir dos artistas seguidos.

## 📝 Sobre o desenvolvimento

Projeto construído como estudo de React (do zero), com a IA usada como **par de
programação e tutor** — para explicar conceitos, destravar e revisar — sempre entendendo
o porquê de cada decisão e escrevendo/ajustando o código manualmente.
