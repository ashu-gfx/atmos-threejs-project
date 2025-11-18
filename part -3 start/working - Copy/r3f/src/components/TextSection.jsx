import React from 'react'
import { Text } from "@react-three/drei";
import { fadeOnBeforeCompileFlat } from "../utils/fadeMaterial";

export const TextSection = ({ title, subtitle, ...props }) => {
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
            color={"white"}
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
      </group>
  )
}
