import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Points,
  Scene,
  OrthographicCamera,
  ShaderMaterial,
  WebGLRenderer,
} from 'three'

interface Input {
  x: number
  y: number
  progress: number
  active: boolean
}

// A real-time point cloud sits above the high-resolution, pre-rendered dust.
// Orbit phase, tube angle and distance are stored per point. Projection and
// the transition into a marked timeline are evaluated on the GPU.
export function mount(canvas: HTMLCanvasElement, input: () => Input) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false })
  if (!context) return

  const renderer = new WebGLRenderer({ canvas, context, alpha: true })
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 5)
  const scene = new Scene()
  const geometry = new BufferGeometry()
  const vertices = Float32Array.from({ length: 12500 * 3 }, () => Math.random())
  geometry.setAttribute('position', new BufferAttribute(vertices, 3))
  const uniforms = {
    time: { value: 0 },
    scale: { value: 1 },
    tilt: { value: [0, 0] },
    progress: { value: 0 },
    glow: { value: 0 },
  }
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms,
    vertexShader: `
      uniform float time, scale, progress, glow;
      uniform vec2 tilt;
      varying vec4 vColor;
      void main() {
        float seed = position.z;
        float a = position.x * 6.283 + time * (.028 + .035 * seed);
        float b = position.y * 6.283 + a * 1.5 + sin(time * .23 + a * 3.);
        float r = .47 + .13*cos(b) + (seed - .5)*.13;
        float z = .14*sin(b) + .038*sin(2.*a);
        vec3 p = vec3(r*cos(a), .71*r*sin(a)-.70*z, .70*r*sin(a)+.71*z);
        p.xy *= 1. + p.z * .26;
        p.xy = mat2(.88,-.48,.48,.88) * p.xy + tilt * p.z;
        float k = smoothstep(.04,.73,progress);
        float tick = floor(position.x * 40.) / 40.;
        vec2 line = vec2(1.52*(mix(position.x, tick, step(.5,seed))-.5),
          .58 + (position.y-.5) * (seed < .5 ? .01 : mod(tick*40.+.1,5.) < 1. ? .16 : .065));
        vec2 xy = mix(p.xy,line,k);
        gl_Position = vec4(xy.x,-xy.y,0.,1.);
        gl_PointSize = scale * (.82 + 1.9*pow(seed,8.)) * (1.+glow*.34);
        vec3 hue = mix(vec3(.47,.8,1.),vec3(.86,.65,1.),.5+.5*cos(a+1.));
        float intensity = (.55+.4*sin(time*1.25+seed*77.))*(.7+.3*cos(a-.3+3.14));
        vColor = vec4(hue,(intensity + glow*.22)*(1.-.63*k));
      }
    `,
    fragmentShader: `
      varying vec4 vColor;
      void main() {
        vec2 xy = gl_PointCoord - .5;
        gl_FragColor = vec4(vColor.rgb, vColor.a * (1.-smoothstep(.0,.25,dot(xy,xy))));
      }
    `,
  })
  const points = new Points(geometry, material)
  points.frustumCulled = false
  scene.add(points)
  function resize() {
    const size = Math.min(1800, Math.round(canvas.clientWidth * devicePixelRatio))
    renderer.setSize(size, size, false)
    uniforms.scale.value = size / 950
  }
  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  resize()

  let raf = 0,
    last = 0,
    visible = false
  function tick(now: number) {
    raf = requestAnimationFrame(tick)
    if (now - last < 1000 / 65) return
    const { x, y, progress, active } = input()
    uniforms.time.value += Math.min(0.1, (now - last) / 1000)
    last = now
    uniforms.tilt.value[0] += (x * 0.12 - uniforms.tilt.value[0]) * 0.12
    uniforms.tilt.value[1] += (y * 0.12 - uniforms.tilt.value[1]) * 0.12
    uniforms.progress.value = progress
    uniforms.glow.value += (Number(active) - uniforms.glow.value) * 0.08
    renderer.render(scene, camera)
  }
  function update() {
    cancelAnimationFrame(raf)
    if (visible && !document.hidden) raf = requestAnimationFrame(tick)
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  })
  observer.observe(canvas.closest('section')!)
  document.addEventListener('visibilitychange', update)
  return () => {
    document.removeEventListener('visibilitychange', update)
    observer.disconnect()
    sizes.disconnect()
    cancelAnimationFrame(raf)
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }
}
