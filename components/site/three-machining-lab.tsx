'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { labLines, labParts, labStages } from '@/lib/engineering-reference'
import { resolveSiteTypographyStyle } from './site-typography'
import { useQuote } from './quote-context'
import { SectionHeading } from './section-heading'
import { cn } from '@/lib/utils'

type Mats = ReturnType<typeof makeMaterials>
type Runtime = {
  setPart: (id: string) => void
  setLine: (id: string) => void
  setStage: (n: number) => void
  setPlaying: (b: boolean) => void
  reset: () => void
}

const STAGE_SECONDS = 3.6
const LINE_PAINT: Record<string, number> = { italy: 0xe8ece9, textile: 0x8d949b, custom: 0x23272c }

function makeMaterials() {
  return {
    steel: new THREE.MeshStandardMaterial({ color: 0xc3c9ce, metalness: 0.85, roughness: 0.6 }),
    ground: new THREE.MeshStandardMaterial({ color: 0xe1e5e8, metalness: 0.95, roughness: 0.15 }),
    paint: new THREE.MeshStandardMaterial({ color: 0xe8ece9, metalness: 0.1, roughness: 0.55 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x2a2e33, metalness: 0.4, roughness: 0.55 }),
    liner: new THREE.MeshStandardMaterial({ color: 0x3a3f45, metalness: 0.6, roughness: 0.5, side: THREE.BackSide }),
    shank: new THREE.MeshStandardMaterial({ color: 0x22272e, metalness: 0.72, roughness: 0.34 }),
    spindle: new THREE.MeshStandardMaterial({ color: 0xd6dce2, metalness: 0.92, roughness: 0.18 }),
    carbide: new THREE.MeshStandardMaterial({ color: 0xc99c42, metalness: 0.86, roughness: 0.24 }),
    grit: new THREE.MeshStandardMaterial({ color: 0xd0d7de, metalness: 0.12, roughness: 0.82 }),
    accent: new THREE.MeshStandardMaterial({ color: 0x4f8a00, emissive: 0x4f8a00, emissiveIntensity: 0.3, roughness: 0.35 }),
    contact: new THREE.MeshBasicMaterial({ color: 0x6ec200, transparent: true, opacity: 0.65, side: THREE.DoubleSide }),
    scan: new THREE.MeshBasicMaterial({ color: 0x3f7600, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }),
  }
}

const cyl = (r: number, h: number, m: THREE.Material, seg = 48) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m)
const box = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
const torus = (R: number, r: number, m: THREE.Material) => new THREE.Mesh(new THREE.TorusGeometry(R, r, 16, 64), m)

function place<T extends THREE.Object3D>(g: THREE.Group, o: T, x: number, y: number, z: number): T {
  o.position.set(x, y, z)
  o.traverse((c) => {
    if (c instanceof THREE.Mesh) {
      c.castShadow = true
      c.receiveShadow = true
    }
  })
  g.add(o)
  return o
}

function buildFeeder(m: Mats) {
  const g = new THREE.Group()
  place(g, box(1.5, 0.18, 1.1, m.paint), 0, 0.09, 0)
  place(g, box(0.8, 0.55, 0.6, m.paint), 0, 0.45, 0)
  for (const x of [-0.6, 0.6]) for (const z of [-0.4, 0.4]) place(g, cyl(0.055, 0.06, m.dark, 16), x, 0.21, z)
  place(g, cyl(0.14, 2.2, m.steel), 0, 1.65, 0)
  place(g, cyl(0.22, 0.35, m.paint), 0, 2.85, 0)
  place(g, box(0.85, 0.5, 0.5, m.paint), 0, 3.15, 0)
  const arm = place(g, cyl(0.16, 2.6, m.steel), -1.3, 3.15, 0)
  arm.rotation.z = Math.PI / 2
  place(g, box(2.4, 0.04, 0.1, m.dark), -1.3, 2.97, 0)
  place(g, cyl(0.2, 0.42, m.paint), 0.6, 3.15, 0)
  place(g, box(0.9, 0.18, 0.3, m.dark), 1.05, 2.92, 0)
  const ring = place(g, torus(0.22, 0.07, m.dark), 1.55, 2.92, 0)
  ring.rotation.x = Math.PI / 2
  const handle = place(g, cyl(0.025, 0.7, m.steel, 12), 0.2, 3.5, 0.3)
  handle.rotation.x = Math.PI / 2
  const topWheel = place(g, torus(0.4, 0.05, m.dark), 0, 3.62, 0)
  topWheel.rotation.x = Math.PI / 2
  place(g, cyl(0.1, 0.14, m.dark, 24), 0, 3.5, 0)
  place(g, box(0.8, 0.05, 0.08, m.dark), 0, 3.62, 0)
  place(g, torus(0.35, 0.045, m.dark), 0, 2.15, 0.42)
  place(g, cyl(0.09, 0.1, m.dark, 24), 0, 2.15, 0.42).rotation.x = Math.PI / 2
  return g
}

