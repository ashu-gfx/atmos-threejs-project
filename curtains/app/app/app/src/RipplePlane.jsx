import React, { useEffect, useRef } from 'react'
import { Curtains, Plane } from 'curtainsjs'

export default function RipplePlane () {
  const containerRef = useRef(null)
  const planeRef = useRef(null)
  const curtainsRef = useRef(null)

  const vertexShader = `#ifdef GL_ES
precision mediump float;

attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uTextureMatrix0;

uniform float uTime;
uniform vec2 uMousePosition;
uniform float uMouseStrength;

varying vec3 vVertexPosition;
varying vec2 vTextureCoord;

void main() {
  vec3 vertexPosition = aVertexPosition;

  float distanceFromMouse = distance(uMousePosition, vec2(vertexPosition.x, vertexPosition.y));
  float rippleFactor = 6.0;
  float rippleEffect = cos(rippleFactor * (distanceFromMouse - (uTime / 120.0)));
  float distortionEffect = rippleEffect * uMouseStrength;

  vertexPosition += distortionEffect / 30.0;

  gl_Position = uPMatrix * uMVMatrix * vec4(vertexPosition, 1.0);
  vTextureCoord = (uTextureMatrix0 * vec4(aTextureCoord, 0.0, 1.0)).xy;
  vVertexPosition = vertexPosition;
}
`
  // same as before
  const fragmentShader = `#ifdef GL_ES
precision mediump float;

varying vec3 vVertexPosition;
varying vec2 vTextureCoord;

uniform sampler2D uSampler0;

void main() {
  vec2 textureCoords = vTextureCoord;
  vec4 finalColor = texture2D(uSampler0, textureCoords);

  finalColor.rgb -= clamp(-vVertexPosition.z, 0.0, 1.0);
  finalColor.rgb += clamp(vVertexPosition.z, 0.0, 1.0);

  finalColor = vec4(finalColor.rgb * finalColor.a, finalColor.a);

  gl_FragColor = finalColor;
}
`
  // same as before

  useEffect(() => {
    if (!containerRef.current || !planeRef.current) return

    const img = planeRef.current.querySelector('img')
    if (!img) return

    img.onload = () => {
      // Curtains instance
      const curtains = new Curtains({
        container: containerRef.current,
        watchScroll: false,
        pixelRatio: Math.min(1.5, window.devicePixelRatio || 1),
        premultiplyAlpha: true
      })
      curtainsRef.current = curtains

      const mouse = { x: 0, y: 0 }

      const params = {
        vertexShader,
        fragmentShader,
        widthSegments: 20,
        heightSegments: 20,
        uniforms: {
          time: { name: 'uTime', type: '1f', value: 0 },
          mousePosition: { name: 'uMousePosition', type: '2f', value: [0, 0] },
          mouseStrength: { name: 'uMouseStrength', type: '1f', value: 0 }
        }
      }

      const plane = new Plane(curtains, planeRef.current, params)

      let handleMouse
      let handleTouch

      plane.onReady(() => {
        plane.setPerspective(35)

        handleMouse = e => {
          mouse.x = e.clientX
          mouse.y = e.clientY
          const coords = plane.mouseToPlaneCoords(mouse.x, mouse.y)
          plane.uniforms.mousePosition.value = [coords.x, coords.y]
          plane.uniforms.mouseStrength.value = 1
        }

        handleTouch = e => {
          if (!e.targetTouches || !e.targetTouches[0]) return
          mouse.x = e.targetTouches[0].clientX
          mouse.y = e.targetTouches[0].clientY
          const coords = plane.mouseToPlaneCoords(mouse.x, mouse.y)
          plane.uniforms.mousePosition.value = [coords.x, coords.y]
          plane.uniforms.mouseStrength.value = 1
        }

        document.addEventListener('mousemove', handleMouse)
        document.addEventListener('touchmove', handleTouch)
      })

      plane.onRender(() => {
        plane.uniforms.time.value += 1
        plane.uniforms.mouseStrength.value = Math.max(
          0,
          plane.uniforms.mouseStrength.value - 0.0075
        )
      })

      // cleanup
      return () => {
        try {
          document.removeEventListener('mousemove', handleMouse)
          document.removeEventListener('touchmove', handleTouch)
        } catch (e) {}
        if (curtainsRef.current) {
          curtainsRef.current.dispose()
          curtainsRef.current = null
        }
      }
    }

    // trigger onload in case image was cached
    if (img.complete) img.onload()
  }, [vertexShader, fragmentShader])

  const wrapperStyle = {
    width: '100%',
    height: '60vh',
    overflow: 'hidden',
    position: 'relative'
  }
  const planeStyle = { width: '100%', height: '100%' }

  return (
    <div style={wrapperStyle}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
        <div ref={planeRef} className='plane' style={planeStyle}>
          <img
            src='https://picsum.photos/1000/1000'
            alt='texture'
            crossOrigin='anonymous'
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      </div>
    </div>
  )
}
