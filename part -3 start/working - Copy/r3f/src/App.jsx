import React from 'react';
import { Canvas } from '@react-three/fiber'
import { Experience } from './components/Experience'
import { ScrollControls } from '@react-three/drei'
import { EffectComposer, Noise } from '@react-three/postprocessing'
// import { EffectComposer } from "../../node_modules/three/examples/js/postprocessing/EffectComposer.js"

function App() {
  return (
    <Canvas>
      <color attach='background' args={['#ececec']} />
      <ScrollControls pages={65} damping={1}>
        <Experience />
      </ScrollControls>
      <EffectComposer>
        <Noise opacity={0.3} />
      </EffectComposer>
    </Canvas>
  )
}

export default App
