import {
  Float,
  OrbitControls,
  Line,
  PerspectiveCamera,
  useScroll,
  Text
} from '@react-three/drei'
import React, { useEffect } from 'react'

import { Background } from './Background'
import { Airplane } from './Airplane'
import { Cloud } from './Cloud'
import * as THREE from 'three'
import { use, useLayoutEffect, useMemo, useRef } from 'react' // ✅ Important
import { useFrame } from '@react-three/fiber'
import { Group } from 'three'
import { TextSection } from './TextSection'
import { gsap } from 'gsap/gsap-core'
import { fadeOnBeforeCompile } from '../utils/fadeMaterial'
import { usePlay } from '../contexts/Play'

// Total number of points used to create the curve geometry (the resolution of the curve)
const LINE_NB_POINTS = 1000
// → Higher number = smoother curve mesh or line
// → Lower number = faster performance, but might look faceted

// Total distance (length) of the curve in world units
const CURVE_DISTANCE = 250
// → Defines how "long" the path is that the camera & airplane follow
// → Useful to keep everything proportional to scene scale

// Amount ahead on the curve (in normalized scroll units [0,1]) the camera should look
const CURVE_AHEAD_CAMERA = 0.008
// → Makes the camera look slightly ahead instead of straight forward
// → Gives a smoother, more cinematic effect as the camera anticipates turns

// Amount ahead on the curve (also in scroll units) to calculate the airplane's tangent direction
const CURVE_AHEAD_AIRPLANE = 0.02
// → Controls how far ahead the airplane “leans” or tilts based on curve direction
// → Larger value = airplane reacts earlier to upcoming turns

// Maximum angle (in degrees) the airplane can roll left or right
const AIRPLANE_MAX_ANGLE = 35
// → Prevents the airplane from rolling too far and looking unrealistic or unnatural
// → Controls the maximum "bank" angle when turning

// Distance (in world units) around text sections where camera movement slows down (friction zone)
const FRICTION_DISTANCE = 42
// → When camera is within this distance of a text section, it slows scroll responsiveness
// → Creates a focused moment to let the user read the text

