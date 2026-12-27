import { useState } from 'react'
import './App.css'
import Dado3D from './Dado3D'

const DADOS = [4, 6, 8, 10, 12, 20]
const MAX_DADOS = 6
const MAX_MODIFICADOR = 20 

type Tirada = {
  id: number
  caras: number
  resultados: number[]
  modificador: number
}

function numeroAlAzar(caras: number) {
  return Math.floor(Math.random() * caras) + 1
}

function textoModificador(modificador: number) {
  if (modificador === 0) return ''
  return modificador > 0 ? ` + ${modificador}` : ` - ${-modificador}`
}

function App() {
  const [cantidad, setCantidad] = useState(1)
  const [modificador, setModificador] = useState(0)
  const [tirada, setTirada] = useState<Tirada | null>(null)
  const [rodando, setRodando] = useState(false)

  function tirarDados(caras: number) {
    const resultados = Array.from({ length: cantidad }, () => numeroAlAzar(caras))
    const id = tirada ? tirada.id + 1 : 1
    setTirada({ id, caras, resultados, modificador })
    setRodando(true)
  }

  let texto = 'Elige un dado'
  let detalle = ''
  let natural = 0

  if (rodando) {
    texto = 'Rodando...'
  } else if (tirada) {
    const { caras, resultados } = tirada
    const mod = textoModificador(tirada.modificador)
    const suma = resultados.reduce((total, numero) => total + numero, 0)

    texto = `${resultados.length}d${caras}${mod}: ${suma + tirada.modificador}`
    if (resultados.length > 1 || mod) detalle = `${resultados.join(' + ')}${mod}`
    if (caras === 20 && resultados.length === 1) natural = resultados[0]
  }

  return (
    <main className="mesa">
      <h1>Tira los dados</h1>

      <Dado3D
        caras={tirada ? tirada.caras : 20}
        resultados={tirada ? tirada.resultados : []}
        tirada={tirada ? tirada.id : 0}
        alTerminar={() => setRodando(false)}
      />

      <p className="resultado">{texto}</p>
      <p className="detalle">{detalle}</p>

      {natural === 20 && <p className="critico">¡CRÍTICO!</p>}
      {natural === 1 && <p className="pifia">¡PIFIA!</p>}

      <div className="ajustes">
        <div className="ajuste">
          <span>Dados</span>
          <button type="button" disabled={cantidad === 1} onClick={() => setCantidad(cantidad - 1)}>-</button>
          <strong>{cantidad}</strong>
          <button type="button" disabled={cantidad === MAX_DADOS} onClick={() => setCantidad(cantidad + 1)}>+</button>
        </div>

        <div className="ajuste">
          <span>Modificador</span>
          <button type="button" disabled={modificador === -MAX_MODIFICADOR} onClick={() => setModificador(modificador - 1)}>-</button>
          <strong>{modificador}</strong>
          <button type="button" disabled={modificador === MAX_MODIFICADOR} onClick={() => setModificador(modificador + 1)}>+</button>
        </div>
      </div>

      <div className="dados">
        {DADOS.map((dado) => (
          <button key={dado} type="button" disabled={rodando} onClick={() => tirarDados(dado)}>
            d{dado}
          </button>
        ))}
      </div>
    </main>
  )
}

export default App


