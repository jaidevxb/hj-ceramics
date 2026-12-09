import { Environment, Lightformer } from '@react-three/drei'

/** Shared photo-studio lighting for every live 3D view. */
export function StudioLights({ intensity = 1 }) {
  return (
    <>
      <ambientLight intensity={0.25 * intensity} />
      <directionalLight position={[-3, 5, 4]} intensity={1.7 * intensity} color="#fff2e4" />
      <directionalLight position={[4, 2, -3]} intensity={0.8 * intensity} color="#dfe8ff" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[8, 3, 1]} rotation-x={Math.PI / 2.4} />
        <Lightformer form="rect" intensity={2.2} position={[-4, 1, 1]} scale={[1, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.6} position={[4, 1, 2]} scale={[1.2, 6, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="ring" intensity={1.2} color="#ffe9d6" position={[2, 2, -4]} scale={2} />
        <Lightformer form="rect" intensity={0.6} color="#d9e6ff" position={[0, -2, 4]} scale={[6, 1, 1]} />
      </Environment>
    </>
  )
}