function buildShaft(m: Mats) {
  const g = new THREE.Group()
  const radii = [0.3, 0.45, 0.6, 0.45, 0.33]
  const lengths = [0.7, 0.6, 1.1, 0.6, 0.9]
  const total = lengths.reduce((a, b) => a + b, 0)
  let x = -total / 2
  radii.forEach((r, i) => {
    const mesh = place(g, cyl(r, lengths[i], i === 0 || i === 3 ? m.ground : m.steel), x + lengths[i] / 2, 0.6, 0)
    mesh.rotation.z = Math.PI / 2
    x += lengths[i]
  })
  const gearX = -total / 2 + lengths[0] + lengths[1] + lengths[2] / 2
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2
    const tooth = place(g, box(0.5, 0.1, 0.1, m.steel), gearX, 0.6 + Math.cos(a) * 0.62, Math.sin(a) * 0.62)
    tooth.rotation.x = -a
  }
  place(g, box(0.5, 0.06, 0.14, m.dark), total / 2 - 0.5, 0.6 + 0.33, 0)
  const groove = place(g, torus(0.46, 0.025, m.dark), -total / 2 + lengths[0] + 0.02, 0.6, 0)
  groove.rotation.y = Math.PI / 2
  return g
}

function buildHousing(m: Mats) {
  const g = new THREE.Group()
  const s = new THREE.Shape()
  s.moveTo(-1, -0.75)
  s.lineTo(1, -0.75)
  s.lineTo(1, 0.75)
  s.lineTo(-1, 0.75)
  s.closePath()
  const hole = new THREE.Path()
  hole.absarc(0, 0.1, 0.45, 0, Math.PI * 2, true)
  s.holes.push(hole)
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 48 })
  geo.translate(0, 0, -0.5)
  const baseY = 0.2
  place(g, box(2.4, 0.2, 1.5, m.paint), 0, 0.1, 0)
  place(g, new THREE.Mesh(geo, m.paint), 0, baseY + 0.75, 0)
  for (const x of [-1.05, 1.05]) for (const z of [-0.55, 0.55]) place(g, cyl(0.06, 0.04, m.dark, 16), x, 0.21, z)
  for (const x of [-0.75, 0.75]) for (const y of [-0.45, 0.6]) {
    place(g, cyl(0.16, 0.12, m.ground, 32), x, baseY + 0.75 + y, 0.58).rotation.x = Math.PI / 2
    place(g, cyl(0.06, 0.13, m.dark, 16), x, baseY + 0.75 + y, 0.58).rotation.x = Math.PI / 2
  }
  const seat = place(g, torus(0.45, 0.04, m.ground), 0, baseY + 0.85, 0.54)
  seat.rotation.z = 0
  place(g, new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1, 48, 1, true), m.liner), 0, baseY + 0.85, 0).rotation.x = Math.PI / 2
  return g
}

