import React from 'react'
import { Text } from '@react-three/drei'
import { fadeOnBeforeCompileFlat } from '../utils/fadeMaterial'
import { Image } from '@react-three/drei'

export const TextSection = ({ title, subtitle, imageUrl, ...props }) => {
  return (
    <group {...props}>
      {!!title && (
        <Text
          color='white'
          anchorX={'left'}
          anchorY='bottom'
          fontSize={0.52}
          maxWidth={3}
          lineHeight={1}
          font={'./fonts/DMSerifDisplay-Italic.ttf'}

          // for any case font not work refer to video
        >
          {title}
          <meshStandardMaterial
            color={'white'}
            onBeforeCompile={fadeOnBeforeCompileFlat}
          />
        </Text>
      )}

      <Text
        color='white'
        anchorX={'left'}
        anchorY='top'
        //   position-y={-0.66}
        fontSize={0.16}
        maxWidth={3}
        font={'./fonts/DMSerifDisplay-Italic.ttf'}

        // for any case font not work refer to video
      >
        {subtitle}
      </Text>

      {/* {!!imageUrl && (
        <Image
          url={imageUrl}
          anchorX={'left'}
          anchorY='top'
          scale={[1, 1, 1]} // adjust size as needed
          position={[-0.5, 0.5, 0]} // position relative to the text
        />
      )} */}
    </group>
  )
}
