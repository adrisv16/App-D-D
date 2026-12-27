import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import {
BoxGeometry, BufferGeometry, CanvasTexture, DodecahedronGeometry,
Float32BufferAttribute, IcosahedronGeometry, Matrix4, OctahedronGeometry,
Quaternion, TetrahedronGeometry, Vector3,
} from 'three'
import type { Mesh } from 'three'

const DURACION = 1.8
const VUELTAS = 3.5
const EJE = new Vector3(1, 0.6, 0.3).normalize()
const INCLINACION = new Quaternion().setFromAxisAngle(new Vector3(1, 1, 0).normalize(), 0.4)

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

function crearDado(
forma: BufferGeometry,
triangulos: number,
tamanoNumero: number,
numeros: number[],
) {
const puntos = forma.getAttribute('position')

const caras = numeros.map((numero, i) => {
    const inicio = i * triangulos * 3
    const a = new Vector3().fromBufferAttribute(puntos, inicio)
    const b = new Vector3().fromBufferAttribute(puntos, inicio + 1)
    const c = new Vector3().fromBufferAttribute(puntos, inicio + 2)

    const fuera = b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    const centro = fuera.clone().multiplyScalar(a.dot(fuera))

    const punta = numeros.length === 6 ? a.clone().add(c).divideScalar(2) : a
    const arriba = punta.clone().sub(centro).normalize()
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

return { forma, tamanoNumero, caras }
}

function crearFormaD10() {
const radio = 1.6
const alto = 1.6
const coseno = Math.cos(Math.PI / 5)
  const zigzag = (alto * (1 - coseno)) / (1 + coseno)

function esquina(i: number) {
    const angulo = (i * Math.PI) / 5
    const altura = i % 2 === 0 ? -zigzag : zigzag
    return [Math.sin(angulo) * radio, altura, Math.cos(angulo) * radio]
}

const puntaArriba = [0, alto, 0]
const puntaAbajo = [0, -alto, 0]
const puntos: number[] = []

for (let i = 0; i < 10; i += 2) {
    puntos.push(...puntaArriba, ...esquina(i - 1), ...esquina(i))
    puntos.push(...puntaArriba, ...esquina(i), ...esquina(i + 1))
}

for (let i = 1; i < 10; i += 2) {
    puntos.push(...puntaAbajo, ...esquina(i + 1), ...esquina(i))
    puntos.push(...puntaAbajo, ...esquina(i), ...esquina(i - 1))
}

const forma = new BufferGeometry()
forma.setAttribute('position', new Float32BufferAttribute(puntos, 3))
forma.computeVertexNormals()
return forma
}

const DADOS_3D: Record<number, ReturnType<typeof crearDado>> = {
4: crearDado(new TetrahedronGeometry(1.8), 1, 1.35, [1, 2, 3, 4]),
6: crearDado(new BoxGeometry(2, 2, 2).toNonIndexed(), 2, 1.8, [1, 6, 2, 5, 3, 4]),
8: crearDado(new OctahedronGeometry(1.8), 1, 1.3, [1, 7, 3, 5, 2, 8, 4, 6]),
10: crearDado(crearFormaD10(), 2, 1, [1, 7, 3, 9, 5, 2, 6, 10, 4, 8]),
12: crearDado(new DodecahedronGeometry(1.6), 3, 1.1, [1, 9, 5, 11, 4, 7, 3, 8, 12, 2, 10, 6]),
20: crearDado(new IcosahedronGeometry(1.6), 1, 0.9, [
    15, 7, 17, 1, 8, 19, 5, 18, 9, 10, 20, 4, 14, 6, 13, 12, 11, 2, 16, 3,
]),
}

type Props = {
caras: number
resultado: number | null
tirada: number
alTerminar: () => void
}

function Dado({ caras, resultado, tirada, alTerminar }: Props) {
const dado = useRef<Mesh>(null)
const ultimaTirada = useRef(0)
const progreso = useRef(1)
const datos = DADOS_3D[caras]

useFrame((_, delta) => {
    if (!dado.current) return

    const cara = datos.caras.find((c) => c.numero === resultado)

    if (!cara) {
      dado.current.rotation.x += delta * 0.3
      dado.current.rotation.y += delta * 0.5
    return
    }

    if (ultimaTirada.current !== tirada) {
    ultimaTirada.current = tirada
    progreso.current = 0
    }

    if (progreso.current === 1) return

    progreso.current = Math.min(progreso.current + delta / DURACION, 1)

    const falta = (1 - progreso.current) ** 3
    const vueltas = new Quaternion().setFromAxisAngle(EJE, falta * VUELTAS * Math.PI * 2)
    dado.current.quaternion.copy(cara.giro).invert().premultiply(INCLINACION).premultiply(vueltas)
    dado.current.position.y = Math.abs(Math.sin(progreso.current * Math.PI * 3)) * falta * 0.4

    if (progreso.current === 1) alTerminar()
})

return (
    <mesh ref={dado} geometry={datos.forma}>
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

    {datos.caras.map((cara) => (
        <mesh
        key={cara.numero}
        position={cara.posicion}
        quaternion={cara.giro}
        renderOrder={2}
        >
        <planeGeometry args={[datos.tamanoNumero, datos.tamanoNumero]} />
        <meshBasicMaterial map={cara.dibujo} transparent depthWrite={false} />
        </mesh>
    ))}
    </mesh>
)
}

function Dado3D(props: Props) {
return (
    <div className="escena">
    <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[3, 4, 5]} intensity={4} />
        <pointLight position={[-4, -2, 3]} intensity={30} color="#6fa8ff" />
        <Dado key={props.caras} {...props} />
    </Canvas>
    </div>
)
}

export default Dado3D