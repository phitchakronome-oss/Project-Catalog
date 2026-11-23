<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'

const props = withDefaults(
  defineProps<{
    variant?: 'hero' | 'ambient'
  }>(),
  {
    variant: 'hero'
  }
)

const containerRef = ref<HTMLDivElement | null>(null)

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let animationFrameId: number | null = null

// Mouse & Scroll interactive targets
let targetMouseX = 0
let targetMouseY = 0
let currentMouseX = 0
let currentMouseY = 0
let scrollOffset = 0

const handlePointerMove = (e: MouseEvent) => {
  if (!import.meta.client) return
  targetMouseX = (e.clientX / window.innerWidth) * 2 - 1
  targetMouseY = -(e.clientY / window.innerHeight) * 2 + 1
}

const handleScroll = () => {
  if (!import.meta.client) return
  scrollOffset = window.scrollY || 0
}

const handleResize = () => {
  if (!containerRef.value || !renderer || !camera) return
  const width = containerRef.value.clientWidth || window.innerWidth
  const height = containerRef.value.clientHeight || window.innerHeight
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

onMounted(() => {
  if (!import.meta.client || !containerRef.value) return

  const width = containerRef.value.clientWidth || window.innerWidth
  const height = containerRef.value.clientHeight || window.innerHeight

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000)
  camera.position.z = props.variant === 'hero' ? 32 : 42

  renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  containerRef.value.appendChild(renderer.domElement)

  // Main Quantum Group
  const rootGroup = new THREE.Group()
  scene.add(rootGroup)

  // 1. Particle Constellation Field (Purple & Gold Quantum Dust)
  const particleCount = props.variant === 'hero' ? 420 : 220
  const positions = new Float32Array(particleCount * 3)
  const colors = new Float32Array(particleCount * 3)
  const velocities: { x: number; y: number; z: number }[] = []

  const goldColor = new THREE.Color('#F59E0B')
  const brightGold = new THREE.Color('#FDE047')
  const violetColor = new THREE.Color('#8B5CF6')
  const deepPurple = new THREE.Color('#C084FC')

  const spread = props.variant === 'hero' ? 58 : 75

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * spread
    positions[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.7
    positions[i * 3 + 2] = (Math.random() - 0.5) * 35

    velocities.push({
      x: (Math.random() - 0.5) * 0.018,
      y: (Math.random() - 0.5) * 0.018,
      z: (Math.random() - 0.5) * 0.012
    })

    const rand = Math.random()
    const c =
      rand > 0.72
        ? brightGold
        : rand > 0.45
          ? goldColor
          : rand > 0.2
            ? deepPurple
            : violetColor

    colors[i * 3] = c.r
    colors[i * 3 + 1] = c.g
    colors[i * 3 + 2] = c.b
  }

  const particleGeo = new THREE.BufferGeometry()
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  const particleMat = new THREE.PointsMaterial({
    size: props.variant === 'hero' ? 0.42 : 0.34,
    vertexColors: true,
    transparent: true,
    opacity: props.variant === 'hero' ? 0.88 : 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })

  const particleSystem = new THREE.Points(particleGeo, particleMat)
  rootGroup.add(particleSystem)

  // 2. Hero-exclusive 3D Atomic Core, Quantum Orbital Rings & Molecular Lattice
  let atomCore: THREE.Mesh | null = null
  let outerWireframe: THREE.Mesh | null = null
  const orbitalRings: THREE.Mesh[] = []
  let connectionLines: THREE.LineSegments | null = null
  let linePositions: Float32Array | null = null

  if (props.variant === 'hero') {
    // Glowing Icosahedron Science Core
    const coreGeo = new THREE.IcosahedronGeometry(3.8, 1)
    const coreMat = new THREE.MeshBasicMaterial({
      color: '#F59E0B',
      wireframe: true,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending
    })
    atomCore = new THREE.Mesh(coreGeo, coreMat)
    rootGroup.add(atomCore)

    // Outer Quantum Geodesic Shell
    const shellGeo = new THREE.IcosahedronGeometry(8.5, 2)
    const shellMat = new THREE.MeshBasicMaterial({
      color: '#8B5CF6',
      wireframe: true,
      transparent: true,
      opacity: 0.11,
      blending: THREE.AdditiveBlending
    })
    outerWireframe = new THREE.Mesh(shellGeo, shellMat)
    rootGroup.add(outerWireframe)

    // 3 Intersecting Atomic Orbital Rings (Science Symbol)
    const ringConfigs = [
      { radius: 11.5, tube: 0.045, color: '#F59E0B', rx: Math.PI / 3, ry: Math.PI / 6, opacity: 0.38 },
      { radius: 13.5, tube: 0.04, color: '#A855F7', rx: -Math.PI / 3, ry: -Math.PI / 5, opacity: 0.32 },
      { radius: 15.8, tube: 0.035, color: '#FDE047', rx: Math.PI / 2.2, ry: 0, opacity: 0.22 }
    ]

    ringConfigs.forEach((cfg) => {
      const rGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 120)
      const rMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
        blending: THREE.AdditiveBlending
      })
      const ring = new THREE.Mesh(rGeo, rMat)
      ring.rotation.x = cfg.rx
      ring.rotation.y = cfg.ry
      rootGroup.add(ring)
      orbitalRings.push(ring)
    })

    // Dynamic Molecular/Neural Synaptic Connections between nearby particles
    const maxLines = 180
    linePositions = new Float32Array(maxLines * 6)
    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3))
    const lineMat = new THREE.LineBasicMaterial({
      color: '#A855F7',
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending
    })
    connectionLines = new THREE.LineSegments(lineGeo, lineMat)
    rootGroup.add(connectionLines)
  }

  window.addEventListener('mousemove', handlePointerMove, { passive: true })
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleResize, { passive: true })

  let clock = 0

  const animate = () => {
    animationFrameId = requestAnimationFrame(animate)
    clock += 0.008

    // Smooth lerp towards cursor
    currentMouseX += (targetMouseX - currentMouseX) * 0.05
    currentMouseY += (targetMouseY - currentMouseY) * 0.05

    // Rotate entire quantum system with mouse parallax + scroll
    rootGroup.rotation.y = clock * 0.18 + currentMouseX * 0.45
    rootGroup.rotation.x = currentMouseY * 0.32 + scrollOffset * 0.0004

    // Update particle drift
    const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute
    const arr = posAttr.array as Float32Array
    const halfSpread = spread * 0.5

    for (let i = 0; i < particleCount; i++) {
      const ix = i * 3
      arr[ix] += velocities[i].x
      arr[ix + 1] += velocities[i].y
      arr[ix + 2] += velocities[i].z

      if (arr[ix] > halfSpread) arr[ix] = -halfSpread
      if (arr[ix] < -halfSpread) arr[ix] = halfSpread
      if (arr[ix + 1] > halfSpread * 0.7) arr[ix + 1] = -halfSpread * 0.7
      if (arr[ix + 1] < -halfSpread * 0.7) arr[ix + 1] = halfSpread * 0.7
    }
    posAttr.needsUpdate = true

    if (props.variant === 'hero') {
      if (atomCore) {
        atomCore.rotation.x = clock * 0.9
        atomCore.rotation.y = clock * 1.2
        const pulse = 1 + Math.sin(clock * 2.5) * 0.08
        atomCore.scale.set(pulse, pulse, pulse)
      }
      if (outerWireframe) {
        outerWireframe.rotation.x = -clock * 0.35
        outerWireframe.rotation.z = clock * 0.45
      }
      orbitalRings.forEach((ring, idx) => {
        ring.rotation.z += 0.006 * (idx % 2 === 0 ? 1 : -1)
        ring.rotation.x += 0.003 * (idx + 1)
      })

      // Update molecular connection lines for first 75 nodes
      if (connectionLines && linePositions) {
        let lineIdx = 0
        const maxLines = linePositions.length / 6
        const subset = Math.min(particleCount, 75)
        for (let i = 0; i < subset && lineIdx < maxLines; i++) {
          for (let j = i + 1; j < subset && lineIdx < maxLines; j++) {
            const dx = arr[i * 3] - arr[j * 3]
            const dy = arr[i * 3 + 1] - arr[j * 3 + 1]
            const dz = arr[i * 3 + 2] - arr[j * 3 + 2]
            const distSq = dx * dx + dy * dy + dz * dz
            if (distSq < 42) {
              const base = lineIdx * 6
              linePositions[base] = arr[i * 3]
              linePositions[base + 1] = arr[i * 3 + 1]
              linePositions[base + 2] = arr[i * 3 + 2]
              linePositions[base + 3] = arr[j * 3]
              linePositions[base + 4] = arr[j * 3 + 1]
              linePositions[base + 5] = arr[j * 3 + 2]
              lineIdx++
            }
          }
        }
        // Zero out unused lines
        for (let k = lineIdx * 6; k < linePositions.length; k++) {
          linePositions[k] = 0
        }
        const lineAttr = connectionLines.geometry.getAttribute('position') as THREE.BufferAttribute
        lineAttr.needsUpdate = true
      }
    }

    if (renderer && scene && camera) {
      renderer.render(scene, camera)
    }
  }

  animate()
})

onUnmounted(() => {
  if (import.meta.client) {
    window.removeEventListener('mousemove', handlePointerMove)
    window.removeEventListener('scroll', handleScroll)
    window.removeEventListener('resize', handleResize)
  }
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId)
  }
  if (renderer) {
    renderer.dispose()
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement)
    }
  }
  scene = null
  camera = null
  renderer = null
})
</script>

<template>
  <div
    ref="containerRef"
    class="pointer-events-none select-none overflow-hidden"
    aria-hidden="true"
  />
</template>