function buildTurningTool(m: Mats) {
  // CNC External Turning Toolholder (CNMG-style): cutting nose at local (0, 0, 0), shank extending toward +Z
  const g = new THREE.Group()

  // Diamond TiN-coated carbide insert (80-degree rhombic CNMG profile)
  const insShape = new THREE.Shape()
  insShape.moveTo(0, 0)
  insShape.lineTo(0.14, 0.16)
  insShape.lineTo(0, 0.32)
  insShape.lineTo(-0.14, 0.16)
  insShape.closePath()
  const insGeo = new THREE.ExtrudeGeometry(insShape, {
    depth: 0.065,
    bevelEnabled: true,
    bevelSize: 0.008,
    bevelThickness: 0.008,
    bevelSegments: 2,
  })
  insGeo.rotateX(Math.PI / 2)
  const insertMesh = place(g, new THREE.Mesh(insGeo, m.carbide), 0, 0.036, 0.01)
  insertMesh.rotation.y = 0

  // Central Torx locking pin & shim under insert
  place(g, cyl(0.032, 0.08, m.dark, 16), 0, 0.01, 0.17)
  place(g, box(0.24, 0.06, 0.24, m.dark), 0, -0.055, 0.2).rotation.y = Math.PI / 4

  // Chamfered steel toolhead neck
  place(g, box(0.24, 0.22, 0.34, m.shank), 0, -0.04, 0.36)
  // Top clamp finger holding insert
  place(g, box(0.11, 0.055, 0.22, m.spindle), 0, 0.085, 0.28)
  place(g, cyl(0.038, 0.05, m.dark, 6), 0, 0.125, 0.34)

  // Square hardened steel tool shank
  place(g, box(0.26, 0.26, 1.05, m.shank), 0, -0.02, 0.98)
  // Subtle brand-green precision index band
  place(g, box(0.272, 0.272, 0.04, m.accent), 0, -0.02, 1.18)

  // Turret mounting block + 2 hex clamp bolts
  place(g, box(0.42, 0.42, 0.44, m.dark), 0, 0.02, 1.56)
  for (const zOff of [1.45, 1.66]) {
    place(g, cyl(0.052, 0.06, m.spindle, 6), 0, 0.26, zOff)
  }

  // Subtle green contact focus ring right at cutting tip
  const tipGlow = new THREE.Mesh(new THREE.RingGeometry(0.028, 0.055, 24), m.contact)
  tipGlow.position.set(0, 0.005, -0.01)
  tipGlow.rotation.x = Math.PI / 2
  g.add(tipGlow)

  return { group: g, tipGlow }
}

function buildMillingTool(m: Mats) {
  // BT40 Vertical CNC Milling Spindle + ER32 Collet + 4-Flute Helical Carbide End Mill
  // Cutting tip sits at local y = 0, spindle extends toward +Y
  const g = new THREE.Group()
  const rotor = new THREE.Group()

  // Solid carbide end-mill core & chamfered cutting bottom
  place(rotor, cyl(0.078, 0.62, m.shank, 24), 0, 0.33, 0)
  place(rotor, new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.06, 24), m.carbide), 0, 0.03, 0)

  // 4 helical cutting flutes wrapping around the end-mill shank
  for (let f = 0; f < 4; f++) {
    const startAngle = (f / 4) * Math.PI * 2
    const pts: THREE.Vector3[] = []
    const steps = 18
    for (let s = 0; s <= steps; s++) {
      const frac = s / steps
      const ang = startAngle + frac * Math.PI * 1.6
      pts.push(new THREE.Vector3(Math.cos(ang) * 0.088, 0.03 + frac * 0.52, Math.sin(ang) * 0.088))
    }
    const fluteGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.022, 6, false)
    place(rotor, new THREE.Mesh(fluteGeo, m.spindle), 0, 0, 0)
  }

  // Smooth upper cutter shank entering ER collet
  place(rotor, cyl(0.092, 0.22, m.spindle, 24), 0, 0.66, 0)
  // ER32 hexagonal collet clamping nut
  place(rotor, new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.165, 0.22, 6), m.shank), 0, 0.84, 0)
  // Tapered toolholder body
  place(rotor, new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.175, 0.22, 32), m.spindle), 0, 1.05, 0)
  // BT40 V-groove ATC toolchanger flange
  place(rotor, cyl(0.31, 0.08, m.spindle, 36), 0, 1.19, 0)
  place(rotor, cyl(0.255, 0.06, m.dark, 36), 0, 1.255, 0)
  place(rotor, cyl(0.31, 0.07, m.spindle, 36), 0, 1.315, 0)
  g.add(rotor)

  // Non-rotating spindle nose housing + fine brand-green collar ring
  place(g, cyl(0.35, 0.22, m.shank, 36), 0, 1.46, 0)
  place(g, cyl(0.358, 0.03, m.accent, 36), 0, 1.375, 0)

  // Subtle green contact focus ring at cutting end
  const tipGlow = new THREE.Mesh(new THREE.RingGeometry(0.065, 0.11, 24), m.contact)
  tipGlow.position.set(0, 0.005, 0)
  tipGlow.rotation.x = Math.PI / 2
  g.add(tipGlow)

  return { group: g, rotor, tipGlow }
}

