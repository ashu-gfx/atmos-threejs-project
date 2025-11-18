import React, { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Experience } from './components/Experience'
import { ScrollControls } from '@react-three/drei'
import { EffectComposer, Noise } from '@react-three/postprocessing'
import { Overlay } from './components/Overlay'
// import { EffectComposer } from "../../node_modules/three/examples/js/postprocessing/EffectComposer.js"

function App () {
  const { play } = useRef()

  return (
    <>
      <Canvas>
        <color attach='background' args={['#ececec']} />
        <ScrollControls
          pages={play ? 65 : 0}
          damping={1}
          style={{
            top: '10px',
            left: '0px',
            bottom: '10px',
            right: '10px',
            width: 'auto',
            height: 'auto',
            animation: "fadeIn 2.4s ease-in-out 1.2s forwards",
            opacity: 0,
          }}
        >
          <Experience />
        </ScrollControls>
        <EffectComposer>
          <Noise opacity={0.2} />
        </EffectComposer>
      </Canvas>
      <Overlay />
    </>
  )
}

export default App
