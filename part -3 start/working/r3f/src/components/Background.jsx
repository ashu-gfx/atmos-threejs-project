// Import Drei and Three.js utilities
import { Environment, Sphere } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Gradient, LayerMaterial } from 'lamina'
import React, { useRef } from 'react'
import * as THREE from 'three'

// Define Background component, which accepts dynamic background colors
export const Background = ({ backgroundColors }) => {
  // Gradient range: controls where gradient colors blend on the sphere
  const start = 0.25
  const end = -0.5

  // Refs to access gradient layers inside the spheres
  const gradientRef = useRef()
  const gradientEnvRef = useRef()

  // useFrame runs every render frame (60fps or more)
  useFrame(() => {
    // Dynamically update colorA and colorB of both gradients from backgroundColors
    // This lets the background colors change over time (e.g., react to scroll, time, etc.)
    gradientRef.current.colorA = new THREE.Color(
      backgroundColors.current.colorA
    )
    gradientRef.current.colorB = new THREE.Color(
      backgroundColors.current.colorB
    )
    gradientEnvRef.current.colorA = new THREE.Color(
      backgroundColors.current.colorA
    )
    gradientEnvRef.current.colorB = new THREE.Color(
      backgroundColors.current.colorB
    )
  })

  return (
    <>
      {/* --- Main background sphere --- */}
      {/* This creates a huge sphere around the whole scene, colored with a vertical gradient */}
      <Sphere
        scale={[500, 500, 500]} // Very large so camera is inside
        rotation-y={Math.PI / 2} // Rotate to orient gradient properly
        // rotation-x={Math.PI} // (commented out, but can flip gradient if needed)
      >
        <LayerMaterial color={'#ffffff'} side={THREE.BackSide}>
          {/* Gradient shader: vertical gradient along Y axis */}
          <Gradient
            ref={gradientRef}
            // colorA and colorB are dynamic; initially set from backgroundColors
            axes={'y'}
            start={start}
            end={end}
          />
        </LayerMaterial>
      </Sphere>

      {/* --- Environment sphere --- */}
      {/* Used by Three.js as an environment map to produce lighting and reflections */}
      {/* Doesn't render directly in the scene, but makes reflective materials look correct */}
      <Environment resolution={256} frames={Infinity}>
        <Sphere
          scale={[100, 100, 100]} // Smaller than main background sphere; just needs to cover environment map capture
          rotation-y={Math.PI / 2}
          rotation-x={Math.PI} // Flipped to orient gradient differently for lighting
        >
          <LayerMaterial color={'#ffffff'} side={THREE.BackSide}>
            <Gradient
              ref={gradientEnvRef}
              axes={'y'}
              start={start}
              end={end}
            />
          </LayerMaterial>
        </Sphere>
      </Environment>
    </>
  )
}


// | Sphere                                                    | Purpose                               | Visible?            | Explanation                                                                                                           |
// | --------------------------------------------------------- | ------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------- |
// | **Large sphere (scale 500)**                              | Main visual background (sky gradient) | ✅ Yes               | The camera is inside this sphere; it provides the visible gradient backdrop                                           |
// | **Environment sphere (scale 100) inside `<Environment>`** | Used only as an environment map       | ❌ No (not directly) | The Environment component captures what’s inside it to create lighting and reflections for shiny/reflective materials |


// Summary:

// The first sphere makes your scene look like it’s inside a colorful gradient sky.

// The second sphere makes sure materials in your scene reflect matching colors, so objects look naturally lit by the same gradient.