function buildGrindingWheel(m: Mats) {
  // Precision Cylindrical Grinding Wheel Assembly (LIZZINI style):
  // Wheel rotates around local X axis (parallel to shaft), outer perimeter contacts workpiece along -Z
  const g = new THREE.Group()
  const rotor = new THREE.Group()

  // Vitrified alumina abrasive grinding wheel (radius 0.50, width 0.20)
  const wheelMain = place(rotor, cyl(0.5, 0.2, m.grit, 56), 0, 0, 0)
  wheelMain.rotation.z = Math.PI / 2
  // Subtle recessed wheel side faces
  for (const xSide of [-0.102, 0.102]) {
    const ring = place(rotor, new THREE.Mesh(new THREE.RingGeometry(0.23, 0.46, 48), m.steel), xSide, 0, 0)
    ring.rotation.y = xSide > 0 ? Math.PI / 2 : -Math.PI / 2
  }
  // Stepped dark steel clamping flange hub + 6 stainless bolts
  const hub = place(rotor, cyl(0.23, 0.25, m.shank, 32), 0, 0, 0)
  hub.rotation.z = Math.PI / 2
  const arbor = place(rotor, cyl(0.11, 0.46, m.spindle, 24), 0.1, 0, 0)
  arbor.rotation.z = Math.PI / 2
  const lockNut = place(rotor, new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 6), m.dark), -0.15, 0, 0)
  lockNut.rotation.z = Math.PI / 2
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const bolt = place(rotor, cyl(0.022, 0.27, m.spindle, 12), 0, Math.cos(a) * 0.165, Math.sin(a) * 0.165)
    bolt.rotation.z = Math.PI / 2
  }
  g.add(rotor)

  // Upper-rear protective wheel guard hood (leaves front-bottom cutting edge & wheel face cleanly visible)
  const guardGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.26, 36, 1, true, -Math.PI * 0.15, Math.PI * 0.75)
  guardGeo.rotateZ(Math.PI / 2)
  const guard = place(g, new THREE.Mesh(guardGeo, m.shank), 0, 0, 0)
  guard.material = m.shank.clone()
  guard.material.side = THREE.DoubleSide
  // Fine brand-green stripe on top guard ridge
  const guardTrimGeo = new THREE.CylinderGeometry(0.568, 0.568, 0.036, 32, 1, true, -Math.PI * 0.12, Math.PI * 0.7)
  guardTrimGeo.rotateZ(Math.PI / 2)
  const guardTrim = place(g, new THREE.Mesh(guardTrimGeo, m.accent), 0, 0, 0)
  guardTrim.material = m.accent.clone()
  guardTrim.material.side = THREE.DoubleSide

  // Precision grinding head support arm & hub saddle extending toward +Z
  place(g, cyl(0.145, 0.14, m.dark, 24), 0.17, 0, 0).rotation.z = Math.PI / 2
  place(g, box(0.18, 0.22, 0.68, m.dark), 0.17, 0.02, 0.36)

  // Subtle green contact line right where wheel rim touches workpiece (-Z edge)
  const contactLine = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.035), m.contact)
  contactLine.position.set(0, 0, -0.51)
  g.add(contactLine)

  return { group: g, rotor, contactLine, extraMats: [guard.material, guardTrim.material] }
}

function tri(t: number) {
  return t < 0.5 ? t * 2 : (1 - t) * 2
}

function disposeObject(o: THREE.Object3D) {
  o.traverse((c) => {
    if (c instanceof THREE.Mesh) c.geometry.dispose()
  })
}

