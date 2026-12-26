import { useState } from 'react'
import './App.css'
import Dado3D from './Dado3D'

const DADOS = [4, 6, 8, 10, 12, 20, 100]

function App() {
  const [resultado, setResultado] = useState<number | null>(null)
  const [caras, setCaras] = useState(20)

  function tirarDado(carasDado: number) {
    const numero = Math.floor(Math.random() * carasDado) + 1
    setCaras(carasDado)
    setResultado(numero)
  }

  return (
    <main className="mesa">
      <h1>Tira el dado</h1>
      <Dado3D />

      <p className="resultado">
        {resultado === null ? 'Elige un dado' : `d${caras}: ${resultado}`}
      </p>

      {caras === 20 && resultado === 20 && <p className="critico">¡CRÍTICO!</p>}
      {caras === 20 && resultado === 1 && <p className="pifia">¡PIFIA!</p>}

      <div className="dados">
        
        {DADOS.map((dado) => (
          <button key={dado} type="button" onClick={() => tirarDado(dado)}>
            d{dado}
          </button>
        ))}
      </div>
    </main>
  )
}

export default App
