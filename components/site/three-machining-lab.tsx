'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { verifiedAssets } from '@/lib/engineering-reference'
import { getLocalizedReference, getUiText, type Locale } from '@/lib/i18n'
import { resolveSiteTypographyStyle } from './site-typography'
import { useQuote } from './quote-context'
import { SectionHeading } from './section-heading'
import { cn } from '@/lib/utils'

const STAGE_SECONDS = 4.2

const PART_MEDIA: Record<
  string,
  { image: string; width: number; height: number; alt: string; code: string; toleranceNote: string }
> = {
  feeder: {
    image: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/stage/feeder-stand-cutout-v2.webp',
    width: 1303,
    height: 774,
    alt: 'Woodworking machinery feeder stand assembly manufactured by Judintech',
    code: 'JD-FS / WOODWORKING',
    toleranceNote: 'Cast iron base + precision ground column & clamping arm',
  },
  shaft: {
    image: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/stage/cnc-parts-cutout-v2.webp',
    width: 1134,
    height: 1076,
    alt: 'Precision CNC turned shafts, gears, and mechanical assemblies',
    code: 'JD-MP / TEXTILE & CNC',
    toleranceNote: 'Turned on RFCZ20/H36, gear-cut & LIZZINI cylindrical ground',
  },
  housing: {
    image: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/stage/castings-housings-cutout-v2.webp',
    width: 1023,
    height: 1140,
    alt: 'CNC machined cast iron brackets and industrial housings',
    code: 'JD-CH / NON-STANDARD',
    toleranceNote: 'Bored bearing seats & datum faces milled on DATAN ME1160',
  },
}

const STAGE_FLOOR_SHOTS = [
  {
    image: verifiedAssets.workshop[6].src, // factory-7: RFCZ20 & H36 turning cell
    alt: verifiedAssets.workshop[6].alt,
    machine: 'RFCZ20 & H36 CNC Lathes',
    detail: '9 CNC turning centers for shafts, sleeves, and concentric steps',
  },
  {
    image: verifiedAssets.workshop[2].src, // factory-3: DATAN ME1160 machining center
    alt: verifiedAssets.workshop[2].alt,
    machine: 'DATAN ME1160 / ME-650 Centers',
    detail: '3-axis vertical milling, multi-hole drilling, and housing boring',
  },
  {
    image: verifiedAssets.workshop[5].src, // factory-6: LIZZINI grinder bay
    alt: verifiedAssets.workshop[5].alt,
    machine: 'Italian LIZZINI Grinder & UK Gear Cutter',
    detail: 'Cylindrical precision grinding for bearing journals and steel tubes',
  },
  {
    image: verifiedAssets.workshop[9].src, // factory-10: Feeder stand assembly bench
    alt: verifiedAssets.workshop[9].alt,
    machine: 'Sample-Matched Assembly & QC Bench',
    detail: 'Dimensional inspection matched against approved customer sample',
  },
] as const

type FieldRuntime = {
  pulse: (stageIndex: number) => void
  setPointer: (nx: number, ny: number, active: boolean) => void
  setPlaying: (playing: boolean) => void
}

function createDotTexture() {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2 - 2)
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.92)')
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2)
  ctx.fill()
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

const DEFAULT_STAGE_SUBTITLE =
  'Select an application line and representative workpiece to match CNC turning, milling, grinding, and sample-matched inspection equipment.'

