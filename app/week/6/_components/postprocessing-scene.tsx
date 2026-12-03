"use client"

import { cn } from "@/lib/utils"
import {
  GradientTexture,
  OrbitControls,
  OrthographicCamera,
} from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { Bloom, EffectComposer, Noise } from "@react-three/postprocessing"
import { folder, LevaPanel, useControls, useCreateStore } from "leva"
import * as THREE from "three"

const WIDTH = 1.6
const HEIGHT = WIDTH * 1.618
const LIGHT_HEIGHT = HEIGHT * 2.5
const SPACING = 3.5
const DOOR_COLORS = ["#ff0000", "#00ff00", "#0000ff"]

// The Week 1 door, minus the hover, in a row. Bloom measures perceived
// brightness, where pure green reads ~0.72, red ~0.21 and blue ~0.07, so as the
// threshold rises the doors stop glowing one at a time: blue, red, then green.
function Door({ color, index }: { color: string; index: number }) {
  const x = (index - (DOOR_COLORS.length - 1) / 2) * SPACING

  return (
    <group position={[x, -HEIGHT * 0.5, 0]}>
      <mesh position={[0, HEIGHT * 0.5, 0]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[WIDTH, HEIGHT]} />
        <meshBasicMaterial color={color} side={THREE.DoubleSide} />
      </mesh>

      <mesh
        position={[0, 0, -LIGHT_HEIGHT * 0.5]}
        rotation={[Math.PI * 0.5, Math.PI, 0]}
      >
        <planeGeometry args={[WIDTH, LIGHT_HEIGHT]} />
        <meshBasicMaterial
          color={color}
          side={THREE.DoubleSide}
          transparent
          opacity={0.5}
        >
          {/* alphaMap, not map: GradientTexture parses colors through
              THREE.Color, which strips alpha */}
          <GradientTexture
            attach="alphaMap"
            stops={[0, 1]}
            colors={["white", "black"]}
            size={1024}
          />
        </meshBasicMaterial>
      </mesh>
    </group>
  )
}

export function PostprocessingScene({ className }: { className?: string }) {
  // A scoped store keeps the leva panel inside this demo instead of floating
  // fixed on the page. Setting an effect's strength to 0 turns it off.
  const store = useCreateStore()
  const { intensity, luminanceThreshold, opacity } = useControls(
    {
      bloom: folder({
        intensity: { value: 1, min: 0, max: 5, step: 0.1 },
        luminanceThreshold: { value: 0.05, min: 0, max: 1, step: 0.01 },
      }),
      noise: folder({
        opacity: { value: 0.1, min: 0, max: 1, step: 0.01 },
      }),
    },
    { store }
  )

  return (
    <div
      className={cn(
        "relative aspect-video w-full overflow-hidden rounded-lg border",
        className
      )}
    >
      <Canvas flat>
        <OrthographicCamera
          makeDefault
          position={[3, 5, -5]}
          zoom={30}
          near={-100}
          far={100}
        />

        <color attach="background" args={["#111111"]} />

        {DOOR_COLORS.map((color, i) => (
          <Door key={color} color={color} index={i} />
        ))}

        <EffectComposer>
          <Bloom
            luminanceThreshold={luminanceThreshold}
            intensity={intensity}
            mipmapBlur
          />
          <Noise opacity={opacity} />
        </EffectComposer>

        <OrbitControls
          minPolarAngle={Math.PI * 0.5 * 0.75}
          maxPolarAngle={Math.PI * 0.5 * 0.75}
          enableDamping
          dampingFactor={0.05}
          rotateSpeed={0.5}
          enablePan={false}
          enableZoom={false}
        />
      </Canvas>

      <div className="absolute top-3 right-3 w-64">
        <LevaPanel
          store={store}
          fill
          collapsed
          titleBar={{ drag: true, title: "Controls", filter: false }}
        />
      </div>
    </div>
  )
}
