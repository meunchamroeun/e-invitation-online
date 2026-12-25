"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ThreeWorldCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = window.innerWidth;
    let height = window.innerHeight;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf7f2e8, 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    camera.position.set(0, 0.4, 11);

    // Luxury 3-point lighting
    const ambient = new THREE.AmbientLight(0xfff4df, 0.9);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xffe1a8, 2.4);
    sunLight.position.set(6, 8, 10);
    scene.add(sunLight);

    const accentLight = new THREE.PointLight(0x9b1f29, 3.5, 30);
    accentLight.position.set(-6, -2, 6);
    scene.add(accentLight);

    const rimLight = new THREE.PointLight(0xf3c86a, 4.0, 28);
    rimLight.position.set(4, 3, -4);
    scene.add(rimLight);

    // Materials
    const goldMetal = new THREE.MeshStandardMaterial({
      color: 0xd9ab4e,
      metalness: 0.92,
      roughness: 0.16,
      envMapIntensity: 1.4,
    });

    const roseGoldMetal = new THREE.MeshStandardMaterial({
      color: 0xe6be8a,
      metalness: 0.85,
      roughness: 0.22,
      envMapIntensity: 1.3,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff5e4,
      metalness: 0.05,
      roughness: 0.06,
      transmission: 0.86,
      thickness: 1.4,
      ior: 1.45,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      iridescence: 0.75,
      iridescenceIOR: 1.3,
      envMapIntensity: 1.5,
    });

    // --- 1. Central 3D Sacred Lotus & Mandala Rings ---
    const heroGroup = new THREE.Group();
    heroGroup.position.set(width >= 1024 ? 2.8 : 0, 0.2, 0);
    scene.add(heroGroup);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 2), goldMetal);
    heroGroup.add(core);

    const petalGeo = new THREE.SphereGeometry(0.45, 20, 16);
    petalGeo.scale(0.48, 1.55, 0.22);
    const petals: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const petal = new THREE.Mesh(petalGeo, i % 2 === 0 ? goldMetal : roseGoldMetal);
      const angle = (i / 12) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.rotation.z = angle;
      petal.position.y = 1.15;
      petal.rotation.x = 0.35;
      pivot.add(petal);
      heroGroup.add(pivot);
      petals.push(petal);
    }

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.036, 20, 110), goldMetal);
    outerRing.rotation.x = Math.PI * 0.22;
    heroGroup.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.024, 18, 96), roseGoldMetal);
    innerRing.rotation.y = Math.PI * 0.32;
    heroGroup.add(innerRing);

    // --- 2. Peachweb-style Floating Iridescent Glass Spheres ---
    const sphereGeo = new THREE.SphereGeometry(0.85, 42, 42);
    const sphereLeft = new THREE.Mesh(sphereGeo, glassMat);
    sphereLeft.position.set(-4.2, 1.3, 1.5);
    scene.add(sphereLeft);

    const sphereRight = new THREE.Mesh(sphereGeo, glassMat);
    sphereRight.scale.setScalar(0.65);
    sphereRight.position.set(4.8, -0.8, 2.2);
    scene.add(sphereRight);

    const sphereDeep = new THREE.Mesh(sphereGeo, glassMat);
    sphereDeep.scale.setScalar(1.15);
    sphereDeep.position.set(-2.6, 0.4, -10.5);
    scene.add(sphereDeep);

    // --- 3. Reflective Silk / Water Horizon Plane (for the Dive transition) ---
    const horizonGeo = new THREE.PlaneGeometry(42, 42, 48, 48);
    horizonGeo.rotateX(-Math.PI / 2);
    const horizonMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6d4b5,
      metalness: 0.35,
      roughness: 0.18,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.55,
      envMapIntensity: 1.4,
    });
    const horizon = new THREE.Mesh(horizonGeo, horizonMat);
    horizon.position.set(0, -2.6, -6);
    scene.add(horizon);

    // --- 4. Deep Tunnel Portal Rings (revealed as you scroll) ---
    const portalRings: THREE.Mesh[] = [];
    const portalGeo = new THREE.TorusGeometry(3.8, 0.025, 16, 96);
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(portalGeo, i % 2 === 0 ? goldMetal : roseGoldMetal);
      m.position.set(i % 2 === 0 ? -0.6 : 0.6, 0, -8 - i * 4.5);
      scene.add(m);
      portalRings.push(m);
    }

    // --- 5. 240 Floating 3D Golden Motes across full scroll depth ---
    const count = 240;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = 4 - Math.random() * 34;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xd4a64a,
      size: 0.075,
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Lenis smooth scroll
    const lenis = reducedMotion
      ? null
      : new Lenis({
          duration: 1.15,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });

    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
    }

    // Mouse parallax
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      mouse.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      heroGroup.position.x = width >= 1024 ? 2.8 : 0;
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    let smoothScroll = 0;
    const clock = new THREE.Clock();
    const horizonPos = horizonGeo.attributes.position as THREE.BufferAttribute;

    const animate = (time: number) => {
      if (lenis) lenis.raf(time);
      const t = clock.getElapsedTime();

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const targetProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      smoothScroll += (targetProgress - smoothScroll) * 0.08;

      if (!reducedMotion) {
        mouse.x += (mouse.tx - mouse.x) * 0.05;
        mouse.y += (mouse.ty - mouse.y) * 0.05;

        // Scroll-driven 3D camera journey (Hero -> Dive through horizon -> Portal tunnel -> Finale)
        const camZ = 11 - smoothScroll * 25;
        const camY = 0.4 - Math.sin(smoothScroll * Math.PI) * 1.6 - mouse.y * 0.4;
        const camX = Math.sin(smoothScroll * Math.PI * 2) * 1.2 + mouse.x * 0.7;

        camera.position.set(camX, camY, camZ);
        camera.lookAt(mouse.x * 0.4, -smoothScroll * 0.8, camZ - 10);

        // Dynamic atmosphere lighting across scroll sections
        rimLight.intensity = 4.0 + Math.sin(smoothScroll * Math.PI) * 2.5;
        sunLight.intensity = 2.4 - smoothScroll * 0.5;
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.density = 0.026 + Math.sin(smoothScroll * Math.PI) * 0.012;
        }

        // Animate Sacred Lotus & Rings
        heroGroup.rotation.z = t * 0.08 + smoothScroll * 1.2;
        heroGroup.rotation.y = Math.sin(t * 0.3) * 0.18 + mouse.x * 0.2;
        core.rotation.y = t * 0.45;
        core.rotation.x = t * 0.25;
        outerRing.rotation.x = Math.PI * 0.22 + t * 0.18;
        outerRing.rotation.y = t * 0.14;
        innerRing.rotation.x = -t * 0.16;
        innerRing.rotation.z = t * 0.22;

        // Float glass spheres organically
        sphereLeft.position.y = 1.3 + Math.sin(t * 0.8) * 0.25;
        sphereLeft.rotation.y = t * 0.12;
        sphereRight.position.y = -0.8 + Math.cos(t * 0.7) * 0.28;
        sphereDeep.position.y = 0.4 + Math.sin(t * 0.6 + 1) * 0.35;
        sphereDeep.rotation.x = t * 0.1;

        // Subtle silk ripples on horizon plane
        for (let i = 0; i < horizonPos.count; i++) {
          const hx = horizonPos.getX(i);
          const hz = horizonPos.getZ(i);
          horizonPos.setY(i, Math.sin(hx * 0.45 + t * 1.1) * 0.12 + Math.cos(hz * 0.45 + t * 0.9) * 0.12);
        }
        horizonPos.needsUpdate = true;

        // Rotate portal rings as camera flies through
        portalRings.forEach((ring, idx) => {
          ring.rotation.z = t * (0.1 + idx * 0.03) * (idx % 2 === 0 ? 1 : -1);
          ring.rotation.x = Math.sin(t * 0.35 + idx) * 0.15;
        });

        particles.rotation.z = t * 0.015;
      }

      renderer.render(scene, camera);
      if (!reducedMotion) {
        raf = window.requestAnimationFrame(animate);
      }
    };

    raf = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(raf);
      if (lenis) lenis.destroy();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      core.geometry.dispose();
      petalGeo.dispose();
      outerRing.geometry.dispose();
      innerRing.geometry.dispose();
      sphereGeo.dispose();
      horizonGeo.dispose();
      portalGeo.dispose();
      pGeo.dispose();
      goldMetal.dispose();
      roseGoldMetal.dispose();
      glassMat.dispose();
      horizonMat.dispose();
      pMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-90"
    />
  );
}
