import { useState } from 'react'
import './App.css'
import Dado3D from './Dado3D'

const DADOS = [4, 6, 8, 10, 12, 20]
const CON_FORMA_3D = [4, 6, 8, 10, 12, 20]

function numeroAlAzar(caras: number) {
  return Math.floor(Math.random() * caras) + 1
}

function App() {
  const [resultado, setResultado] = useState<number | null>(null)
  const [caras, setCaras] = useState(20)
  const [tirada, setTirada] = useState(0)
  const [rodando, setRodando] = useState(false)

  const tieneForma = CON_FORMA_3D.includes(caras)

  function tirarDado(carasDado: number) {
    setCaras(carasDado)
    setResultado(numeroAlAzar(carasDado))

    if (CON_FORMA_3D.includes(carasDado)) {
      setTirada(tirada + 1)
      setRodando(true)
    }
  }

  let texto = `d${caras}: ${resultado}`
  if (resultado === null) texto = 'Elige un dado'
  if (rodando) texto = 'Rodando...'

  return (
    <main className="mesa">
      <h1>Tira el dado</h1>

      <Dado3D
        caras={tieneForma ? caras : 20}
        resultado={tieneForma ? resultado : null}
        tirada={tirada}
        alTerminar={() => setRodando(false)}
      />

      <p className="resultado">{texto}</p>

      {!rodando && caras === 20 && resultado === 20 && <p className="critico">¡CRÍTICO!</p>}
      {!rodando && caras === 20 && resultado === 1 && <p className="pifia">¡PIFIA!</p>}

      <div className="dados">
        {DADOS.map((dado) => (
          <button key={dado} type="button" disabled={rodando} onClick={() => tirarDado(dado)}>
            d{dado}
          </button>
        ))}
      </div>
    </main>
  )
}

export default App
