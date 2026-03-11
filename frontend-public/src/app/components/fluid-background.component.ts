import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostBinding,
  Inject,
  Input,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Grok-style Volumetric Light Background
 * 
 * Soft, atmospheric light rays flowing from right to left
 * with liquid-like cursor interaction
 */
@Component({
  selector: 'app-fluid-background',
  standalone: true,
  template: '<canvas #canvas class="fluid-canvas" aria-hidden="true"></canvas>',
  styles: [`
    :host {
      position: fixed;
      inset: 0;
      z-index: -2;
      pointer-events: none;
      display: block;
    }

    :host.embedded {
      position: absolute;
      inset: 0;
      z-index: 0;
      overflow: hidden;
      border-radius: inherit;
    }

    :host.embedded.edge-flow {
      inset: -20% 0 -20% -40%;
      overflow: visible;
      border-radius: 0;
      -webkit-mask-image:
        linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 20%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0) 80%);
      mask-image:
        linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 20%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0) 80%);
    }

    :host.embedded.edge-flow .fluid-canvas {
      transform: scale(1.2);
      transform-origin: right center;
    }

    .fluid-canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FluidBackgroundComponent implements AfterViewInit, OnDestroy {
  @Input() embedded = false;
  @Input() edgeFlow = false;

  @HostBinding('class.embedded')
  get embeddedClass(): boolean {
    return this.embedded;
  }

  @HostBinding('class.edge-flow')
  get edgeFlowClass(): boolean {
    return this.embedded && this.edgeFlow;
  }

  @ViewChild('canvas', { static: true })
  private readonly canvasRef!: ElementRef<HTMLCanvasElement>;

  private renderer: any = null;
  private scene: any = null;
  private camera: any = null;
  private geometry: any = null;
  private material: any = null;
  private mesh: any = null;

  private animationFrameId: number | null = null;
  private lastTime = 0;

  private readonly mouse = { x: 0.8, y: 0.5 };
  private readonly targetMouse = { x: 0.8, y: 0.5 };
  private readonly velocity = { x: 0, y: 0 };
  private readonly isBrowser: boolean;
  private isDestroyed = false;

  private readonly uniforms = {
    uTime: { value: 0 },
    uResolution: { value: { x: 1, y: 1 } },
    uMouse: { value: { x: 0.8, y: 0.5 } },
    uVelocity: { value: { x: 0, y: 0 } }
  };

  private readonly vertexShader = `
    void main() {
      gl_Position = vec4(position, 1.0);
    }
  `;

  // Grok-style volumetric light shader
  private readonly fragmentShader = `
    precision highp float;

    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec2 uMouse;
    uniform vec2 uVelocity;

    // Smooth noise for flowing effect
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    // Fractal brownian motion - smooth flowing noise
    float fbm(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;
      float frequency = 1.0;
      
      for (int i = 0; i < 5; i++) {
        value += amplitude * noise(p * frequency);
        amplitude *= 0.5;
        frequency *= 2.0;
      }
      
      return value;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uResolution.xy;
      float aspect = uResolution.x / uResolution.y;
      
      // Aspect-corrected coordinates
      vec2 uvAspect = vec2(uv.x * aspect, uv.y);
      vec2 mouseAspect = vec2(uMouse.x * aspect, uMouse.y);
      
      // ============================================
      // CURSOR LIQUID DISTORTION
      // ============================================
      
      float distToMouse = distance(uvAspect, mouseAspect);
      
      // Large soft influence area
      float influence = smoothstep(0.6, 0.0, distToMouse);
      influence = pow(influence, 1.5); // Soft falloff
      
      // Push direction from mouse
      vec2 pushDir = normalize(uvAspect - mouseAspect + 0.0001);
      
      // Velocity-based drag
      float speed = length(uVelocity) * 5.0;
      vec2 velDir = normalize(uVelocity + vec2(0.0001));
      
      // Liquid displacement - pushes the light field
      vec2 liquidOffset = pushDir * influence * 0.15;
      liquidOffset += velDir * speed * influence * 0.1;
      
      // Apply distortion
      vec2 distortedUV = uv + liquidOffset;
      
      // ============================================
      // FLOWING LIGHT RAYS (Grok-style)
      // ============================================
      
      // Base flow - moves right to left
      float flowTime = uTime * 0.15;
      
      // Create soft flowing shapes using sin waves + noise
      vec2 flowUV = distortedUV;
      flowUV.x -= flowTime;
      
      // Multiple soft light ray layers
      float rays = 0.0;
      
      // Layer 1: Primary large soft rays
      float ray1 = sin(flowUV.y * 3.0 + flowUV.x * 0.5 + uTime * 0.3) * 0.5 + 0.5;
      ray1 *= sin(flowUV.y * 1.5 - flowUV.x * 0.3 + uTime * 0.2) * 0.5 + 0.5;
      ray1 = pow(ray1, 2.0);
      ray1 *= fbm(flowUV * 1.5 + uTime * 0.1);
      rays += ray1 * 0.6;
      
      // Layer 2: Secondary flowing shapes
      vec2 flow2 = flowUV * 1.3;
      flow2.x -= uTime * 0.08;
      float ray2 = sin(flow2.y * 4.0 + flow2.x * 0.8) * 0.5 + 0.5;
      ray2 *= fbm(flow2 * 2.0 - uTime * 0.05);
      ray2 = pow(ray2, 1.5);
      rays += ray2 * 0.4;
      
      // Layer 3: Fine detail wisps
      vec2 flow3 = flowUV * 2.0;
      flow3.x -= uTime * 0.2;
      float ray3 = fbm(flow3 * 3.0 + uTime * 0.15);
      ray3 = smoothstep(0.3, 0.7, ray3);
      rays += ray3 * 0.25;
      
      // ============================================
      // VOLUMETRIC GLOW FROM RIGHT
      // ============================================
      
      // Main gradient: bright on right, dark on left
      float rightGlow = pow(distortedUV.x, 1.5);
      
      // Soft gaussian falloff from right edge
      float edgeFalloff = exp(-pow((1.0 - distortedUV.x) * 2.0, 2.0));
      
      // Combined volumetric intensity
      float volumetric = mix(rightGlow, edgeFalloff, 0.5);
      volumetric *= 1.5;
      
      // Add cursor-induced glow boost
      float cursorGlow = influence * 0.4;
      volumetric += cursorGlow;
      
      // ============================================
      // ATMOSPHERIC COLOR PALETTE
      // ============================================
      
      // Deep space black
      vec3 darkSpace = vec3(0.0, 0.02, 0.06);
      
      // Deep blue atmosphere
      vec3 deepBlue = vec3(0.05, 0.12, 0.25);
      
      // Soft blue glow
      vec3 softBlue = vec3(0.2, 0.45, 0.75);
      
      // Bright cyan-white light
      vec3 lightCyan = vec3(0.6, 0.85, 1.0);
      
      // Pure white core
      vec3 pureWhite = vec3(1.0, 1.0, 1.0);
      
      // Gradient based on position + volumetric
      float colorMix = volumetric * (0.7 + rays * 0.5);
      
      vec3 color = darkSpace;
      color = mix(color, deepBlue, smoothstep(0.0, 0.2, colorMix));
      color = mix(color, softBlue, smoothstep(0.15, 0.45, colorMix));
      color = mix(color, lightCyan, smoothstep(0.35, 0.7, colorMix));
      color = mix(color, pureWhite, smoothstep(0.6, 1.0, colorMix));
      
      // ============================================
      // FLOWING LIGHT MODULATION
      // ============================================
      
      // Rays affect brightness
      float rayBrightness = rays * volumetric;
      color *= 1.0 + rayBrightness * 0.8;
      
      // Add luminous highlights
      float highlights = smoothstep(0.5, 0.9, rays) * volumetric;
      color += pureWhite * highlights * 0.5;
      
      // Soft pulsing glow
      float pulse = sin(uTime * 0.8) * 0.1 + 0.9;
      color *= pulse;
      
      // Edge bloom on right side
      float edgeBloom = smoothstep(0.7, 1.0, distortedUV.x);
      color += lightCyan * edgeBloom * 0.3;
      
      // Cursor interaction highlight
      float cursorHighlight = influence * speed * 0.5;
      color += pureWhite * cursorHighlight;
      
      // ============================================
      // FINAL OUTPUT
      // ============================================
      
      // Soft alpha based on volumetric
      float alpha = smoothstep(0.02, 0.3, volumetric);
      alpha = min(alpha, 0.95);
      
      // Boost alpha where rays are strong
      alpha += rays * volumetric * 0.2;
      alpha = min(alpha, 1.0);
      
      gl_FragColor = vec4(color, alpha);
    }
  `;

  private readonly handleResize = () => this.resize();
  private readonly handlePointerMove = (event: PointerEvent) => {
    // Use window coordinates for global mouse tracking
    const x = event.clientX / window.innerWidth;
    const y = 1.0 - (event.clientY / window.innerHeight); // Flip Y
    this.targetMouse.x = Math.max(0, Math.min(1, x));
    this.targetMouse.y = Math.max(0, Math.min(1, y));
  };

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    private readonly hostRef: ElementRef<HTMLElement>,
    private readonly zone: NgZone
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }

    try {
      this.zone.runOutsideAngular(() => {
        void this.initializeRenderer().then(() => {
          if (this.isDestroyed || !this.renderer) {
            return;
          }

          this.startAnimationLoop();
          window.addEventListener('resize', this.handleResize, { passive: true });
          window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
        });
      });
    } catch {
      this.destroyResources();
    }
  }

  ngOnDestroy(): void {
    this.destroyResources();
  }

  private async initializeRenderer(): Promise<void> {
    const THREE = await import('three');
    if (this.isDestroyed) {
      return;
    }

    const canvas = this.canvasRef.nativeElement;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
      premultipliedAlpha: true
    });

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.uniforms.uResolution.value = new THREE.Vector2(1, 1);
    this.uniforms.uMouse.value = new THREE.Vector2(0.8, 0.5);
    this.uniforms.uVelocity.value = new THREE.Vector2(0, 0);

    this.geometry = new THREE.PlaneGeometry(2, 2);

    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: this.vertexShader,
      fragmentShader: this.fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.scene.add(this.mesh);

    this.resize();
  }

  private startAnimationLoop(): void {
    const animate = (timeMs: number) => {
      if (!this.renderer || !this.scene || !this.camera) {
        return;
      }

      const now = timeMs * 0.001;
      const delta = Math.min(0.05, now - this.lastTime);
      this.lastTime = now;

      this.uniforms.uTime.value = now;

      // Store previous for velocity
      const prevX = this.mouse.x;
      const prevY = this.mouse.y;

      // Smooth mouse interpolation - FASTER response
      const lerpSpeed = 12.0;
      const lerpFactor = 1.0 - Math.exp(-lerpSpeed * delta);
      this.mouse.x += (this.targetMouse.x - this.mouse.x) * lerpFactor;
      this.mouse.y += (this.targetMouse.y - this.mouse.y) * lerpFactor;

      // Calculate velocity
      const velX = (this.mouse.x - prevX) / Math.max(delta, 0.001);
      const velY = (this.mouse.y - prevY) / Math.max(delta, 0.001);
      
      // Smooth velocity with less damping for more responsiveness
      this.velocity.x += (velX - this.velocity.x) * 0.5;
      this.velocity.y += (velY - this.velocity.y) * 0.5;

      // Update uniforms
      const mouseUniform = this.uniforms.uMouse.value as any;
      if (mouseUniform.set) {
        mouseUniform.set(this.mouse.x, this.mouse.y);
      } else {
        mouseUniform.x = this.mouse.x;
        mouseUniform.y = this.mouse.y;
      }

      const velUniform = this.uniforms.uVelocity.value as any;
      if (velUniform.set) {
        velUniform.set(this.velocity.x, this.velocity.y);
      } else {
        velUniform.x = this.velocity.x;
        velUniform.y = this.velocity.y;
      }

      this.renderer.render(this.scene, this.camera);
      this.animationFrameId = requestAnimationFrame(animate);
    };

    this.animationFrameId = requestAnimationFrame(animate);
  }

  private resize(): void {
    if (!this.renderer) {
      return;
    }

    const { width, height } = this.getBounds();

    this.renderer.setSize(width, height, false);
    const resolutionUniform = this.uniforms.uResolution.value as any;
    if (resolutionUniform.set) {
      resolutionUniform.set(width, height);
    } else {
      resolutionUniform.x = width;
      resolutionUniform.y = height;
    }
  }

  private getBounds(): { width: number; height: number; left: number; top: number } {
    if (this.embedded) {
      const rect = this.hostRef.nativeElement.getBoundingClientRect();
      return {
        width: Math.max(rect.width, 1),
        height: Math.max(rect.height, 1),
        left: rect.left,
        top: rect.top
      };
    }

    return {
      width: Math.max(window.innerWidth, 1),
      height: Math.max(window.innerHeight, 1),
      left: 0,
      top: 0
    };
  }

  private destroyResources(): void {
    this.isDestroyed = true;

    if (!this.isBrowser) {
      return;
    }

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.geometry?.dispose();
    this.material?.dispose();

    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
    }

    this.mesh = null;
    this.geometry = null;
    this.material = null;
    this.camera = null;
    this.scene = null;
    this.renderer = null;
  }
}
