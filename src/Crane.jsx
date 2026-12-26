import { useEffect, useRef } from 'react'
import './crane.css'

const hookHeight = 3.45
const sides = [-1, 1]

// Paint in flat panel coordinates so the lettering follows every fold in the steel.
function paintSide(T) {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 610
  const ctx = canvas.getContext('2d')
  const paint = ctx.createLinearGradient(0, 0, 0, 610)
  paint.addColorStop(0, '#b5330b')
  paint.addColorStop(0.04, '#ff711d')
  paint.addColorStop(0.7, '#ff5a0a')
  paint.addColorStop(1, '#e94707')
  ctx.fillStyle = paint
  ctx.fillRect(0, 0, 1536, 610)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fffdf7'
  ctx.font = '750 372px "Inter Variable", Arial, sans-serif'
  ctx.letterSpacing = '-23px'
  ctx.fillText('Veyra', 758, 408)
  ctx.letterSpacing = '1px'
  ctx.font = 'bold 17px monospace'
  ctx.fillText('VYRU  201 586', 1428, 54)
  ctx.fillText('22G1', 1472, 78)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function foldedSide(T) {
  const vertices = [], uv = [], tint = [], faces = []
  // Cross section of one rib. The recessed surfaces get less sky light.
  const rib = [[0, 0], [.13, 0], [.17, .06], [.28, .94], [.32, 1],
    [.68, 1], [.72, .94], [.83, .06], [.87, 0]]
  const count = 23
  for (let i = 0; i <= rib.length * count; i++) {
    const [x, z] = rib[i % rib.length]
    const u = (Math.floor(i / rib.length) + x) / count
    const light = .76 + z * .24
    for (const v of [0, 1]) {
      vertices.push((u - .5) * 5.79, (v - .5) * 2.32, 1.17 + z * .045)
      uv.push(u, v)
      tint.push(light, light, light)
    }
    const j = i * 2
    if (i) faces.push(j - 2, j, j + 1, j - 2, j + 1, j - 1)
  }
  const panel = new T.BufferGeometry()
  panel.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  panel.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  panel.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  panel.setIndex(faces)
  const surface = panel.toNonIndexed()
  surface.computeVertexNormals()
  return surface
}

function buildRig(T, RoundedBoxGeometry, mergeGeometries) {
  const rig = new T.Group()
  const load = new T.Group()
  rig.add(load)
  const material = (color, metalness = .06, roughness = .56) =>
    new T.MeshStandardMaterial({ color, metalness, roughness })
  const orange = material(0xff6110)
  const inset = material(0xc63b0b)
  const dark = material(0x371f1d)
  const metal = material(0xbcc4cc, .5, .29)
  const rope = material(0x505259, .35, .42)
  const yellow = material(0xffa506, .16)
  const label = new T.MeshStandardMaterial({
    map: paintSide(T), vertexColors: true, roughness: .58, metalness: .045,
  })
  // Batch the many small mechanical parts into one draw per finish.
  const batches = new Map()
  function add(paint, geo, x = 0, y = 0, z = 0) {
    if (!batches.has(paint)) batches.set(paint, [])
    geo.translate(x, y, z)
    batches.get(paint).push(geo.index ? geo.toNonIndexed() : geo)
  }
  function finish(group, offset) {
    for (const [paint, parts] of batches) {
      const geo = mergeGeometries(parts)
      geo.translate(0, offset, 0)
      group.add(new T.Mesh(geo, paint))
    }
    batches.clear()
  }
  function box(paint, x, y, z, w, h, d, radius = 0) {
    const shape = radius ? new RoundedBoxGeometry(w, h, d, 1, radius) : new T.BoxGeometry(w, h, d)
    add(paint, shape, x, y, z)
  }
  function rod(paint, a, b, radius) {
    const from = new T.Vector3(...a)
    const direction = new T.Vector3(...b).sub(from)
    const midpoint = from.addScaledVector(direction, .5)
    const shape = new T.CylinderGeometry(radius, radius, direction.length(), 10)
    shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize()))
    add(paint, shape, ...midpoint.toArray())
  }

  box(inset, 0, 0, 0, 5.8, 2.46, 2.32)
  const panel = foldedSide(T)
  add(label, panel)
  add(label, panel.clone().rotateY(Math.PI))
  for (let i = -10; i <= 10; i++) {
    box(orange, i * .272, 1.25, 0, .155, .055, 2.27, .024)
    box(inset, i * .272, -1.25, 0, .048, .1, 2.27)
  }
  for (const s of sides) {
    // Perimeter rails, fork pockets and double doors at both ends.
    for (const e of sides) {
      box(orange, 0, e * 1.22, s * 1.152, 5.86, .15, .15, .012)
      box(orange, s * 2.94, e * 1.22, 0, .16, .15, 2.25, .01)
      box(dark, e * 1.02, -1.225, s * 1.228, .32, .1, .006)
      box(orange, 2.94 * s, 0, 1.147 * e, .168, 2.33, .16, .012)
      for (const top of sides) {
        box(orange, 2.94 * s, 1.215 * top, 1.143 * e, .19, .18, .18, .022)
        box(dark, 2.94 * s, 1.215 * top, 1.233 * e, .102, .082, .012, .006)
        box(dark, 3.035 * s, 1.215 * top, 1.143 * e, .012, .092, .092, .006)
      }
      box(dark, s * 2.91, 0, .53 * e, .1, 2.32, 1.06)
      box(inset, s * 2.96, 0, .53 * e, .065, 2.25, 1.02, .018)
      for (let i = -2; i <= 2; i++) {
        box(orange, s * 2.99, .45 * i, .53 * e, .052, .33, .99, .025)
      }
      for (const y of [-.98, -.36, .36, .98]) {
        box(orange, s * 3.03, y, e * .98, .04, .1, .25, .012)
        rod(inset, [s * 3.05, y - .07, e * 1.06], [s * 3.05, y + .07, e * 1.06], .024)
      }
      for (const k of [.2, .81]) {
        const z = e * k
        rod(metal, [s * 3.056, -1.22, z], [s * 3.056, 1.22, z], .024)
        for (const y of [-1.15, -.87, .08, .87, 1.15]) {
          box(metal, s * 3.05, y, z, .075, .087, .092, .009)
        }
        box(metal, s * 3.092, -.55, e * (k > .5 ? .7 : .31), .04, .047, .28)
      }
      // Four swaged wire slings meet at the swivel directly below the hook.
      const eye = [s * 2.94, 1.35, e * 1.143]
      const ring = new T.TorusGeometry(.061, .022, 8, 16)
      add(metal, ring.rotateY(-s * e * .37), ...eye)
      rod(rope, eye, [0, hookHeight, 0], .016)
      rod(metal, [s * 2.77, 1.47, e * 1.077], [s * 2.62, 1.58, e * 1.019], .033)
    }
  }
  finish(load, -hookHeight)

  add(metal, new T.TorusGeometry(.106, .027, 10, 28).rotateY(.86), 0, .07, 0)
  add(yellow, new T.TorusGeometry(.17, .054, 12, 36, Math.PI * 1.53).rotateZ(1.55), 0, .31, 0)
  rod(metal, [0, .48, 0], [.17, .31, 0], .014)
  rod(yellow, [0, .46, 0], [0, .7, 0], .072)
  box(rope, 0, .83, 0, .38, .44, .24, .05)
  for (const s of sides) {
    box(yellow, 0, .83, s * .145, .45, .52, .074, .036)
    rod(rope, [s * .145, .84, 0], [s * .145, 14, 0], .023)
    for (const y of [.69, .95]) {
      rod(metal, [s * .13, y, -.2], [s * .13, y, .2], .037)
    }
  }
  finish(rig, 0)
  return { rig, load }
}

