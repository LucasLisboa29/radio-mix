import { useEffect, useState } from 'react'
import './App.css'
import Disco from './Disco'
import Vitrola from './Vitrola'
import GavetaDiscos from './GavetaDiscos'
import { login, pegarToken, pegarPerfil, pegarPlaylists, pegarAlbuns, pegarArtistas, pegarFaixasDaFonte, obterPlaylistRadio, adicionarFaixas, esvaziarPlaylist } from './spotify'

const MOODS = ['Todos', 'Festa', 'Calmo', 'Relax']
const CHAVE_CAIXA = 'radio_mix_caixa'

// Tons vintage pra tingir o disco da vitrola. Cada fonte ganha um par
// { vinil (cor do disco), selo (tom mais escuro do miolo) }.
const PALETA_VITROLA = [
  { vinil: '#b89dd4', selo: '#6e5c86' }, // roxo
  { vinil: '#e0b35a', selo: '#8a6a2f' }, // amarelo
  { vinil: '#8fae7d', selo: '#556a49' }, // verde
  { vinil: '#7fa8c9', selo: '#4c6678' }, // azul
  { vinil: '#d98f7d', selo: '#82564b' }, // coral
  { vinil: '#cd9bb0', selo: '#7b5d6a' }, // rosa
]

// Sorteia uma cor da paleta evitando repetir a cor que já está na vitrola.
function escolherCorVitrola(corAtual) {
  const opcoes = PALETA_VITROLA.filter((cor) => cor.vinil !== corAtual?.vinil)
  return opcoes[Math.floor(Math.random() * opcoes.length)]
}

function lerCaixaSalva() {
  try {
    const texto = localStorage.getItem(CHAVE_CAIXA)
    return texto ? JSON.parse(texto) : []
  } catch {
    return []
  }
}

// URIs válidas das faixas de uma fonte (ignora itens sem uri, ex.: faixas locais).
async function urisDaFonte(item) {
  const faixas = await pegarFaixasDaFonte(item)
  return faixas.filter((faixa) => faixa && faixa.uri).map((faixa) => faixa.uri)
}

// Envia as URIs em lotes de 100 (limite da API). Retorna false se algum lote falhar.
async function enviarEmLotes(playlistId, uris) {
  for (let i = 0; i < uris.length; i += 100) {
    const lote = uris.slice(i, i + 100)
    const resultado = await adicionarFaixas(playlistId, lote)
    if (!resultado || resultado.error) return false
  }
  return true
}