export function ThreeMachiningLab({
  heading = 'Walk a part through the shop floor',
  subtitle = 'Choose an application line and a workpiece, then follow it from turning to sample-matched inspection. Drag the model to orbit.',
  stageStyles,
}: {
  heading?: string
  subtitle?: string
  stageStyles?: unknown
} = {}) {
  const { setSpecDraft } = useQuote()
  const [partIdx, setPartIdx] = useState(0)
  const [lineIdx, setLineIdx] = useState(0)
  const [stage, setStage] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [mode, setMode] = useState<'checking' | 'webgl' | 'fallback'>('checking')
  const hostRef = useRef<HTMLDivElement>(null)
  const rt = useRef<Runtime | null>(null)
  const latest = useRef({ part: labParts[0].id as string, line: labLines[0].id as string, stage: 0, playing: true })
  const stageCb = useRef<(n: number) => void>(() => {})

  const part = labParts[partIdx]
  const line = labLines[lineIdx]
  latest.current = { part: part.id, line: line.id, stage, playing }
  stageCb.current = setStage

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let ok = false
    try {
      const c = document.createElement('canvas')
      ok = !!(c.getContext('webgl2') || c.getContext('webgl'))
    } catch {
      ok = false
    }
    setMode(!reduced && ok ? 'webgl' : 'fallback')
  }, [])

  useEffect(() => {
    if (mode !== 'webgl') return
    const host = hostRef.current
    if (!host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      setMode('fallback')
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0xffffff, 0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.domElement.style.display = 'block'
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envScene = new RoomEnvironment()
    scene.environment = pmrem.fromScene(envScene, 0.04).texture
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
    camera.position.set(7.4, 5.0, 8.9)

    const sun = new THREE.DirectionalLight(0xffffff, 1.6)
    sun.position.set(5, 9, 4)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.left = -6
    sun.shadow.camera.right = 6
    sun.shadow.camera.top = 6
    sun.shadow.camera.bottom = -6
    sun.shadow.bias = -0.0005
    scene.add(sun, new THREE.HemisphereLight(0xffffff, 0xe4e4e7, 0.6))

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.16 }))
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    scene.add(ground)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.enableZoom = false
    controls.enablePan = false
    controls.autoRotateSpeed = 1.2
    controls.maxPolarAngle = Math.PI / 2 - 0.05
    controls.minPolarAngle = 0.5

    const mats = makeMaterials()
    const turning = buildTurningTool(mats)
    const milling = buildMillingTool(mats)
    const grinding = buildGrindingWheel(mats)
    const scanPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mats.scan)
    scanPlane.rotation.y = Math.PI / 2
    scene.add(turning.group, milling.group, grinding.group, scanPlane)

    const state = { stage: latest.current.stage, t: 0, playing: latest.current.playing, visible: true }
    let holder: THREE.Group | null = null
    let frame: THREE.Box3Helper | null = null
    const bb = new THREE.Box3()
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()

    const setPart = (id: string) => {
      if (holder) {
        scene.remove(holder)
        disposeObject(holder)
      }
      if (frame) {
        scene.remove(frame)
        frame.geometry.dispose()
      }
      const raw = id === 'feeder' ? buildFeeder(mats) : id === 'shaft' ? buildShaft(mats) : buildHousing(mats)
      raw.updateMatrixWorld(true)
      const b0 = new THREE.Box3().setFromObject(raw)
      const s0 = b0.getSize(new THREE.Vector3())
      const k = 3.6 / Math.max(s0.x, s0.y, s0.z)
      holder = new THREE.Group()
      raw.position.set(-(b0.min.x + b0.max.x) / 2, -b0.min.y, -(b0.min.z + b0.max.z) / 2)
      holder.add(raw)
      holder.scale.setScalar(k)
      scene.add(holder)
      holder.updateMatrixWorld(true)
      bb.setFromObject(holder)
      bb.getSize(size)
      bb.getCenter(center)
      const camScale = size.y > 2.4 ? 1.18 : 1.0
      controls.target.set(center.x, center.y + (size.y > 2.4 ? 0.35 : 0.15), center.z)
      camera.position.set(7.2 * camScale, (4.8 + (size.y > 2.4 ? 0.9 : 0)) * camScale, 8.6 * camScale)
      frame = new THREE.Box3Helper(bb, 0x3f7600)
      scene.add(frame)
      scanPlane.scale.set(size.z + 0.4, size.y + 0.4, 1)
      state.t = 0
    }

    const setLine = (id: string) => {
      mats.paint.color.setHex(LINE_PAINT[id] ?? 0xe8ece9)
    }

    rt.current = {
      setPart,
      setLine,
      setStage: (n) => {
        if (n !== state.stage) {
          state.stage = n
          state.t = 0
        }
      },
      setPlaying: (b) => {
        state.playing = b
      },
      reset: () => {
        state.stage = 0
        state.t = 0
        state.playing = true
      },
    }
    setLine(latest.current.line)
    setPart(latest.current.part)

    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      renderer.domElement.style.width = '100%'
      renderer.domElement.style.height = '100%'
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    const io = new IntersectionObserver(([e]) => {
      state.visible = e.isIntersecting
    })
    io.observe(host)

    const clock = new THREE.Clock()
    let raf = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(clock.getDelta(), 0.05)
      if (!state.visible) return
      if (state.playing) {
        state.t += dt / STAGE_SECONDS
        if (state.t >= 1) {
          state.t = 0
          state.stage = (state.stage + 1) % 4
          stageCb.current(state.stage)
        }
      }
      controls.autoRotate = state.playing
      const p = (state.stage + state.t) / 4
      mats.steel.roughness = 0.75 - 0.45 * p

      turning.group.visible = state.stage === 0
      milling.group.visible = state.stage === 1
      grinding.group.visible = state.stage === 2
      scanPlane.visible = frame ? state.stage === 3 : false
      if (frame) frame.visible = state.stage === 3

      const t = state.t
      const midY = bb.min.y + size.y * 0.5
      const pulse = 0.88 + 0.18 * Math.sin(clock.elapsedTime * 14)
      if (state.stage === 0) {
        turning.group.position.set(bb.min.x + size.x * tri(t), midY, bb.max.z + 0.08)
        turning.tipGlow.scale.setScalar(pulse)
      } else if (state.stage === 1) {
        milling.group.position.set(bb.min.x + size.x * tri((t * 2.5) % 1), bb.max.y + 0.08, bb.min.z + size.z * t)
        milling.rotor.rotation.y += dt * 22
        milling.tipGlow.scale.setScalar(pulse)
      } else if (state.stage === 2) {
        grinding.group.position.set(bb.min.x + size.x * tri((t * 2) % 1), midY, bb.max.z + 0.54)
        grinding.rotor.rotation.x -= dt * 16
        grinding.contactLine.scale.set(1, pulse, 1)
      } else {
        scanPlane.position.set(bb.min.x + size.x * t, midY, center.z)
      }
      controls.update()
      renderer.render(scene, camera)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      controls.dispose()
      if (holder) disposeObject(holder)
      if (frame) frame.geometry.dispose()
      disposeObject(turning.group)
      disposeObject(milling.group)
      disposeObject(grinding.group)
      grinding.extraMats.forEach((x) => x.dispose())
      scanPlane.geometry.dispose()
      ground.geometry.dispose()
      Object.values(mats).forEach((x) => x.dispose())
      scene.environment?.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
      rt.current = null
    }
  }, [mode])

  useEffect(() => rt.current?.setPart(part.id), [part.id, mode])
  useEffect(() => rt.current?.setLine(line.id), [line.id, mode])
  useEffect(() => rt.current?.setStage(stage), [stage, mode])
  useEffect(() => rt.current?.setPlaying(playing), [playing, mode])

  const rfqText = useMemo(
    () =>
      `${part.spec}. Application line: ${line.name}. Equipment match: ${line.equipment}. Material scope: ${line.material}. Capacity reference: 300K-500K pcs/month. Standard lead: ~45 days. Please quote this part spec.`,
    [part, line],
  )

  const requestQuote = () => {
    setSpecDraft(rfqText)
    document.getElementById('rfq-inquiry')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  }

  const replay = () => {
    setStage(0)
    setPlaying(true)
    rt.current?.reset()
  }

  const selectLine = (i: number) => {
    setLineIdx(i)
    setPartIdx(i)
  }

  const params = [
    ['Equipment Match', line.equipment],
    ['Material Scope', line.material],
    ['Capacity', '300K-500K/mo'],
    ['Standard Lead', '~45 Days'],
  ]

  return (
    <section id="three-machining-lab" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Engineering Studio"
          title={heading}
          description={subtitle}
          headingStyle={resolveSiteTypographyStyle(stageStyles, 'heading')}
          descriptionStyle={resolveSiteTypographyStyle(stageStyles, 'subtitle')}
        />
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="lab-stage relative h-[360px] w-full bg-background sm:h-[480px] lg:h-[560px]">
              <div ref={hostRef} className={cn('absolute inset-0 touch-pan-y', mode !== 'webgl' && 'hidden')} role="img" aria-label={`3D model of ${part.name}`} />
              {mode === 'fallback' && <SchematicFallback partId={part.id} stage={stage} label={part.name} />}
            </div>
            <p className="mt-2 font-mono text-sm text-muted-foreground">
              {part.name} / Stage {String(stage + 1).padStart(2, '0')} {labStages[stage].name}
            </p>
          </div>

          <div className="flex flex-col gap-8 lg:col-span-5">
            <div>
              <h3 className="text-sm font-semibold">Application line</h3>
              <div className="mt-3 flex flex-col divide-y divide-border border-y border-border">
                {labLines.map((l, i) => (
                  <button
                    key={l.id}
                    type="button"
                    aria-pressed={i === lineIdx}
                    onClick={() => selectLine(i)}
                    className={cn('flex items-center justify-between py-3 text-left text-base hover:text-primary', i === lineIdx && 'font-semibold text-primary')}
                  >
                    {l.name}
                    <span aria-hidden className={cn('h-0.5 w-6', i === lineIdx ? 'bg-accent' : 'bg-border')} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold">Workpiece mode</h3>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {labParts.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={i === partIdx}
                    onClick={() => setPartIdx(i)}
                    className={cn(
                      'border px-2 py-2.5 text-sm font-medium transition-colors',
                      i === partIdx
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-foreground hover:border-primary',
                    )}
                  >
                    {p.short}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Manufacturing stage</h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPlaying((v) => !v)}
                    disabled={mode === 'fallback'}
                    className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 text-sm font-medium hover:border-primary hover:text-primary disabled:opacity-40"
                  >
                    {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
                    {playing ? 'Pause' : 'Resume'}
                  </button>
                  <button
                    type="button"
                    onClick={replay}
                    className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 text-sm font-medium hover:border-primary hover:text-primary"
                  >
                    <RotateCcw className="size-4" aria-hidden />
                    Replay
                  </button>
                </div>
              </div>
              <ol className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
                {labStages.map((s, i) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      aria-current={i === stage ? 'step' : undefined}
                      onClick={() => {
                        setStage(i)
                        setPlaying(false)
                      }}
                      className={cn(
                        'flex w-full items-baseline gap-2 border-t-2 py-2 text-left text-sm',
                        i === stage ? 'border-primary font-semibold text-primary' : 'border-border text-muted-foreground hover:text-foreground',
                      )}
                    >
                      <span className="font-mono">{String(s.id).padStart(2, '0')}</span>
                      {s.name}
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <dl className="divide-y divide-border border-y border-border">
              {params.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[8rem_1fr] gap-3 py-2.5">
                  <dt className="text-sm text-muted-foreground">{k}</dt>
                  <dd className="font-mono text-sm">{v}</dd>
                </div>
              ))}
            </dl>

            <button
              type="button"
              onClick={requestQuote}
              className="self-start bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-ink"
            >
              Request Quote for This Part Spec
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function SchematicFallback({ partId, stage, label }: { partId: string; stage: number; label: string }) {
  const accent = '#3F7600'
  const ink = '#14171A'
  return (
    <svg viewBox="0 0 480 360" role="img" aria-label={`Schematic of ${label}`} className="absolute inset-0 h-full w-full">
      <g fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round">
        {partId === 'feeder' && (
          <>
            <rect x="180" y="300" width="120" height="20" />
            <rect x="205" y="262" width="70" height="38" />
            <rect x="233" y="90" width="14" height="172" />
            <rect x="215" y="62" width="60" height="32" />
            <rect x="60" y="68" width="155" height="20" />
            <circle cx="240" cy="50" r="22" />
            <circle cx="240" cy="200" r="24" />
            <path d="M275 80h60l30 20v18h-40" />
          </>
        )}
        {partId === 'shaft' && (
          <>
            <rect x="50" y="155" width="60" height="50" />
            <rect x="110" y="135" width="55" height="90" />
            <rect x="165" y="115" width="110" height="130" />
            <rect x="275" y="135" width="55" height="90" />
            <rect x="330" y="150" width="100" height="60" />
            <rect x="350" y="143" width="45" height="7" />
            <path d="M40 180h400" strokeDasharray="8 6" />
          </>
        )}
        {partId === 'housing' && (
          <>
            <rect x="110" y="270" width="260" height="30" />
            <rect x="130" y="90" width="220" height="180" />
            <circle cx="240" cy="170" r="55" />
            <circle cx="165" cy="115" r="10" />
            <circle cx="315" cy="115" r="10" />
            <circle cx="165" cy="245" r="10" />
            <circle cx="315" cy="245" r="10" />
          </>
        )}
      </g>
      <line x1="40" y1="332" x2="440" y2="332" stroke="#e4e4e7" strokeWidth="2" />
      <line x1="40" y1="332" x2={40 + ((stage + 1) / 4) * 400} y2="332" stroke={accent} strokeWidth="4" />
    </svg>
  )
}
