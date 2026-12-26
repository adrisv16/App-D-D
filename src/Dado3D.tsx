import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Edges, Sparkles } from '@react-three/drei'
import { CanvasTexture, IcosahedronGeometry, Matrix4, Quaternion, Vector3 } from 'three'
import type { Mesh } from 'three'

const NUMEROS = [15, 7, 17, 1, 8, 19, 5, 18, 9, 10, 20, 4, 14, 6, 13, 12, 11, 2, 16, 3]

const forma = new IcosahedronGeometry(1.6, 0)

function dibujarNumero(numero: number) {
  const lienzo = document.createElement('canvas') 
lienzo.width = 256
lienzo.height = 256
  const pincel = lienzo.getContext('2d') 
if (pincel) {
    pincel.font = 'bold 150px Georgia'
    pincel.textAlign = 'center'
    pincel.textBaseline = 'middle'
    pincel.fillStyle = '#ffd23f'

    const texto = numero === 6 || numero === 9 ? `${numero}.` : `${numero}`
    pincel.fillText(texto, 128, 128) 
  }
  return new CanvasTexture(lienzo) 
}

const CARAS = NUMEROS.map((numero, i) => {
const puntos = forma.getAttribute('position')
  const a = new Vector3().fromBufferAttribute(puntos, i * 3)
  const b = new Vector3().fromBufferAttribute(puntos, i * 3 + 1)
  const c = new Vector3().fromBufferAttribute(puntos, i * 3 + 2)

const centro = new Vector3().add(a).add(b).add(c).divideScalar(3)

  const fuera = centro.clone().normalize() 
  const arriba = a.clone().sub(centro).normalize()
  const derecha = arriba.clone().cross(fuera) 
  const giro = new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(derecha, arriba, fuera),
  )

return {
    numero,
    posicion: centro.multiplyScalar(1.01), 
    giro,
    dibujo: dibujarNumero(numero),
}
})

function D20() {
const dado = useRef<Mesh>(null)

useFrame((_, delta) => {
    if (!dado.current) return
    dado.current.rotation.x += delta * 0.3
    dado.current.rotation.y += delta * 0.5
})

return (
    <mesh ref={dado} geometry={forma}>
    <meshPhysicalMaterial
        color="#0a2fb8"
        transparent
        opacity={0.85}
        depthWrite={false}
        roughness={0.35}
        clearcoat={0.3}
        flatShading
    />
    <Edges color="#ffd23f" />
    
    {CARAS.map((cara) => (
        <mesh
        key={cara.numero}
        position={cara.posicion}
        quaternion={cara.giro}
        renderOrder={2}
        >
        <planeGeometry args={[0.9, 0.9]} />
        <meshBasicMaterial map={cara.dibujo} transparent depthWrite={false} />
        </mesh>
    ))}
    </mesh>
)
}

function Dado3D() {
return (
    <div className="escena">
    <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[3, 4, 5]} intensity={4} />
        <pointLight position={[-4, -2, 3]} intensity={30} color="#6fa8ff" />
        <D20 />
    </Canvas>
    </div>
)
}

export default Dado3D