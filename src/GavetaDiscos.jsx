import './GavetaDiscos.css'

// Normaliza a cor da vitrola (pode vir como { vinil, selo }, string legada ou
// faltar) pra um par de hex usável no vinil que espia atrás da capa.
function corDoVinil(corVitrola) {
  if (!corVitrola) return null
  if (typeof corVitrola === 'string') return { vinil: corVitrola, selo: 'rgba(0,0,0,0.4)' }
  return corVitrola
}

// A gaveta "Discos na rádio": bottom sheet que sobe por cima, com o fundo
// escurecido. Mostra as fontes da caixa como capas em grade, cada uma com o
// vinil colorido espiando atrás e um × pra tirar da rádio.
function GavetaDiscos({ discos, aoRemover, aoFechar }) {
  return (
    <div className="gaveta-backdrop" onClick={aoFechar} role="dialog" aria-modal="true">
      <div className="gaveta" onClick={(e) => e.stopPropagation()}>
        <div className="gaveta-cabecalho">
          <h3>Discos na rádio</h3>
          <span className="gaveta-contagem">
            {discos.length} {discos.length === 1 ? 'disco' : 'discos'}
          </span>
        </div>

        {discos.length === 0 ? (
          <p className="gaveta-vazia">Nenhum disco ainda — toque nas capas pra mandar pra cá.</p>
        ) : (
          <div className="gaveta-grade">
            {discos.map((item) => {
              const cor = corDoVinil(item.corVitrola)
              const temImagem = item.images && item.images.length > 0
              return (
                <div className="disco-card" key={item.id}>
                  <div className="card-capa">
                    {cor && (
                      <div className="vinil-espiando" style={{ backgroundColor: cor.vinil }}>
                        <div className="vinil-selo" style={{ background: cor.selo }}></div>
                      </div>
                    )}

                    {temImagem ? (
                      <img className="capa" src={item.images[0].url} alt={item.name} />
                    ) : (
                      <div className="capa capa-vazia"></div>
                    )}

                    <button
                      className="tirar"
                      onClick={() => aoRemover(item.id)}
                      aria-label={`Tirar ${item.name} da rádio`}
                    >
                      ×
                    </button>
                  </div>

                  <span className="card-nome">{item.name}</span>
                </div>
              )
            })}

            <button className="add-card" onClick={aoFechar}>
              <span className="add-mais">+</span>
              <span className="add-texto">adicionar</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default GavetaDiscos