export function ThreeMachiningLab({
  heading,
  subtitle,
  stageStyles,
  locale = 'en',
}: {
  heading?: string
  subtitle?: string
  stageStyles?: unknown
  locale?: Locale
} = {}) {
  const ui = getUiText(locale)
  const { labLines, labParts, labStages, workshop } = getLocalizedReference(locale)
  const resolvedHeading = heading || ui.labDefaultHeading
  const rawSubtitle = subtitle || ui.labDefaultSubtitle
  const resolvedSubtitle = /drag the model to orbit/i.test(rawSubtitle) ? ui.labDefaultSubtitle : rawSubtitle
  const { setSpecDraft } = useQuote()
  const [partIdx, setPartIdx] = useState(0)
  const [lineIdx, setLineIdx] = useState(0)
  const [stage, setStage] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [viewMode, setViewMode] = useState<'product' | 'workshop'>('product')
  const [webglReady, setWebglReady] = useState(false)

  const stageRef = useRef<HTMLDivElement>(null)
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const fieldRt = useRef<FieldRuntime | null>(null)
  const pointerTiltRef = useRef({ x: 0, y: 0 })
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  const part = labParts[partIdx]
  const line = labLines[lineIdx]
  const basePartMedia = PART_MEDIA[part.id] ?? PART_MEDIA.feeder
  const localizedPartText = ui.labPartMedia[part.id as keyof typeof ui.labPartMedia] ?? ui.labPartMedia.feeder
  const partMedia = { ...basePartMedia, ...localizedPartText }
  const baseStageShot = STAGE_FLOOR_SHOTS[stage] ?? STAGE_FLOOR_SHOTS[0]
  const localizedStageText = ui.labFloorShots[stage] ?? ui.labFloorShots[0]
  const stageShotIdx = [6, 2, 5, 9][stage] ?? 6
  const stageShot = {
    ...baseStageShot,
    alt: workshop[stageShotIdx]?.alt ?? baseStageShot.alt,
    machine: localizedStageText.machine,
    detail: localizedStageText.detail,
  }

  // Auto-advance stages while playing
  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setStage((prev) => (prev + 1) % labStages.length)
    }, STAGE_SECONDS * 1000)
    return () => window.clearInterval(timer)
  }, [playing])

  // Trigger subtle harmonic pulse on the Three.js coordinate field whenever stage or part changes
  useEffect(() => {
    fieldRt.current?.pulse(stage)
  }, [stage, partIdx, lineIdx])

  useEffect(() => {
    fieldRt.current?.setPlaying(playing)
  }, [playing])

  // Lightweight Antigravity-style Three.js precision coordinate dot matrix
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const host = canvasHostRef.current
    if (!host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
    } catch {
      setWebglReady(false)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0xffffff, 0)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)
    setWebglReady(true)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
    camera.position.set(0, -1.6, 13.2)
    camera.lookAt(0, 0, 0)

    const cols = 38
    const rows = 24
    const spacing = 0.56
    const count = cols * rows

    const positions = new Float32Array(count * 3)
    const baseXY = new Float32Array(count * 2)
    const colors = new Float32Array(count * 3)

    const baseColor = new THREE.Color('#a8b4c2')
    const midColor = new THREE.Color('#7c8b9b')
    const accentColor = new THREE.Color('#4f8a00')
    const brightAccent = new THREE.Color('#6ec200')
    const tmpColor = new THREE.Color()

    let idx = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * spacing
        const y = (r - (rows - 1) / 2) * spacing
        positions[idx * 3] = x
        positions[idx * 3 + 1] = y
        positions[idx * 3 + 2] = 0
        baseXY[idx * 2] = x
        baseXY[idx * 2 + 1] = y
        colors[idx * 3] = baseColor.r
        colors[idx * 3 + 1] = baseColor.g
        colors[idx * 3 + 2] = baseColor.b
        idx++
      }
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const dotTexture = createDotTexture()
    const pointsMat = new THREE.PointsMaterial({
      size: 0.175,
      map: dotTexture ?? undefined,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      sizeAttenuation: true,
    })

    const points = new THREE.Points(geometry, pointsMat)
    points.rotation.x = -0.22
    scene.add(points)

    // Delicate precision datum crosshairs in the background plane
    const axisVerts: number[] = []
    const halfW = ((cols - 1) * spacing) / 2
    const halfH = ((rows - 1) * spacing) / 2
    axisVerts.push(-halfW, 0, -0.08, halfW, 0, -0.08)
    axisVerts.push(0, -halfH, -0.08, 0, halfH, -0.08)
    const axisGeo = new THREE.BufferGeometry()
    axisGeo.setAttribute('position', new THREE.Float32BufferAttribute(axisVerts, 3))
    const axisMat = new THREE.LineBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.7 })
    const axisLines = new THREE.LineSegments(axisGeo, axisMat)
    axisLines.rotation.x = -0.22
    scene.add(axisLines)

    const rtState = {
      visible: true,
      playing: !reduced,
      pointerX: 0,
      pointerY: 0,
      targetPointerX: 0,
      targetPointerY: 0,
      pointerActive: false,
      pointerStrength: 0,
      pulseAge: 0,
      pulseStage: 0,
      elapsed: 0,
    }

    fieldRt.current = {
      pulse: (stageIndex) => {
        rtState.pulseAge = 0
        rtState.pulseStage = stageIndex
      },
      setPointer: (nx, ny, active) => {
        rtState.targetPointerX = nx * halfW * 0.82
        rtState.targetPointerY = ny * halfH * 0.82
        rtState.pointerActive = active
      },
      setPlaying: (p) => {
        rtState.playing = !reduced && p
      },
    }

    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    const io = new IntersectionObserver(([entry]) => {
      rtState.visible = entry.isIntersecting
    })
    io.observe(host)

    const clock = new THREE.Clock()
    let raf = 0

    const renderFrame = (dt: number) => {
      if (rtState.playing) {
        rtState.elapsed += dt
      }
      rtState.pulseAge = Math.min(rtState.pulseAge + dt, 2.4)
      rtState.pointerX += (rtState.targetPointerX - rtState.pointerX) * Math.min(1, dt * 7)
      rtState.pointerY += (rtState.targetPointerY - rtState.pointerY) * Math.min(1, dt * 7)
      const targetStrength = rtState.pointerActive ? 1 : 0
      rtState.pointerStrength += (targetStrength - rtState.pointerStrength) * Math.min(1, dt * 6)

      const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute
      const colAttr = geometry.getAttribute('color') as THREE.BufferAttribute
      const posArr = posAttr.array as Float32Array
      const colArr = colAttr.array as Float32Array

      const t = rtState.elapsed
      const pulseRadius = rtState.pulseAge * 7.5
      const pulseFade = Math.max(0, 1 - rtState.pulseAge / 1.9)
      const stageAngle = rtState.pulseStage * 0.85

      for (let i = 0; i < count; i++) {
        const x = baseXY[i * 2]
        const y = baseXY[i * 2 + 1]

        // Gentle architectural wave + soft ambient brand-green scanning band
        const wave =
          Math.sin(x * 0.45 + t * 0.9 + stageAngle) * 0.22 +
          Math.cos(y * 0.48 - t * 0.7) * 0.14
        const scanX = Math.sin(t * 0.55 + stageAngle) * halfW * 0.68
        const scanBand = Math.exp(-((x - scanX) * (x - scanX)) / 2.6) * 0.55

        // Stage switch radial ripple
        const distOrigin = Math.hypot(x, y)
        const ringDelta = Math.abs(distOrigin - pulseRadius)
        const ripple = pulseFade > 0 ? Math.exp(-ringDelta * ringDelta * 0.55) * pulseFade : 0

        // Interactive cursor magnetic lift
        const dx = x - rtState.pointerX
        const dy = y - rtState.pointerY
        const distPtr = Math.hypot(dx, dy)
        const hover = rtState.pointerStrength > 0.01 ? Math.exp(-(distPtr * distPtr) / 4.2) * rtState.pointerStrength : 0

        posArr[i * 3 + 2] = wave + scanBand * 0.24 + ripple * 0.52 + hover * 0.68

        // Color blend: calm cool slate -> mid slate -> brand green on scan band/ripple/cursor
        const ambientMix = Math.max(0, Math.min(1, (wave + 0.36) / 0.72))
        tmpColor.copy(baseColor).lerp(midColor, ambientMix * 0.6)
        const highlight = Math.min(1, scanBand * 0.72 + ripple * 0.92 + hover * 0.9)
        if (highlight > 0.02) {
          tmpColor.lerp(hover > ripple ? brightAccent : accentColor, highlight)
        }
        colArr[i * 3] = tmpColor.r
        colArr[i * 3 + 1] = tmpColor.g
        colArr[i * 3 + 2] = tmpColor.b
      }

      posAttr.needsUpdate = true
      colAttr.needsUpdate = true

      // Subtle camera parallax tied to pointer
      camera.position.x += (rtState.pointerX * 0.09 - camera.position.x) * Math.min(1, dt * 4)
      camera.position.y += (-1.6 + rtState.pointerY * 0.07 - camera.position.y) * Math.min(1, dt * 4)
      camera.lookAt(0, 0, 0)

      renderer.render(scene, camera)
    }

    // Draw initial crisp frame immediately
    renderFrame(0.016)

    const loop = () => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(clock.getDelta(), 0.05)
      if (!rtState.visible) return
      if (reduced && !rtState.pointerActive && rtState.pulseAge >= 2.0) return
      renderFrame(dt)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      geometry.dispose()
      pointsMat.dispose()
      dotTexture?.dispose()
      axisGeo.dispose()
      axisMat.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
      fieldRt.current = null
    }
  }, [])

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
    fieldRt.current?.setPointer(nx, ny, true)
    pointerTiltRef.current = { x: nx * 5, y: ny * 4 }
    setTilt({ x: nx * 5, y: ny * 4 })
  }

  const handlePointerLeave = () => {
    fieldRt.current?.setPointer(0, 0, false)
    pointerTiltRef.current = { x: 0, y: 0 }
    setTilt({ x: 0, y: 0 })
  }

  const rfqText = useMemo(
    () => ui.labRfqTemplate(part.spec, line.name, line.equipment, line.material),
    [part, line, ui],
  )

  const requestQuote = () => {
    setSpecDraft(rfqText)
    document.getElementById('rfq-inquiry')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  const replay = () => {
    setStage(0)
    setPlaying(true)
    setViewMode('product')
    fieldRt.current?.pulse(0)
  }

  const selectLine = (i: number) => {
    setLineIdx(i)
    setPartIdx(i)
  }

  const params = [
    [ui.labParamEquip, line.equipment],
    [ui.labParamMaterial, line.material],
    [ui.labParamCapacity, ui.labParamCapacityVal],
    [ui.labParamLead, ui.labParamLeadVal],
  ]

  return (
    <section id="three-machining-lab" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={ui.labEyebrow}
          title={resolvedHeading}
          description={resolvedSubtitle}
          headingStyle={resolveSiteTypographyStyle(stageStyles, 'heading')}
          descriptionStyle={resolveSiteTypographyStyle(stageStyles, 'subtitle')}
        />
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div
              ref={stageRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              className="lab-stage relative h-[420px] w-full overflow-hidden border border-border bg-background sm:h-[500px] lg:h-[560px]"
            >
              {/* Three.js Antigravity-style precision coordinate particle field */}
              <div
                ref={canvasHostRef}
                className={cn(
                  'pointer-events-none absolute inset-0 bg-background',
                  !webglReady && 'opacity-80',
                )}
              />

              {/* Subtle soft edge vignette to blend particle grid cleanly into white page */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 48%, rgba(255,255,255,0) 0%, rgba(255,255,255,0.18) 64%, rgba(255,255,255,0.88) 100%)',
                }}
              />

              {/* Top Engineering HUD bar */}
              <div className="relative z-20 flex items-center justify-between gap-2 px-3 pt-3 sm:px-5 sm:pt-5">
                <div className="inline-flex min-w-0 items-center gap-1.5 border border-border/80 bg-background/90 px-2.5 py-1 backdrop-blur-sm sm:gap-2 sm:px-3 sm:py-1.5">
                  <span className="size-1.5 shrink-0 rounded-full bg-primary sm:size-2" aria-hidden />
                  <span className="truncate font-mono text-[11px] font-medium tracking-wider text-foreground sm:text-xs">
                    {partMedia.code}
                  </span>
                </div>

                <div
                  className="inline-flex shrink-0 border border-border/80 bg-background/90 p-0.5 backdrop-blur-sm"
                  role="tablist"
                  aria-label="Stage visual mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'product'}
                    onClick={() => setViewMode('product')}
                    className={cn(
                      'px-2.5 py-1 text-[11px] font-medium transition-colors sm:px-3 sm:text-xs',
                      viewMode === 'product'
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {ui.labTabWorkpiece}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'workshop'}
                    onClick={() => setViewMode('workshop')}
                    className={cn(
                      'px-2.5 py-1 text-[11px] font-medium transition-colors sm:px-3 sm:text-xs',
                      viewMode === 'workshop'
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {ui.labTabWorkshop}
                  </button>
                </div>
              </div>

              {/* Center Interactive Real-Photography Showcase (Solid Opaque Top Layer) */}
              <div className="relative z-10 flex h-[calc(100%-116px)] items-center justify-center px-4 py-2 sm:px-6">
                {viewMode === 'product' ? (
                  <div
                    className="flex h-full w-full items-center justify-center transition-transform duration-300 ease-out"
                    style={{
                      transform: `translate3d(${tilt.x}px, ${-tilt.y}px, 0)`,
                    }}
                  >
                    <img
                      key={partMedia.image}
                      src={partMedia.image}
                      alt={partMedia.alt}
                      width={partMedia.width}
                      height={partMedia.height}
                      className="h-auto max-h-[300px] w-auto max-w-[92%] object-contain drop-shadow-[0_14px_24px_rgba(15,23,42,0.12)] transition-opacity duration-300 sm:max-h-[365px] lg:max-h-[410px]"
                    />
                  </div>
                ) : (
                  <div className="relative z-10 h-full w-full max-w-[580px] overflow-hidden border border-border/80 bg-surface">
                    <img
                      key={stageShot.image}
                      src={stageShot.image}
                      alt={stageShot.alt}
                      width={1600}
                      height={1200}
                      className="h-full w-full object-cover transition-opacity duration-300"
                    />
                  </div>
                )}
              </div>

              {/* Bottom Active Stage & Machine-Match Strip */}
              <div className="absolute inset-x-0 bottom-0 z-20 border-t border-border/80 bg-background/92 px-4 py-3 backdrop-blur-sm sm:px-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                      {ui.labStagePrefix} {String(stage + 1).padStart(2, '0')} · {labStages[stage].name}
                    </p>
                    <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                      {stageShot.machine} — <span className="font-normal text-muted-foreground">{stageShot.detail}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewMode((m) => (m === 'product' ? 'workshop' : 'product'))}
                    aria-label={viewMode === 'product' ? ui.labSeeMachine : ui.labSeePart}
                    className="hidden shrink-0 items-center gap-2.5 border border-border bg-background p-1 pr-2.5 text-left transition-colors hover:border-primary sm:flex"
                  >
                    <img
                      src={viewMode === 'product' ? stageShot.image : partMedia.image}
                      alt={viewMode === 'product' ? stageShot.machine : part.name}
                      width={96}
                      height={72}
                      className={cn(
                        'h-10 w-14',
                        viewMode === 'product' ? 'object-cover' : 'bg-background object-contain p-0.5',
                      )}
                    />
                    <span className="text-xs font-medium text-foreground">
                      {viewMode === 'product' ? ui.labSeeMachine : ui.labSeePart}
                    </span>
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-2 font-mono text-sm text-muted-foreground">
              {part.name} / {partMedia.toleranceNote}
            </p>
          </div>

          <div className="flex flex-col gap-8 lg:col-span-5">
            <div>
              <h3 className="text-sm font-semibold">{ui.labAppLine}</h3>
              <div className="mt-3 flex flex-col divide-y divide-border border-y border-border">
                {labLines.map((l, i) => (
                  <button
                    key={l.id}
                    type="button"
                    aria-pressed={i === lineIdx}
                    onClick={() => selectLine(i)}
                    className={cn(
                      'flex items-center justify-between py-3 text-left text-base hover:text-primary',
                      i === lineIdx && 'font-semibold text-primary',
                    )}
                  >
                    {l.name}
                    <span aria-hidden className={cn('h-0.5 w-6', i === lineIdx ? 'bg-accent' : 'bg-border')} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold">{ui.labWorkpieceMode}</h3>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {labParts.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={i === partIdx}
                    onClick={() => {
                      setPartIdx(i)
                      setViewMode('product')
                    }}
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
                <h3 className="text-sm font-semibold">{ui.labStageHeading}</h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPlaying((v) => !v)}
                    className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 text-sm font-medium hover:border-primary hover:text-primary"
                  >
                    {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
                    {playing ? ui.labPause : ui.labResume}
                  </button>
                  <button
                    type="button"
                    onClick={replay}
                    className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 text-sm font-medium hover:border-primary hover:text-primary"
                  >
                    <RotateCcw className="size-4" aria-hidden />
                    {ui.labReplay}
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
              {ui.labCta}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