function App() {

  const [perfil, setPerfil] = useState(null)
  const [playlists, setPlaylists] = useState([])
  const [albuns, setAlbuns] = useState([])
  const [artistas, setArtistas] = useState([])
  const [caixa, setCaixa] = useState(lerCaixaSalva)
  const [painelAberto, setPainelAberto] = useState(false)
  const [moodSelecionado, setMoodSelecionado] = useState('Todos')
  const [discoAbertoId, setDiscoAbertoId] = useState(null)
  const [sincronizando, setSincronizando] = useState(false)
  const [pulso, setPulso] = useState(false)

  // A caixa é o espelho da playlist; guardamos no navegador pra lembrar entre sessões.
  useEffect(() => {
    localStorage.setItem(CHAVE_CAIXA, JSON.stringify(caixa))
  }, [caixa])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')

    if (code) {
      window.history.replaceState({}, '', '/')

      async function trocar() {
        const dados = await pegarToken(code)

        if (dados.access_token) {
          localStorage.setItem('access_token', dados.access_token)
          console.log('Login completo! Token guardado.')

          const perfilRecebido = await pegarPerfil()
          setPerfil(perfilRecebido)

          const listaPlaylists = await pegarPlaylists()
          setPlaylists(listaPlaylists)

          const listaAlbuns = await pegarAlbuns()
          setAlbuns(listaAlbuns)

          const listaArtistas = await pegarArtistas()
          setArtistas(listaArtistas)
        } else {
          console.log('Algo deu errado:', dados)
        }
      }
      trocar()
    } else {
      console.log('Visita normal, sem code na URL.')
    }
  }, [])

  // Adicionar um disco já manda as faixas dele pra playlist "Rádio Mix" (append).
  async function adicionarNaCaixa(item) {
    const jaExiste = caixa.some((itemDaCaixa) => itemDaCaixa.id === item.id)
    if (jaExiste) return

    // Cada disco entra com uma cor da paleta (a cor "ativa" da vitrola é a do último).
    const corAtual = caixa.length ? caixa[caixa.length - 1].corVitrola : null
    const itemColorido = { ...item, corVitrola: escolherCorVitrola(corAtual) }
    setCaixa((atual) => [...atual, itemColorido])
    setPulso(true)
    setSincronizando(true)

    try {
      const uris = await urisDaFonte(item)
      if (uris.length > 0) {
        const playlistId = await obterPlaylistRadio()
        const ok = await enviarEmLotes(playlistId, uris)
        if (!ok) throw new Error('falha ao adicionar faixas')
      }
    } catch (erro) {
      console.log('Erro ao sincronizar a rádio:', erro)
      setCaixa((atual) => atual.filter((itemDaCaixa) => itemDaCaixa.id !== item.id))
    } finally {
      setSincronizando(false)
    }
  }

  // Remover reconstrói a playlist com o que sobrou, mantendo o espelho.
  async function removerDaCaixa(id) {
    const novaCaixa = caixa.filter((item) => item.id !== id)
    setCaixa(novaCaixa)
    setSincronizando(true)

    try {
      const playlistId = await obterPlaylistRadio()
      await esvaziarPlaylist(playlistId)

      let todasUris = []
      for (const item of novaCaixa) {
        const uris = await urisDaFonte(item)
        todasUris = [...todasUris, ...uris]
      }

      if (todasUris.length > 0) {
        await enviarEmLotes(playlistId, todasUris)
      }
    } catch (erro) {
      console.log('Erro ao reconstruir a rádio:', erro)
    } finally {
      setSincronizando(false)
    }
  }

  if (!perfil) {
    return (
      <div className="app">
        <button className="botao-entrar" onClick={login}>Entrar com Spotify</button>
      </div>
    )
  }

  // A vitrola "toca" quando há fontes; a cor ativa é a do último disco adicionado.
  const tocando = caixa.length > 0
  const corVitrola = tocando ? caixa[caixa.length - 1].corVitrola : null

  return (
    <div className="app">
      <header className="cabecalho">
        <h1 className="logo">RÁDIO MIX</h1>
        <span className="saudacao">Olá, {perfil.display_name}</span>
      </header>

      <div className="filtros-mood">
        {MOODS.map((mood) => (
          <button
            key={mood}
            className={mood === moodSelecionado ? 'chip-mood ativo' : 'chip-mood'}
            onClick={() => setMoodSelecionado(mood)}
          >
            {mood}
          </button>
        ))}
      </div>

      <div className="vitrola">
        <Vitrola
          tocando={tocando}
          cor={corVitrola}
          pulso={pulso}
          aoClicar={() => setPainelAberto(!painelAberto)}
          aoFimDoPulso={() => setPulso(false)}
        />

        <p className="info-vitrola">
          {sincronizando ? (
            'salvando…'
          ) : (
            <>Mood: <b>{moodSelecionado}</b> · {caixa.length} {caixa.length === 1 ? 'disco' : 'discos'}</>
          )}
        </p>
      </div>

      {painelAberto && (
        <GavetaDiscos
          discos={caixa}
          aoRemover={removerDaCaixa}
          aoFechar={() => setPainelAberto(false)}
        />
      )}

      <div className="prateleira">
        <p className="titulo-prateleira">PLAYLISTS</p>
        {playlists.length === 0 ? (
          <p className="fileira-vazia">Nenhuma playlist.</p>
        ) : (
          <div className="fileira">
            {playlists.map((playlist) => (
              <Disco
                key={playlist.id}
                item={playlist}
                onAdicionar={adicionarNaCaixa}
                aberto={discoAbertoId === playlist.id}
                aoAbrir={() => setDiscoAbertoId(playlist.id)}
                aoFechar={() => setDiscoAbertoId(null)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="prateleira">
        <p className="titulo-prateleira">ÁLBUNS</p>
        {albuns.length === 0 ? (
          <p className="fileira-vazia">Nenhum álbum salvo.</p>
        ) : (
          <div className="fileira">
            {albuns.map((album) => (
              <Disco
                key={album.id}
                item={album}
                onAdicionar={adicionarNaCaixa}
                aberto={discoAbertoId === album.id}
                aoAbrir={() => setDiscoAbertoId(album.id)}
                aoFechar={() => setDiscoAbertoId(null)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="prateleira">
        <p className="titulo-prateleira">ARTISTAS</p>
        {artistas.length === 0 ? (
          <p className="fileira-vazia">Nenhum artista seguido.</p>
        ) : (
          <div className="fileira">
            {artistas.map((artista) => (
              <Disco
                key={artista.id}
                item={artista}
                onAdicionar={adicionarNaCaixa}
                aberto={discoAbertoId === artista.id}
                aoAbrir={() => setDiscoAbertoId(artista.id)}
                aoFechar={() => setDiscoAbertoId(null)}
                redondo
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