function mountScene(section, canvas, gl, T, RoundedBoxGeometry, mergeGeometries) {
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  const { rig, load } = buildRig(T, RoundedBoxGeometry, mergeGeometries)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(30, 1, .5, 50)
  camera.position.z = 17
  const sun = new T.DirectionalLight(0xfff8eb, 2.7)
  sun.position.set(9, 8, 3)
  const fill = new T.DirectionalLight(0xf3f9ff, .98)
  fill.position.set(-1, 2, 7)
  scene.add(rig, sun, fill, new T.HemisphereLight(0xf9fdff, 0xc7aeab, 1.36))

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let width, height, compact, viewHeight, visible, frame, previous
  let pointerX = 0, pointerY = 0, yaw = .6, angle = -.025, velocity = 0
  let progress = .5, target = .5, time = 0
  function measure() {
    const rect = section.getBoundingClientRect()
    target = (window.innerHeight - rect.top) / (window.innerHeight + rect.height)
    target = Math.min(1, Math.max(0, target))
  }
  function render(now) {
    const dt = Math.min(.05, (now - previous) / 1000 || 0)
    previous = now
    const still = reduced.matches
    time += dt
    progress = still ? .5 : T.MathUtils.damp(progress, target, 6, dt)
    const twist = 1.48 - 1.78 * progress + pointerX * .24 + Math.sin(time * .68) * .052
    yaw = still ? .6 : T.MathUtils.damp(yaw, twist, 4, dt)
    // Damped pendulum around the upper shackle, driven by wind and pointer motion.
    const wind = .044 * Math.sin(time * 1.3) + .08 * pointerX + (progress - target) * .52
    velocity += (wind - 9.81 / hookHeight * angle - .85 * velocity) * dt
    angle += velocity * dt
    load.rotation.set(still ? -.175 : -.175 + pointerY * .077, yaw, still ? 0 : angle, 'ZXY')
    const center = compact ? .5 + (progress - .5) * .24 : .59 + (progress - .5) * .5
    rig.position.y = hookHeight + (.5 - center) * viewHeight
    renderer.render(scene, camera)
    if (!section.dataset.render) section.dataset.render = 'ready'
    if (!still) frame = requestAnimationFrame(render)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    if (!visible || gl.isContextLost()) return
    previous = undefined
    render(performance.now())
  }
  function resize() {
    width = section.clientWidth
    height = section.clientHeight
    if (!width || !height) return
    const ratio = width / height
    compact = ratio < 1.35
    viewHeight = compact ? Math.max(10.1, 8.25 / ratio) : Math.max(8.3, 16.8 / ratio)
    camera.aspect = ratio
    camera.fov = 2 * Math.atan(viewHeight / (2 * camera.position.z)) * 180 / Math.PI
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75, 2048 / width))
    renderer.setSize(width, height, false)
    measure()
    refresh()
  }
  function move(e) {
    if (e.pointerType === 'touch') return
    const rect = section.getBoundingClientRect()
    pointerX = (e.clientX - rect.left) / width * 2 - 1
    pointerY = (e.clientY - rect.top) / height * 2 - 1
  }
  function resetPointer() {
    pointerX = pointerY = 0
  }
  function lost() {
    cancelAnimationFrame(frame)
    delete section.dataset.render
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) window.addEventListener('scroll', measure, { passive: true })
    else window.removeEventListener('scroll', measure)
    measure()
    progress = target
    yaw = 1.48 - 1.78 * progress
    refresh()
  })
  const sizing = new ResizeObserver(resize)
  resize()
  sizing.observe(section)
  intersection.observe(section)
  section.addEventListener('pointermove', move)
  section.addEventListener('pointerleave', resetPointer)
  reduced.addEventListener('change', refresh)
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', refresh)
  return () => {
    lost()
    intersection.disconnect()
    sizing.disconnect()
    window.removeEventListener('scroll', measure)
    section.removeEventListener('pointermove', move)
    section.removeEventListener('pointerleave', resetPointer)
    reduced.removeEventListener('change', refresh)
    canvas.removeEventListener('webglcontextlost', lost)
    canvas.removeEventListener('webglcontextrestored', refresh)
    const materials = new Set()
    rig.traverse(node => {
      if (!node.isMesh) return
      node.geometry.dispose()
      materials.add(node.material)
    })
    for (const paint of materials) {
      paint.map?.dispose()
      paint.dispose()
    }
    renderer.dispose()
  }
}

