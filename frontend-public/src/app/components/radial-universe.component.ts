import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Inject,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

type ThreeModule = typeof import('three');

interface UniverseNode {
  id: string;
  title: string;
  description: string;
  route: string;
  isPlaceholder: boolean;
  angle?: number;
  radius?: number;
}

interface NodeRuntime {
  data: UniverseNode;
  mesh: any;
  baseScale: number;
  depthScale: number;
  depthFactor: number;
}

@Component({
  selector: 'app-radial-universe',
  standalone: true,
  template: `
    <div #container class="radial-universe" [class.is-hovering]="isHovering">
      <canvas #canvas class="radial-universe__canvas" aria-label="Interactive universe map"></canvas>

      @if (tooltipVisible) {
        <div
          class="radial-universe__tooltip"
          [style.left.px]="tooltipX"
          [style.top.px]="tooltipY"
        >
          <p class="radial-universe__tooltip-title">{{ tooltipTitle }}</p>
          <p class="radial-universe__tooltip-desc">{{ tooltipDescription }}</p>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .radial-universe {
      position: relative;
      width: 100%;
      min-height: 530px;
      height: clamp(530px, 65.5vw, 812px);
      border-radius: 0;
      background: #000;
      border: 0;
      overflow: hidden;
      backdrop-filter: none;
    }

    .radial-universe__canvas {
      width: 100%;
      height: 100%;
      display: block;
      cursor: default;
      touch-action: none;
    }

    .radial-universe.is-hovering .radial-universe__canvas {
      cursor: pointer;
    }

    .radial-universe__tooltip {
      position: absolute;
      z-index: 3;
      pointer-events: none;
      transform: translate3d(-50%, calc(-100% - 12px), 0);
      min-width: 220px;
      max-width: min(320px, calc(100% - 24px));
      border-radius: 0.9rem;
      border: 1px solid rgba(99, 228, 255, 0.38);
      background: rgba(7, 10, 16, 0.92);
      box-shadow:
        0 0 24px rgba(99, 228, 255, 0.18),
        inset 0 0 0 1px rgba(255, 255, 255, 0.05);
      padding: 0.7rem 0.82rem;
    }

    .radial-universe__tooltip-title {
      margin: 0;
      color: rgba(240, 248, 255, 0.95);
      font-size: 0.76rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      font-weight: 600;
    }

    .radial-universe__tooltip-desc {
      margin: 0.42rem 0 0;
      color: rgba(223, 236, 255, 0.72);
      font-size: 0.78rem;
      line-height: 1.38;
    }

    @media (max-width: 768px) {
      .radial-universe {
        min-height: 468px;
      }

      .radial-universe__tooltip {
        min-width: 190px;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RadialUniverseComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true })
  private readonly canvasRef!: ElementRef<HTMLCanvasElement>;

  @ViewChild('container', { static: true })
  private readonly containerRef!: ElementRef<HTMLElement>;

  tooltipVisible = false;
  tooltipTitle = '';
  tooltipDescription = '';
  tooltipX = 0;
  tooltipY = 0;
  isHovering = false;

  private readonly isBrowser: boolean;
  private readonly supportsReducedMotion: boolean;

  private three: ThreeModule | null = null;
  private renderer: any = null;
  private scene: any = null;
  private camera: any = null;
  private controls: any = null;
  private rootGroup: any = null;
  private lineGeometry: any = null;
  private lineMaterial: any = null;
  private lineMesh: any = null;
  private line2Ctor: any = null;
  private lineGeometryCtor: any = null;
  private lineMaterialCtor: any = null;
  private nodeGeometry: any = null;
  private nodeMaterialActive: any = null;
  private nodeMaterialPlaceholder: any = null;
  private readonly nodeHalfSize = 0.024;

  private animationFrameId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private raycaster: any = { setFromCamera: () => undefined, intersectObjects: () => [] };
  private pointerNdc = { x: 0, y: 0 };
  private pointerClient = { x: 0, y: 0 };
  private pointerInside = false;
  private currentHoveredId: string | null = null;
  private readonly interactiveMeshes: any[] = [];
  private readonly meshRuntimeLookup = new Map<any, NodeRuntime>();

  private readonly nodeRuntimes: NodeRuntime[] = [];
  private readonly routePool = [
    '/platform',
    '/solutions',
    '/products',
    '/use-cases',
    '/models',
    '/research',
    '/insights',
    '/about',
    '/contact'
  ];

  private readonly nodes: UniverseNode[] = this.buildNodeData(64);

  private orbitTime = 0;
  private lastTick = 0;
  private disposed = false;
  private worldWidth = 320;
  private worldHeight = 200;
  private readonly autoRotateSpeed = 0.06;

  private readonly handlePointerMove = (event: PointerEvent) => {
    if (!this.renderer || !this.camera) {
      return;
    }

    const rect = this.containerRef.nativeElement.getBoundingClientRect();
    const localX = event.clientX - rect.left;
    const localY = event.clientY - rect.top;

    this.pointerInside = localX >= 0 && localX <= rect.width && localY >= 0 && localY <= rect.height;
    this.pointerClient.x = localX;
    this.pointerClient.y = localY;

    if (!this.pointerInside) {
      this.clearHoverState();
      return;
    }

    const clampedX = Math.max(0, Math.min(rect.width, localX));
    const clampedY = Math.max(0, Math.min(rect.height, localY));

    this.pointerNdc.x = (clampedX / Math.max(rect.width, 1)) * 2 - 1;
    this.pointerNdc.y = -((clampedY / Math.max(rect.height, 1)) * 2 - 1);

    this.updateHoverFromPointer();
  };

  private readonly handlePointerLeave = () => {
    this.pointerInside = false;
    this.clearHoverState();
  };

  private readonly handlePointerClick = () => {
    if (!this.currentHoveredId) {
      return;
    }

    const runtime = this.nodeRuntimes.find((node) => node.data.id === this.currentHoveredId);
    if (!runtime || runtime.data.isPlaceholder || !runtime.data.route) {
      return;
    }

    this.zone.run(() => {
      void this.router.navigateByUrl(runtime.data.route);
    });
  };

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    private readonly router: Router,
    private readonly zone: NgZone,
    private readonly cdr: ChangeDetectorRef
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.supportsReducedMotion = this.isBrowser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      void this.initializeScene();
    });
  }

  ngOnDestroy(): void {
    this.disposeAll();
  }

  private async initializeScene(): Promise<void> {
    try {
      const [THREE, orbitControlsModule, line2Module, lineGeometryModule, lineMaterialModule] = await Promise.all([
        import('three'),
        import('three/examples/jsm/controls/OrbitControls.js'),
        import('three/examples/jsm/lines/Line2.js'),
        import('three/examples/jsm/lines/LineGeometry.js'),
        import('three/examples/jsm/lines/LineMaterial.js')
      ]);
      if (this.disposed) {
        return;
      }

      this.three = THREE;
      this.line2Ctor = line2Module.Line2;
      this.lineGeometryCtor = lineGeometryModule.LineGeometry;
      this.lineMaterialCtor = lineMaterialModule.LineMaterial;
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(25, 1, 0.1, 1000);
      this.camera.position.z = 15;
      this.camera.position.x = 0;
      this.camera.position.y = 0;

      this.rootGroup = new THREE.Group();
      this.rootGroup.rotation.x = -0.2;
      this.scene.add(this.rootGroup);

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvasRef.nativeElement,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.9));

      this.raycaster = new THREE.Raycaster();
      const OrbitControls = orbitControlsModule.OrbitControls;
      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.08;
      this.controls.enableZoom = false;
      this.controls.enablePan = false;
      this.controls.autoRotate = false;
      this.controls.rotateSpeed = 0.55;
      this.controls.target.set(0, 0, 0);
      this.controls.update();

      this.buildUniverseGeometry();
      this.resize();
      this.attachListeners();
      this.startLoop();
    } catch {
      this.disposeAll();
    }
  }

  private buildUniverseGeometry(): void {
    const THREE = this.three;
    if (!THREE || !this.rootGroup || !this.line2Ctor || !this.lineGeometryCtor || !this.lineMaterialCtor) {
      return;
    }

    this.disposeUniverseGeometry();

    const maxRadius = Math.min(this.worldWidth, this.worldHeight) * 0.4;
    const minRadius = maxRadius * 0.44;
    const depthSpread = maxRadius * 0.85;

    const linePositions = new Float32Array(this.nodes.length * 2 * 3);
    const lineColors = new Float32Array(this.nodes.length * 2 * 3);

    this.nodeGeometry = new THREE.BoxGeometry(
      this.nodeHalfSize * 2,
      this.nodeHalfSize * 2,
      this.nodeHalfSize * 2
    );
    this.nodeMaterialActive = new THREE.MeshBasicMaterial({
      color: 0xAAD5F0,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: true,
      toneMapped: false
    });
    this.nodeMaterialPlaceholder = new THREE.MeshBasicMaterial({
      color: 0x61666f,
      transparent: true,
      opacity: 0.55,
      blending: THREE.NormalBlending,
      depthWrite: true,
      toneMapped: false
    });

    this.nodeRuntimes.length = 0;
    this.interactiveMeshes.length = 0;
    this.meshRuntimeLookup.clear();

    let minDistance = Number.POSITIVE_INFINITY;
    let maxDistance = Number.NEGATIVE_INFINITY;
    const cameraPosition = this.camera.position;

    this.nodes.forEach((node, index) => {
      const jitter = this.seeded(index + 11);
      const angle = node.angle ?? (Math.PI * 2 * index) / this.nodes.length + (jitter - 0.5) * 0.18;
      const radiusFactor = minRadius + (maxRadius - minRadius) * (node.radius ?? (0.16 + this.seeded(index + 37) * 0.84));
      const z = (this.seeded(index + 73) - 0.5) * 2 * depthSpread;

      const x = Math.cos(angle) * radiusFactor;
      const y = Math.sin(angle) * radiusFactor;

      const material = node.isPlaceholder ? this.nodeMaterialPlaceholder : this.nodeMaterialActive;
      const mesh = new THREE.Mesh(this.nodeGeometry, material);
      mesh.position.set(x, y, z);

      const distanceToCamera = cameraPosition.distanceTo(mesh.position);
      minDistance = Math.min(minDistance, distanceToCamera);
      maxDistance = Math.max(maxDistance, distanceToCamera);

      mesh.scale.setScalar(1);

      this.rootGroup.add(mesh);

      this.nodeRuntimes.push({
        data: node,
        mesh,
        baseScale: 1,
        depthScale: 1,
        depthFactor: 0
      });

      this.interactiveMeshes.push(mesh);
    });

    const distanceRange = Math.max(0.0001, maxDistance - minDistance);
    this.nodeRuntimes.forEach((runtime, index) => {
      const distanceToCamera = cameraPosition.distanceTo(runtime.mesh.position);
      const distanceNormalized = (distanceToCamera - minDistance) / distanceRange;
      const depthFactor = 1 - distanceNormalized;
      const depthScale = 0.48 + depthFactor * 1.35;
      runtime.baseScale = depthScale;
      runtime.depthScale = depthScale;
      runtime.depthFactor = depthFactor;
      runtime.mesh.scale.setScalar(depthScale);
      this.meshRuntimeLookup.set(runtime.mesh, runtime);

      const lineOffset = index * 6;
      linePositions[lineOffset] = 0;
      linePositions[lineOffset + 1] = 0;
      linePositions[lineOffset + 2] = 0;

      const endpoint = runtime.mesh.position.clone();
      const direction = endpoint.clone().normalize();
      const capOffset = this.nodeHalfSize * depthScale;
      endpoint.addScaledVector(direction, -capOffset);

      linePositions[lineOffset + 3] = endpoint.x;
      linePositions[lineOffset + 4] = endpoint.y;
      linePositions[lineOffset + 5] = endpoint.z;

      const colorOffset = index * 6;
      lineColors[colorOffset] = 0.06;
      lineColors[colorOffset + 1] = 0.06;
      lineColors[colorOffset + 2] = 0.06;

      const tipTone = 0.1 + depthFactor * 0.12;
      lineColors[colorOffset + 3] = tipTone;
      lineColors[colorOffset + 4] = tipTone;
      lineColors[colorOffset + 5] = tipTone;
    });

    this.lineGeometry = new this.lineGeometryCtor();
    this.lineGeometry.setPositions(Array.from(linePositions));
    this.lineGeometry.setColors(Array.from(lineColors));

    this.lineMaterial = new this.lineMaterialCtor({
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      depthTest: true,
      linewidth: 0.75,
      toneMapped: false
    });

    const viewport = this.getViewport();
    this.lineMaterial.resolution.set(viewport.width, viewport.height);

    this.lineMesh = new this.line2Ctor(this.lineGeometry, this.lineMaterial);
    this.lineMesh.renderOrder = 1;
    this.lineMesh.frustumCulled = false;
    this.rootGroup.add(this.lineMesh);
  }

  private updateHoverFromPointer(): void {
    if (!this.pointerInside || !this.raycaster || !this.camera || !this.nodeRuntimes.length) {
      this.clearHoverState();
      return;
    }

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);

    if (!hits.length) {
      this.clearHoverState();
      return;
    }

    const mesh = hits[0].object;
    const runtime = this.meshRuntimeLookup.get(mesh);
    if (!runtime) {
      this.clearHoverState();
      return;
    }

    if (runtime.data.isPlaceholder) {
      this.clearHoverState();
      return;
    }

    this.currentHoveredId = runtime.data.id;
    this.isHovering = true;
    this.tooltipVisible = true;
    this.tooltipTitle = runtime.data.title;
    this.tooltipDescription = runtime.data.description;
    this.tooltipX = this.pointerClient.x;
    this.tooltipY = this.pointerClient.y;
    this.cdr.markForCheck();
  }

  private clearHoverState(): void {
    if (!this.currentHoveredId && !this.tooltipVisible) {
      return;
    }

    this.currentHoveredId = null;
    this.isHovering = false;
    this.tooltipVisible = false;
    this.cdr.markForCheck();
  }

  private startLoop(): void {
    const animate = (timeMs: number) => {
      if (!this.renderer || !this.scene || !this.camera || !this.rootGroup) {
        return;
      }

      const now = timeMs * 0.001;
      const dt = Math.min(0.045, Math.max(0.001, now - this.lastTick));
      this.lastTick = now;
      this.orbitTime += dt;
      if (!this.currentHoveredId) {
        this.rootGroup.rotation.y += this.autoRotateSpeed * dt;
      }
      this.controls?.update();

      const motionFactor = this.supportsReducedMotion ? 0.32 : 1;
      const breathe = Math.sin(this.orbitTime * 0.7) * 0.9 * motionFactor;
      this.nodeRuntimes.forEach((runtime) => {
        const hovered = runtime.data.id === this.currentHoveredId;
        const subtleScale = runtime.baseScale * (1 + (breathe * 0.007 * runtime.depthFactor));
        runtime.mesh.scale.setScalar(subtleScale + (hovered ? 0.06 : 0));
      });

      if (this.pointerInside) {
        this.updateHoverFromPointer();
      }

      this.renderer.render(this.scene, this.camera);
      this.animationFrameId = requestAnimationFrame(animate);
    };

    this.animationFrameId = requestAnimationFrame(animate);
  }

  private attachListeners(): void {
    const domElement = this.renderer.domElement as HTMLCanvasElement;
    domElement.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    domElement.addEventListener('pointerleave', this.handlePointerLeave, { passive: true });
    domElement.addEventListener('click', this.handlePointerClick);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.containerRef.nativeElement);
    window.addEventListener('resize', this.resize, { passive: true });
  }

  private readonly resize = () => {
    if (!this.renderer || !this.camera) {
      return;
    }

    const viewport = this.getViewport();
    this.renderer.setSize(viewport.width, viewport.height, false);

    this.camera.aspect = viewport.width / viewport.height;
    this.camera.updateProjectionMatrix();
    this.controls?.update();
    this.lineMaterial?.resolution?.set?.(viewport.width, viewport.height);

    const verticalFovRadians = (this.camera.fov * Math.PI) / 180;
    this.worldHeight = 2 * Math.tan(verticalFovRadians / 2) * this.camera.position.z;
    this.worldWidth = this.worldHeight * this.camera.aspect;

    this.buildUniverseGeometry();
  };

  private getViewport(): { width: number; height: number } {
    const rect = this.containerRef.nativeElement.getBoundingClientRect();
    return {
      width: Math.max(1, rect.width),
      height: Math.max(1, rect.height)
    };
  }

  private disposeUniverseGeometry(): void {
    if (this.rootGroup && this.lineMesh) {
      this.rootGroup.remove(this.lineMesh);
    }

    this.lineGeometry?.dispose();
    this.lineMaterial?.dispose();
    this.nodeGeometry?.dispose();
    this.nodeMaterialActive?.dispose();
    this.nodeMaterialPlaceholder?.dispose();
    this.lineGeometry = null;
    this.lineMaterial = null;
    this.lineMesh = null;
    this.nodeGeometry = null;
    this.nodeMaterialActive = null;
    this.nodeMaterialPlaceholder = null;
    this.interactiveMeshes.length = 0;
    this.meshRuntimeLookup.clear();

    this.nodeRuntimes.forEach((runtime) => {
      this.rootGroup?.remove(runtime.mesh);
    });

    this.nodeRuntimes.length = 0;
  }

  private disposeAll(): void {
    if (this.disposed) {
      return;
    }

    this.disposed = true;

    if (!this.isBrowser) {
      return;
    }

    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    const domElement = this.renderer?.domElement as HTMLCanvasElement | undefined;
    domElement?.removeEventListener('pointermove', this.handlePointerMove);
    domElement?.removeEventListener('pointerleave', this.handlePointerLeave);
    domElement?.removeEventListener('click', this.handlePointerClick);
    window.removeEventListener('resize', this.resize);

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.disposeUniverseGeometry();

    if (this.rootGroup && this.scene) {
      this.scene.remove(this.rootGroup);
    }

    this.controls?.dispose?.();
    this.controls = null;

    this.renderer?.dispose();
    this.renderer?.forceContextLoss?.();

    this.rootGroup = null;
    this.camera = null;
    this.scene = null;
    this.renderer = null;
    this.three = null;
  }

  private buildNodeData(count: number): UniverseNode[] {
    return Array.from({ length: count }, (_, index) => {
      const id = `radial-node-${index + 1}`;
      const sector = ['Trust', 'Governance', 'Telemetry', 'Policy', 'Response', 'Assurance'][index % 6];
      const isPlaceholder = index % 2 === 1;
      const angleJitter = (this.seeded(index + 113) - 0.5) * 0.32;
      const radiusBias = 0.34 + this.seeded(index + 197) * 0.66;

      return {
        id,
        title: isPlaceholder ? '' : `${sector} Vector ${String(index + 1).padStart(2, '0')}`,
        description: isPlaceholder
          ? ''
          : 'AI-native control signal with live route intelligence and policy depth correlation.',
        route: isPlaceholder ? '' : this.routePool[index % this.routePool.length],
        isPlaceholder,
        angle: (Math.PI * 2 * index) / count + angleJitter,
        radius: radiusBias
      };
    });
  }

  private seeded(seed: number): number {
    const value = Math.sin(seed * 12.9898) * 43758.5453123;
    return value - Math.floor(value);
  }
}