export const Experience = () => {
  const curvePoints = useMemo(
    () => [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -CURVE_DISTANCE),
      new THREE.Vector3(100, 0, -2 * CURVE_DISTANCE),
      new THREE.Vector3(-100, 0, -3 * CURVE_DISTANCE),
      new THREE.Vector3(100, 0, -4 * CURVE_DISTANCE),
      new THREE.Vector3(0, 0, -5 * CURVE_DISTANCE),
      new THREE.Vector3(0, 0, -6 * CURVE_DISTANCE),
      new THREE.Vector3(0, 0, -7 * CURVE_DISTANCE)
      // new THREE.Vector3(0, 0, -8 * CURVE_DISTANCE),
      // new THREE.Vector3(0, 0, -9 * CURVE_DISTANCE),
      // new THREE.Vector3(0, 0, -10 * CURVE_DISTANCE)
    ],
    []
  )

  const sceneOpacity = useRef(0)
  const lineMaterialRef = useRef()

  // Import necessary hooks and Three.js library
  // import { useMemo } from 'react'
  // import * as THREE from 'three'

  // Create a Catmull-Rom spline curve only once, memoized for performance
  const curve = useMemo(() => {
    // new THREE.CatmullRomCurve3() creates a smooth curve passing through a set of points
    // curvePoints: an array of THREE.Vector3 points defining the path of the curve

    // Parameters explained:
    // - curvePoints: array of Vector3, the points through which the curve should pass
    // - false: indicates whether the curve should be closed into a loop (false = open curve)
    // - 'catmullrom': the type of curve algorithm (Catmull-Rom produces smooth interpolated curves)
    // - 0.5: the curve tension (0.5 is standard, lower means looser curve, higher means tighter)

    return new THREE.CatmullRomCurve3(curvePoints, false, 'catmullrom', 0.5)

    // The empty dependency array [] tells React to run this function only once when the component mounts.
    // This prevents creating a new curve object on every render, improving performance.
  }, [])

  // const linePoints = useMemo(() => {
  //   return curve.getPoints(LINE_NB_POINTS)
  // }, [curve])

  const textSections = useMemo(() => {
    return [
      {
        cameraRailDist: -1,
        position: new THREE.Vector3(
          curvePoints[1].x - 3,
          curvePoints[1].y,
          curvePoints[1].z
        ),
        title: 'Hello & Welcome!',
        subtitle: `I'm a UI/UX Product Designer and Web Developer crafting seamless digital experiences and elegant interfaces.`,
        imageUrl:
          'data:image/jpeg;base64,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'
      },
      {
        cameraRailDist: 1.5,
        position: new THREE.Vector3(
          curvePoints[2].x + 2,
          curvePoints[2].y,
          curvePoints[2].z
        ),
        title: 'What I Do',
        subtitle: `From wireframes to prototypes, responsive websites to dynamic web apps — I turn ideas into polished, user-centric designs.`
      },
      {
        cameraRailDist: -1,
        position: new THREE.Vector3(
          curvePoints[3].x - 3,
          curvePoints[3].y,
          curvePoints[3].z
        ),
        title: 'My Approach',
        subtitle: `Blending creativity and usability, I focus on clear user flows, accessibility, and design systems that scale beautifully.`
      },
      {
        cameraRailDist: 1.5,
        position: new THREE.Vector3(
          curvePoints[4].x + 3.5,
          curvePoints[4].y,
          curvePoints[4].z - 12
        ),
        title: 'Let’s Collaborate!',
        subtitle: `Whether it's a fresh product idea, brand refresh, or complex web platform — I’d love to bring your vision to life.`
      }
    ]
  }, [])

  const clouds = useMemo(
    () => [
      // Starting
      {
        position: new THREE.Vector3(-3.5, -3.2, -7)
      },
      {
        position: new THREE.Vector3(3.5, -4, -10)
      },
      {
        scale: new THREE.Vector3(4, 4, 4),
        position: new THREE.Vector3(-18, 0.2, -68),
        rotation: new THREE.Euler(-Math.PI / 5, Math.PI / 6, 0)
      },
      {
        scale: new THREE.Vector3(2.5, 2.5, 2.5),
        position: new THREE.Vector3(10, -1.2, -52)
      },
      // FIRST POINT
      {
        scale: new THREE.Vector3(4, 4, 4),
        position: new THREE.Vector3(
          curvePoints[1].x + 10,
          curvePoints[1].y - 4,
          curvePoints[1].z + 64
        )
      },
      {
        scale: new THREE.Vector3(3, 3, 3),
        position: new THREE.Vector3(
          curvePoints[1].x - 20,
          curvePoints[1].y + 4,
          curvePoints[1].z + 28
        ),
        rotation: new THREE.Euler(0, Math.PI / 7, 0)
      },
      {
        rotation: new THREE.Euler(0, Math.PI / 7, Math.PI / 5),
        scale: new THREE.Vector3(5, 5, 5),
        position: new THREE.Vector3(
          curvePoints[1].x - 13,
          curvePoints[1].y + 4,
          curvePoints[1].z - 62
        )
      },
      {
        rotation: new THREE.Euler(Math.PI / 2, Math.PI / 2, Math.PI / 3),
        scale: new THREE.Vector3(5, 5, 5),
        position: new THREE.Vector3(
          curvePoints[1].x + 54,
          curvePoints[1].y + 2,
          curvePoints[1].z - 82
        )
      },
      {
        scale: new THREE.Vector3(5, 5, 5),
        position: new THREE.Vector3(
          curvePoints[1].x + 8,
          curvePoints[1].y - 14,
          curvePoints[1].z - 22
        )
      },
      // SECOND POINT

      {
        scale: new THREE.Vector3(3, 3, 3),
        position: new THREE.Vector3(
          curvePoints[2].x + 6,
          curvePoints[2].y - 7,
          curvePoints[2].z + 50
        )
      },
      {
        scale: new THREE.Vector3(2, 2, 2),
        position: new THREE.Vector3(
          curvePoints[2].x - 2,
          curvePoints[2].y + 4,
          curvePoints[2].z - 26
        )
      },
      {
        scale: new THREE.Vector3(4, 4, 4),
        position: new THREE.Vector3(
          curvePoints[2].x + 12,
          curvePoints[2].y + 1,
          curvePoints[2].z - 86
        ),
        rotation: new THREE.Euler(Math.PI / 4, 0, Math.PI / 3)
      },
      // THIRD POINT
      {
        scale: new THREE.Vector3(3, 3, 3),
        position: new THREE.Vector3(
          curvePoints[3].x + 3,
          curvePoints[3].y - 10,
          curvePoints[3].z + 50
        )
      },
      {
        scale: new THREE.Vector3(3, 3, 3),
        position: new THREE.Vector3(
          curvePoints[3].x - 10,
          curvePoints[3].y,
          curvePoints[3].z + 30
        ),
        rotation: new THREE.Euler(Math.PI / 4, 0, Math.PI / 5)
      },
      {
        scale: new THREE.Vector3(4, 4, 4),
        position: new THREE.Vector3(
          curvePoints[3].x - 20,
          curvePoints[3].y - 5,
          curvePoints[3].z - 8
        ),
        rotation: new THREE.Euler(Math.PI, 0, Math.PI / 5)
      },
      {
        scale: new THREE.Vector3(5, 5, 5),
        position: new THREE.Vector3(
          curvePoints[3].x + 0,
          curvePoints[3].y - 5,
          curvePoints[3].z - 98
        ),
        rotation: new THREE.Euler(0, Math.PI / 3, 0)
      },
      // FOURTH POINT
      {
        scale: new THREE.Vector3(2, 2, 2),
        position: new THREE.Vector3(
          curvePoints[4].x + 3,
          curvePoints[4].y - 10,
          curvePoints[4].z + 2
        )
      },
      {
        scale: new THREE.Vector3(3, 3, 3),
        position: new THREE.Vector3(
          curvePoints[4].x + 24,
          curvePoints[4].y - 6,
          curvePoints[4].z - 42
        ),
        rotation: new THREE.Euler(Math.PI / 4, 0, Math.PI / 5)
      },
      {
        scale: new THREE.Vector3(3, 3, 3),
        position: new THREE.Vector3(
          curvePoints[4].x - 4,
          curvePoints[4].y + 9,
          curvePoints[4].z - 62
        ),
        rotation: new THREE.Euler(Math.PI / 3, 0, Math.PI / 3)
      },
      // FINAL
      {
        scale: new THREE.Vector3(3, 3, 3),
        position: new THREE.Vector3(
          curvePoints[7].x + 12,
          curvePoints[7].y - 5,
          curvePoints[7].z + 60
        ),
        rotation: new THREE.Euler(-Math.PI / 4, -Math.PI / 6, 0)
      },
      {
        scale: new THREE.Vector3(3, 3, 3),
        position: new THREE.Vector3(
          curvePoints[7].x - 12,
          curvePoints[7].y + 5,
          curvePoints[7].z + 120
        ),
        rotation: new THREE.Euler(Math.PI / 4, Math.PI / 6, 0)
      },
      {
        scale: new THREE.Vector3(4, 4, 4),
        position: new THREE.Vector3(
          curvePoints[7].x,
          curvePoints[7].y,
          curvePoints[7].z
        ),
        rotation: new THREE.Euler(0, 0, 0)
      }
    ],
    []
  )

  // Create a simple 2D shape and memoize it so it's created only when 'curve' changes
  const shape = useMemo(() => {
    // Create a new THREE.Shape instance, which represents a 2D path (outline)
    const shape = new THREE.Shape()

    // Move the drawing cursor to the starting point (0, -0.08)
    shape.moveTo(0, -0.08)

    // Draw a straight line from the current point to the new point (0, 0.08)
    shape.lineTo(0, 0.08)

    // This shape now just consists of a single straight vertical line from (0, -0.08) to (0, 0.08)

    return shape

    // The dependency array contains [curve], meaning:
    // This shape will only be recreated if the 'curve' object changes.
    // Useful if the shape depends on the curve in some way (e.g., rebuilding on curve change)
  }, [curve])

  const cameraRail = useRef()
  const cameraGroup = useRef()
  const scroll = useScroll()
  const lastScroll = useRef(0) // to slow down scroll speed when we are near to a text section
  const camera = useRef()
  const { play, setHasScroll, end, setEnd } = usePlay()

  useFrame((_state, delta) => {
    // if (window.innerWidth > window.innerHeight) {
    //   // LANDSCAPE
    //   camera.current.fov = 30
    //   camera.current.position.z = 5
    // } else {
    //   // PORTRAIT
    //   camera.current.fov = 80
    //   camera.current.position.z = 2
    // }

    if (lastScroll.current <= 0 && scroll.offset > 0) {
      setHasScroll(true)
    }

    if (play && !end && sceneOpacity.current < 1) {
      sceneOpacity.current = THREE.MathUtils.lerp(
        sceneOpacity.current,
        1,
        delta * 0.1
      )
    }

    if (end && sceneOpacity.current > 0) {
      sceneOpacity.current = THREE.MathUtils.lerp(
        sceneOpacity.current,
        0,
        delta
      )
    }

    lineMaterialRef.current.opacity = sceneOpacity.current

    if (end) {
      return
    }

    // Get the scroll offset value (clamped to ≥ 0)
    const scrollOffset = Math.max(0, scroll.offset)

    // Initialize friction (how fast camera follows scroll)
    let friction = 1

    // Track whether to reset cameraRail position back to center if no text section is nearby
    let resetCameraRail = true

    // Check each text section to see if the camera is close to it
    textSections.forEach(textSection => {
      // Distance from camera to text section
      const distance = textSection.position.distanceTo(
        cameraGroup.current.position
      )

      if (distance < FRICTION_DISTANCE) {
        // Within friction distance → slow camera response for effect
        friction = Math.max(distance / FRICTION_DISTANCE, 0.1)

        // Move cameraRail to offset sideways (based on textSection.cameraRailDist)
        const targetCameraRailPosition = new THREE.Vector3(
          (1 - distance / FRICTION_DISTANCE) * textSection.cameraRailDist,
          0,
          0
        )
        cameraRail.current.position.lerp(targetCameraRailPosition, delta)

        resetCameraRail = false
      }
    })

    if (resetCameraRail) {
      // If no text section is close, smoothly reset cameraRail back to center
      const targetCameraRailPosition = new THREE.Vector3(0, 0, 0)
      cameraRail.current.position.lerp(targetCameraRailPosition, delta)
    }

    // Smoothly interpolate scroll offset to create a lagging scroll effect
    let lerpedScrollOffset = THREE.MathUtils.lerp(
      lastScroll.current,
      scrollOffset,
      delta * friction
    )

    // Clamp lerpedScrollOffset between 0 and 1
    lerpedScrollOffset = Math.min(lerpedScrollOffset, 1)
    lerpedScrollOffset = Math.max(lerpedScrollOffset, 0)

    // Update last scroll value for next frame
    lastScroll.current = lerpedScrollOffset
    tl.current.seek(lerpedScrollOffset * tl.current.duration())

    // Compute position on the curve based on the scroll
    const curPoint = curve.getPoint(lerpedScrollOffset)

    // Move cameraGroup smoothly to the current curve point
    cameraGroup.current.position.lerp(curPoint, delta * 24)

    // Make camera look ahead: get a point further on the curve
    const lookAtPoint = curve.getPoint(
      Math.min(lerpedScrollOffset + CURVE_AHEAD_CAMERA, 1)
    )

    // Compute current camera view direction
    const currentLookAt = cameraGroup.current.getWorldDirection(
      new THREE.Vector3()
    )

    // Target direction vector: from curPoint to lookAtPoint, normalized
    const targetLookAt = new THREE.Vector3()
      .subVectors(curPoint, lookAtPoint)
      .normalize()

    // Smoothly interpolate between current look direction and target look direction
    const lookAt = currentLookAt.lerp(targetLookAt, delta * 24)

    // Make camera look toward the target direction
    cameraGroup.current.lookAt(cameraGroup.current.position.clone().add(lookAt))

    // --- Airplane rotation logic ---

    // Compute tangent (curve direction) slightly ahead on curve
    const tangent = curve.getTangent(lerpedScrollOffset + CURVE_AHEAD_AIRPLANE)

    // Create helper group to get world rotation
    const nonLerpLookAt = new Group()
    nonLerpLookAt.position.copy(curPoint)
    nonLerpLookAt.lookAt(nonLerpLookAt.position.clone().add(targetLookAt))

    // Adjust tangent by rotating around Y axis (accounting for curve twist)
    tangent.applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      -nonLerpLookAt.rotation.y
    )

    // Compute the angle of the tangent to determine airplane tilt
    let angle = Math.atan2(-tangent.z, tangent.x)

    // Adjust angle so airplane points forward
    angle = -Math.PI / 2 + angle

    // Convert angle from radians to degrees for easier control
    let angleDegrees = (angle * 180) / Math.PI

    // Make roll stronger by multiplying
    angleDegrees *= 2.4

    // Limit airplane roll angle to avoid extreme tilts
    if (angleDegrees < 0) {
      angleDegrees = Math.max(angleDegrees, -AIRPLANE_MAX_ANGLE)
    }
    if (angleDegrees > 0) {
      angleDegrees = Math.min(angleDegrees, AIRPLANE_MAX_ANGLE)
    }

    // Convert limited angle back to radians
    angle = (angleDegrees * Math.PI) / 180

    // Compute target airplane rotation as quaternion (only rolling around Z)
    const targetAirplaneQuaternion = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        airplane.current.rotation.x, // keep current X rotation
        airplane.current.rotation.y, // keep current Y rotation
        angle // apply new Z rotation (roll)
      )
    )

    // Smoothly rotate airplane toward target roll using slerp
    airplane.current.quaternion.slerp(targetAirplaneQuaternion, delta * 2)
  })

  const airplane = useRef()

  const tl = useRef()
  const backgroundColors = useRef({
    colorA: '#3535cc',
    colorB: '#abaadd'
  })

  const planeInTL = useRef()
  const planeOutTl = useRef();

  useLayoutEffect(() => {
    tl.current = gsap.timeline()

    tl.current.to(backgroundColors.current, {
      duration: 1,
      colorA: '#6f35cc',
      colorB: '#ffad30'
    })
    tl.current.to(backgroundColors.current, {
      duration: 1,
      colorA: '#424242',
      colorB: '#ffcc00'
    })
    tl.current.to(backgroundColors.current, {
      duration: 1,
      colorA: '#81318b',
      colorB: '#55ab8f'
    })

    // this will run defaultly so we have to make this default function pause, and animate this on scroll
    tl.current.pause()

    planeInTL.current = gsap.timeline()
    planeInTL.current.pause()
    planeInTL.current.from(airplane.current.position, {
      duration: 3,
      z: 5,
      y: -2
    })

    planeOutTl.current = gsap.timeline()
    planeOutTl.current.pause()

    planeOutTl.current.to(
      airplane.current.position,
      {
        duration: 10,
        z: -250,
        y: 10
      },
      0
    )
    planeOutTl.current.to(
      cameraRail.current.position,
      {
        duration: 8,
        y: 12
      },
      0
    )
    planeOutTl.current.to(airplane.current.position, {
      duration: 1,
      z: -1000
    })
  }, [])

  useEffect(() => {
    if (play) {
      planeInTL.current.play()
    }
  },[play])

  return (
    <>
      <directionalLight position={[0, 3, 1]} intensity={0.1} />
      {/* <OrbitControls enableZoom={false} /> */}
      {/* <OrbitControls /> */}
      <group ref={cameraGroup}>
        <Background backgroundColors={backgroundColors} />
        <group ref={cameraRail}>
          <PerspectiveCamera position={[0, 0, 5]} fov={[30]} makeDefault />
        </group>
        <group ref={airplane}>
          <Float floatIntensity={1} speed={1.5} rotationIntensity={0.5}>
            <Airplane
              rotation-y={Math.PI / 2}
              scale={[0.2, 0.2, 0.2]}
              position-y={0.1}
            />
          </Float>
        </group>
      </group>

      {/* Text */}
      {textSections.map((textSection, index) => (
        <TextSection {...textSection} key={index} />
      ))}

      {/* {textSections.map((textSection, index) => {
        <TextSection {...textSection} key={index} />
      })} */}

      {/* Line */}
      <group position-y={-2}>
        {/* <Line
          points={linePoints}
          color={'white'}
          opacity={0.7}
          transparent
          lineWidth={16}
        /> */}
        <mesh>
          <extrudeGeometry
            args={[
              shape,
              {
                steps: LINE_NB_POINTS,
                bevelEnabled: false,
                extrudePath: curve
              }
            ]}
          />
          <meshStandardMaterial
            color={'white'}
            ref={lineMaterialRef}
            transparent
            envMapIntensity={2}
            onBeforeCompile={fadeOnBeforeCompile}
          />
        </mesh>
      </group>
      {/* <group position-y={-0.5}>
        <Line
          points={linePoints}
          color={'white'}
          opacity={0.7}
          transparent
          lineWidth={16}
        />
        <mesh>
          <tubeGeometry args={[curve1, 100, 0.1, 8, false]} />
          <meshStandardMaterial
            color={'white'}
            opacity={0.7}
            transparent
            side={THREE.DoubleSide}
          />
        </mesh>
      </group> */}
      {/* for creating tube like path insted of a plane path */}

      {/* CLOUDS */}

      {clouds.map((cloud, index) => (
        <Cloud sceneOpacity={sceneOpacity} {...cloud} key={index} />
      ))}
    </>
  )
}
