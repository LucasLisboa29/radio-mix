// O CLIENT_ID vem do .env (VITE_SPOTIFY_CLIENT_ID). Copie .env.example pra .env
// e coloque o ID do seu app no Spotify Developer Dashboard. No fluxo PKCE o
// client id NÃO é segredo (fica exposto no navegador), mas mora no .env por organização.
const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID
const REDIRECT_URI = 'http://127.0.0.1:5173/callback'

function gerarCodeVerifier() {
  const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let resultado = ''
  for (let i = 0; i < 64; i++) {
    const indice = Math.floor(Math.random() * caracteres.length)
    resultado += caracteres[indice]
  }
  return resultado
}

async function gerarCodeChallenge(verifier) {
  const dados = new TextEncoder().encode(verifier)
  const hash = await crypto.subtle.digest('SHA-256', dados)

  return btoa(String.fromCharCode(...new Uint8Array(hash)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

export async function login() {
  const verifier = gerarCodeVerifier()
  const challenge = await gerarCodeChallenge(verifier)

  localStorage.setItem('code_verifier', verifier)

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: 'playlist-read-private user-library-read user-follow-read playlist-modify-private',
    code_challenge_method: 'S256',
    code_challenge: challenge,
  })

  window.location.href = 'https://accounts.spotify.com/authorize?' + params.toString()
}

export async function pegarToken(code) {
  const verifier = localStorage.getItem('code_verifier')

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    grant_type: 'authorization_code',
    code: code,
    redirect_uri: REDIRECT_URI,
    code_verifier: verifier,
  })

  const resposta = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  })

  const dados = await resposta.json()
  return dados
}

export async function pegarPerfil() {
  const token = localStorage.getItem('access_token')

  const resposta = await fetch('https://api.spotify.com/v1/me', {
    headers: {
      Authorization: 'Bearer ' + token,
    },
  })

  const dados = await resposta.json()
  return dados
}

export async function pegarPlaylists() {
  const token = localStorage.getItem('access_token')

  const resposta = await fetch('https://api.spotify.com/v1/me/playlists', {
    headers: {
      Authorization: 'Bearer ' + token,
    },
  })

  const dados = await resposta.json()
  return dados.items
}

export async function pegarAlbuns() {
  const token = localStorage.getItem('access_token')

  const resposta = await fetch('https://api.spotify.com/v1/me/albums', {
    headers: {
      Authorization: 'Bearer ' + token,
    },
  })

  const dados = await resposta.json()
  return dados.items.map((item) => item.album)
}

export async function pegarArtistas() {
  const token = localStorage.getItem('access_token')

  const resposta = await fetch('https://api.spotify.com/v1/me/following?type=artist', {
    headers: {
      Authorization: 'Bearer ' + token,
    },
  })

  const dados = await resposta.json()
  return dados.artists.items
}

export async function pegarFaixasDaPlaylist(playlistId) {
  const token = localStorage.getItem('access_token')

  const resposta = await fetch('https://api.spotify.com/v1/playlists/' + playlistId + '/items', {
    headers: {
      Authorization: 'Bearer ' + token,
    },
  })

  const dados = await resposta.json()
  return dados.items.map((item) => item.item)
}

export async function pegarFaixasDoAlbum(albumId) {
  const token = localStorage.getItem('access_token')

  const resposta = await fetch('https://api.spotify.com/v1/albums/' + albumId + '/tracks', {
    headers: {
      Authorization: 'Bearer ' + token,
    },
  })

  const dados = await resposta.json()
  return dados.items
}

// Busca as faixas de uma fonte conforme o tipo. Artista ainda não tem lógica
// de faixas (pendência), então volta vazio por enquanto.
export async function pegarFaixasDaFonte(item) {
  if (item.type === 'playlist') {
    return pegarFaixasDaPlaylist(item.id)
  }
  if (item.type === 'album') {
    return pegarFaixasDoAlbum(item.id)
  }
  return []
}

export function embaralhar(faixas) {
  const origem = [...faixas]
  const resultado = []

  while (origem.length > 0) {
    const posicao = Math.floor(Math.random() * origem.length)
    const removida = origem.splice(posicao, 1)[0]
    resultado.push(removida)
  }

  return resultado
}

export async function criarPlaylist(nome) {
  const token = localStorage.getItem('access_token')

  const resposta = await fetch('https://api.spotify.com/v1/me/playlists', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: nome,
      description: 'Mistura criada pelo Radio Mix',
      public: false,
    }),
  })

  const dados = await resposta.json()
  return dados
}

export async function adicionarFaixas(playlistId, uris) {
  const token = localStorage.getItem('access_token')

  const resposta = await fetch('https://api.spotify.com/v1/playlists/' + playlistId + '/items', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      uris: uris,
    }),
  })

  const dados = await resposta.json()

  if (!resposta.ok) {
    console.log('Erro ao adicionar faixas:', dados)
  }

  return dados
}

export async function obterPlaylistRadio() {
  const minhasPlaylists = await pegarPlaylists()

  const existente = minhasPlaylists.find((playlist) => playlist.name === 'Rádio Mix')

  if (existente) {
    return existente.id
  }

  const novaPlaylist = await criarPlaylist('Rádio Mix')
  return novaPlaylist.id
}

export async function esvaziarPlaylist(playlistId) {
  const token = localStorage.getItem('access_token')

  const resposta = await fetch('https://api.spotify.com/v1/playlists/' + playlistId + '/items', {
    method: 'PUT',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      uris: [],
    }),
  })

  const dados = await resposta.json()

  if (!resposta.ok) {
    console.log('Erro ao esvaziar:', dados)
  }

  return dados
}