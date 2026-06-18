import { useEffect, useState } from 'react'
import './Disco.css'

// Tira a cor média de uma imagem desenhando-a pequena num canvas e somando os pixels.
// Pode falhar por CORS (canvas "sujo"); nesse caso retorna null.
function pegarCorMedia(url) {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'

    img.onload = () => {
      try {
        const tam = 16
        const canvas = document.createElement('canvas')
        canvas.width = tam
        canvas.height = tam
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, tam, tam)

        const { data } = ctx.getImageData(0, 0, tam, tam)
        let r = 0, g = 0, b = 0, n = 0
        for (let i = 0; i < data.length; i += 4) {
          r += data[i]
          g += data[i + 1]
          b += data[i + 2]
          n += 1
        }

        resolve({
          r: Math.round(r / n),
          g: Math.round(g / n),
          b: Math.round(b / n),
        })
      } catch {
        resolve(null)
      }
    }

    img.onerror = () => resolve(null)
    img.src = url
  })
}

function rgbParaHsl({ r, g, b }) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2

  if (max === min) {
    return { h: 0, s: 0, l }
  }

  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

  let h
  if (max === r) {
    h = (g - b) / d + (g < b ? 6 : 0)
  } else if (max === g) {
    h = (b - r) / d + 2
  } else {
    h = (r - g) / d + 4
  }
  h /= 6

  return { h, s, l }
}

function hslParaRgb({ h, s, l }) {
  if (s === 0) {
    const v = Math.round(l * 255)
    return { r: v, g: v, b: v }
  }

  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q

  return {
    r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  }
}

// Suaviza a cor da capa pra um tom pastel: mantém o matiz, mas fixa a saturação
// num intervalo médio e a luminosidade alta (claro e suave).
function pastelizar(cor) {
  const { h, s } = rgbParaHsl(cor)
  return hslParaRgb({
    h,
    s: Math.min(Math.max(s, 0.35), 0.55),
    l: 0.8,
  })
}

function escurece(cor, fator) {
  return {
    r: Math.round(cor.r * fator),
    g: Math.round(cor.g * fator),
    b: Math.round(cor.b * fator),
  }
}

function rgb(cor) {
  return `rgb(${cor.r}, ${cor.g}, ${cor.b})`
}

// Um disco da prateleira: a capa funciona como "envelope".
// 1º toque: o disco desliza pra fora da capa (estado "aberto").
// 2º toque: o disco voa pra vitrola (estado "voando") e, ao terminar a
// animação, é adicionado à caixa pelo onAdicionar.
function Disco({ item, onAdicionar, aberto, aoAbrir, aoFechar, redondo = false }) {
  const [voando, setVoando] = useState(false)
  const [corDisco, setCorDisco] = useState(null)

  const temImagem = item.images && item.images.length > 0

  useEffect(() => {
    if (!temImagem) return

    let ativo = true
    pegarCorMedia(item.images[0].url).then((cor) => {
      if (ativo && cor) setCorDisco(pastelizar(cor))
    })

    return () => {
      ativo = false
    }
  }, [item, temImagem])

  function aoTocar() {
    if (voando) return

    if (!aberto) {
      // 1º toque: abre este disco (o pai recolhe qualquer outro que estava aberto).
      aoAbrir()
    } else {
      // 2º toque: o disco voa pra vitrola; já liberamos o "aberto" no pai.
      setVoando(true)
      aoFechar()
    }
  }

  function aoTerminarVoo() {
    onAdicionar(item)
    setVoando(false)
  }

  let classesDisco = 'disco-vinil'
  if (aberto) classesDisco += ' aberto'
  if (voando) classesDisco += ' voando'

  // Disco pastel fosco com sulcos finos e bem espaçados (linha sutil a cada 7px).
  const estiloDisco = corDisco
    ? {
        background: `repeating-radial-gradient(circle, rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 5px, rgba(0, 0, 0, 0.1) 6px, rgba(0, 0, 0, 0) 7px), ${rgb(corDisco)}`,
      }
    : undefined

  // O selo central acompanha a cor dos sulcos (tom escurecido da própria capa).
  const estiloRotulo = corDisco ? { background: rgb(escurece(corDisco, 0.55)) } : undefined

  return (
    <div className="disco-capa" onClick={aoTocar}>
      <div
        className={classesDisco}
        style={estiloDisco}
        onAnimationEnd={voando ? aoTerminarVoo : undefined}
      >
        <div className="rotulo" style={estiloRotulo}>
          <div className="furo"></div>
        </div>
      </div>

      {temImagem ? (
        <img
          className={redondo ? 'capa redonda' : 'capa'}
          src={item.images[0].url}
          alt={item.name}
        />
      ) : (
        <div className={redondo ? 'capa redonda capa-vazia' : 'capa capa-vazia'}></div>
      )}

      <span className="nome-disco">{item.name}</span>
    </div>
  )
}

export default Disco