export default function Crane() {
  const section = useRef(null)
  const canvas = useRef(null)
  useEffect(() => {
    let cancelled = false, dispose
    const lazy = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting || cancelled) return
      lazy.disconnect()
      const gl = canvas.current.getContext('webgl2', { alpha: true, antialias: true })
      if (!gl) return
      try {
        const [T, { RoundedBoxGeometry }, { mergeGeometries }] = await Promise.all([
          import('./craneEngine'),
          import('three/addons/geometries/RoundedBoxGeometry.js'),
          import('three/addons/utils/BufferGeometryUtils.js'),
          document.fonts.load('750 48px "Inter Variable"'),
        ])
        if (!cancelled) dispose = mountScene(section.current, canvas.current, gl, T, RoundedBoxGeometry, mergeGeometries)
      } catch {
        // Keep the static scene if WebGL is unavailable or a lazy chunk failed.
      }
    }, { rootMargin: '500px' })
    lazy.observe(section.current)
    return () => {
      cancelled = true
      lazy.disconnect()
      dispose?.()
    }
  }, [])

  return (
    <section ref={section} className="crane-scene" aria-label="Move forward">
      <img className="crane-poster" src="/images/crane.webp" loading="lazy" alt="" />
      <h2 className="crane-title" aria-label="Move forward">
        <svg viewBox="0 0 1000 140" aria-hidden="true">
          <text x="23" y="122" textLength="195" lengthAdjust="spacingAndGlyphs">MOVE</text>
          <text x="672" y="122" textLength="305" lengthAdjust="spacingAndGlyphs">FORWARD</text>
        </svg>
        <svg viewBox="0 0 1000 160" aria-hidden="true">
          <text x="36" y="140" textLength="928" lengthAdjust="spacingAndGlyphs">MOVE FORWARD</text>
        </svg>
      </h2>
      <canvas ref={canvas} aria-hidden="true" />
    </section>
  )
}
