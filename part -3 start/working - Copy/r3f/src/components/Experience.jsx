import {
  Float,
  OrbitControls,
  Line,
  PerspectiveCamera,
  useScroll,
  Text
} from '@react-three/drei'
import React from 'react';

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
        subtitle: `I'm a UI/UX Product Designer and Web Developer crafting seamless digital experiences and elegant interfaces.`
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

  useFrame((_state, delta) => {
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
  }, [])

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
        <Cloud {...cloud} key={index} />
      ))}
    </>
  )
}
