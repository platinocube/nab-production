import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface CinemaStage3DProps {
  scrollContainerId?: string;
}

export function CinemaStage3D({ scrollContainerId = 'nab-scroll-root' }: CinemaStage3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x101317, 0.042);

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.2, 10.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Studio Lighting (warm champagne key + cool optical cyan rim + subtle fill)
    const ambientLight = new THREE.AmbientLight(0xd4b98a, 0.35);
    scene.add(ambientLight);

    const goldKeyLight = new THREE.DirectionalLight(0xe8d5b0, 2.2);
    goldKeyLight.position.set(6, 7, 6);
    scene.add(goldKeyLight);

    const cyanRimLight = new THREE.PointLight(0x59b7d9, 3.8, 28);
    cyanRimLight.position.set(-5, -2, 4);
    scene.add(cyanRimLight);

    const warmSpotLight = new THREE.PointLight(0xd4b98a, 3.2, 32);
    warmSpotLight.position.set(4, 3, 2);
    scene.add(warmSpotLight);

    // Master rig groups
    const lensAssembly = new THREE.Group();
    lensAssembly.position.set(2.4, 0.1, 0);
    scene.add(lensAssembly);

    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4b98a,
      metalness: 0.88,
      roughness: 0.24,
    });

    const gunmetalMaterial = new THREE.MeshStandardMaterial({
      color: 0x1e242c,
      metalness: 0.92,
      roughness: 0.32,
    });

    const cyanGlassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x59b7d9,
      metalness: 0.1,
      roughness: 0.08,
      transmission: 0.65,
      transparent: true,
      opacity: 0.36,
      ior: 1.5,
    });

    // Concentric camera lens / aperture rings
    const outerRingGeo = new THREE.TorusGeometry(2.35, 0.075, 24, 96);
    const outerRing = new THREE.Mesh(outerRingGeo, gunmetalMaterial);
    lensAssembly.add(outerRing);

    const goldRingGeo = new THREE.TorusGeometry(1.92, 0.045, 24, 96);
    const goldRing = new THREE.Mesh(goldRingGeo, goldMaterial);
    goldRing.position.z = 0.22;
    lensAssembly.add(goldRing);

    const innerRingGeo = new THREE.TorusGeometry(1.42, 0.032, 20, 84);
    const innerRing = new THREE.Mesh(innerRingGeo, gunmetalMaterial);
    innerRing.position.z = 0.45;
    lensAssembly.add(innerRing);

    const lensGlassGeo = new THREE.CircleGeometry(1.32, 64);
    const lensGlass = new THREE.Mesh(lensGlassGeo, cyanGlassMaterial);
    lensGlass.position.z = 0.32;
    lensAssembly.add(lensGlass);

    // Precision aperture blades around the center
    const bladeGroup = new THREE.Group();
    bladeGroup.position.z = 0.28;
    const bladeGeo = new THREE.BoxGeometry(0.92, 0.16, 0.025);
    for (let i = 0; i < 8; i++) {
      const blade = new THREE.Mesh(bladeGeo, gunmetalMaterial);
      const angle = (i / 8) * Math.PI * 2;
      blade.position.set(Math.cos(angle) * 1.12, Math.sin(angle) * 1.12, 0);
      blade.rotation.z = angle + 0.52;
      bladeGroup.add(blade);
    }
    lensAssembly.add(bladeGroup);

    // Floating 3D cinema / photo / reel frames arranged along Z-depth
    const framesGroup = new THREE.Group();
    scene.add(framesGroup);

    const frameSpecs = [
      { w: 2.8, h: 1.6, x: -3.4, y: 1.6, z: -4.5, rx: 0.14, ry: 0.38 },
      { w: 1.4, h: 2.3, x: 3.6, y: -1.3, z: -8.5, rx: -0.1, ry: -0.35 },
      { w: 2.6, h: 1.5, x: -3.1, y: -1.4, z: -13.0, rx: 0.08, ry: 0.42 },
      { w: 1.6, h: 2.2, x: 3.2, y: 1.5, z: -17.5, rx: -0.12, ry: -0.28 },
      { w: 3.0, h: 1.7, x: 0.2, y: 0.1, z: -22.5, rx: 0.04, ry: 0.12 },
    ];

    const frameGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b212a,
      metalness: 0.35,
      roughness: 0.2,
      transparent: true,
      opacity: 0.55,
    });

    const frameMeshes: THREE.Group[] = [];
    const disposableGeos: THREE.BufferGeometry[] = [
      outerRingGeo,
      goldRingGeo,
      innerRingGeo,
      lensGlassGeo,
      bladeGeo,
    ];

    frameSpecs.forEach((spec, idx) => {
      const frame = new THREE.Group();
      const planeGeo = new THREE.PlaneGeometry(spec.w, spec.h);
      const edgesGeo = new THREE.EdgesGeometry(planeGeo);
      disposableGeos.push(planeGeo, edgesGeo);

      const panel = new THREE.Mesh(planeGeo, frameGlassMat);
      const borderMat = new THREE.LineBasicMaterial({
        color: idx % 2 === 0 ? 0xd4b98a : 0x59b7d9,
        transparent: true,
        opacity: 0.65,
      });
      const wireframe = new THREE.LineSegments(edgesGeo, borderMat);
      wireframe.position.z = 0.01;

      // Film sprocket ticks on top & bottom
      const stripGeo = new THREE.BoxGeometry(spec.w * 0.92, 0.035, 0.02);
      disposableGeos.push(stripGeo);
      const topBar = new THREE.Mesh(stripGeo, goldMaterial);
      topBar.position.y = spec.h / 2 + 0.08;
      const bottomBar = new THREE.Mesh(stripGeo, goldMaterial);
      bottomBar.position.y = -spec.h / 2 - 0.08;

      frame.add(panel, wireframe, topBar, bottomBar);
      frame.position.set(spec.x, spec.y, spec.z);
      frame.rotation.set(spec.rx, spec.ry, 0);
      framesGroup.add(frame);
      frameMeshes.push(frame);
    });

    // Atmospheric cinema dust particles
    const particleCount = 260;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 22;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      particlePositions[i * 3 + 2] = Math.random() * -28 + 6;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    disposableGeos.push(particleGeo);

    const particleMat = new THREE.PointsMaterial({
      color: 0xe8d5b0,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Mouse pointer parallax
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // GSAP Scroll-driven 3D camera & object timeline
    const scrollState = {
      camZ: 10.5,
      camX: 0,
      camY: 0.2,
      lensRotY: -0.25,
      lensRotX: 0.12,
      lensX: 2.4,
      framesTwist: 0,
    };

    let ctx: gsap.Context | null = null;
    if (!prefersReducedMotion) {
      ctx = gsap.context(() => {
        const triggerEl = document.getElementById(scrollContainerId) || document.body;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: triggerEl,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.1,
          },
        });

        tl.to(scrollState, {
          camZ: 2.5,
          camX: -1.4,
          camY: 0.5,
          lensX: -2.2,
          lensRotY: 0.85,
          lensRotX: -0.25,
          framesTwist: 0.4,
          ease: 'none',
          duration: 1,
        })
          .to(scrollState, {
            camZ: -9.5,
            camX: 1.2,
            camY: -0.4,
            lensX: 0.5,
            lensRotY: 2.2,
            lensRotX: 0.35,
            framesTwist: 1.0,
            ease: 'none',
            duration: 1.2,
          })
          .to(scrollState, {
            camZ: -18.5,
            camX: 0,
            camY: 0.15,
            lensRotY: 3.4,
            framesTwist: 1.6,
            ease: 'none',
            duration: 1,
          });
      });
    }

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      camera.position.x = scrollState.camX + pointer.x * 0.45;
      camera.position.y = scrollState.camY - pointer.y * 0.35;
      camera.position.z = scrollState.camZ;
      camera.lookAt(pointer.x * 0.25, -pointer.y * 0.2, scrollState.camZ - 9);

      lensAssembly.position.x = scrollState.lensX;
      lensAssembly.rotation.y = scrollState.lensRotY + pointer.x * 0.22;
      lensAssembly.rotation.x = scrollState.lensRotX + pointer.y * 0.16;

      if (!prefersReducedMotion) {
        outerRing.rotation.z = elapsed * 0.08;
        goldRing.rotation.z = -elapsed * 0.14;
        bladeGroup.rotation.z = elapsed * 0.1 + scrollState.framesTwist * 0.6;
        particles.rotation.y = elapsed * 0.015;

        frameMeshes.forEach((fm, idx) => {
          fm.position.y += Math.sin(elapsed * 0.7 + idx * 1.3) * 0.0018;
          fm.rotation.y += Math.sin(elapsed * 0.35 + idx) * 0.0007;
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      ctx?.revert();
      disposableGeos.forEach((g) => g.dispose());
      goldMaterial.dispose();
      gunmetalMaterial.dispose();
      cyanGlassMaterial.dispose();
      frameGlassMat.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollContainerId]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none opacity-85"
    />
  );
}
