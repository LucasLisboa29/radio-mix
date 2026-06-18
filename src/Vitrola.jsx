import './Vitrola.css'

// A vitrola central, desenhada em SVG. É um espelho visual da caixa:
// - tocando: o vinil gira e o braço pousa na borda.
// - cor ({ vinil, selo }) tinge o vinil inteiro; null = vinil neutro (parado).
// - pulso: dispara a animação de "chegada" quando um disco voa pra cá.
function Vitrola({ tocando, cor, pulso, aoClicar, aoFimDoPulso }) {
  // Itens legados podiam salvar a cor como string; normalizamos pra { vinil, selo }.
  const corVinil = cor ? (typeof cor === 'string' ? cor : cor.vinil) : null
  const corSelo = cor && typeof cor === 'object' ? cor.selo : '#241910'

  const vinilFill = corVinil || '#0e0a06'
  // Sulcos escuros no vinil claro (colorido), claros no vinil neutro.
  const sulco = corVinil ? 'rgba(0, 0, 0, 0.10)' : 'rgba(240, 226, 196, 0.04)'
  const marca = corVinil ? 'rgba(0, 0, 0, 0.12)' : 'rgba(240, 226, 196, 0.10)'

  return (
    <div
      className={pulso ? 'vitrola-wrap pulsando' : 'vitrola-wrap'}
      onClick={aoClicar}
      onAnimationEnd={(e) => { if (e.animationName === 'pulso') aoFimDoPulso() }}
    >
      <svg className="vitrola-svg" viewBox="0 0 230 240" role="img" aria-label="Vitrola">
        {/* plinto de madeira */}
        <rect x="8" y="16" width="214" height="208" rx="18" fill="#2a1f13" stroke="#4a3420" strokeWidth="1" />
        <rect x="8" y="16" width="214" height="208" rx="18" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />

        {/* disco (gira quando tocando) */}
        <g className={tocando ? 'disco-vitrola girando' : 'disco-vitrola'}>
          <circle cx="112" cy="108" r="86" fill={vinilFill} stroke="#2a2014" strokeWidth="1" />
          <circle cx="112" cy="108" r="78" fill="none" stroke={sulco} strokeWidth="0.7" />
          <circle cx="112" cy="108" r="66" fill="none" stroke={sulco} strokeWidth="0.7" />
          <circle cx="112" cy="108" r="54" fill="none" stroke={sulco} strokeWidth="0.7" />
          <circle cx="112" cy="108" r="42" fill="none" stroke={sulco} strokeWidth="0.7" />
          <line x1="112" y1="78" x2="112" y2="24" stroke={marca} strokeWidth="1" />
          <circle cx="112" cy="108" r="30" fill={corSelo} stroke="#2a2014" strokeWidth="1" />
          <circle cx="112" cy="108" r="3" fill="#241910" />
        </g>

        {/* reflexo estático por cima do vinil */}
        <path d="M 52 58 A 86 86 0 0 1 146 46" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="6" strokeLinecap="round" />

        {/* braço: pousa quando tocando, recolhe (descanso) quando vazio */}
        <rect x="196" y="92" width="12" height="10" rx="2" fill="#4a3420" />
        <g className={tocando ? 'braco-vitrola pousado' : 'braco-vitrola'}>
          <line className="haste" x1="196" y1="34" x2="202" y2="96" stroke="#cbb58c" strokeWidth="3" strokeLinecap="round" />
          <rect className="capsula" x="195" y="94" width="14" height="8" rx="2" fill="#9c8a63" />
        </g>
        <circle cx="196" cy="34" r="7" fill="#b6a079" stroke="#4a3420" strokeWidth="1" />
        <circle cx="203" cy="27" r="5" fill="#8a7350" />
      </svg>
    </div>
  )
}

export default Vitrola
