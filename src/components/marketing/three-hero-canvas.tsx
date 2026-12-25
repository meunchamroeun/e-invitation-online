"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function ThreeHeroCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || 640;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 12);

    // Warm luxury lighting
    const ambient = new THREE.AmbientLight(0xfff5e1, 1.4);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xf6d896, 2.2);
    keyLight.position.set(5, 6, 8);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x9a2b34, 1.6, 24);
    rimLight.position.set(-5, -3, 5);
    scene.add(rimLight);

    // 3D Sacred Golden Mandala Rings Group (positioned softly behind the hero phones on desktop)
    const group = new THREE.Group();
    group.position.set(width >= 1024 ? 2.6 : 0, 0.2, 0);
    scene.add(group);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4a64a,
      metalness: 0.72,
      roughness: 0.28,
      transparent: true,
      opacity: 0.55,
    });

    const wireGoldMat = new THREE.MeshStandardMaterial({
      color: 0xb68a45,
      metalness: 0.65,
      roughness: 0.35,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.032, 16, 96), goldMat);
    ring1.rotation.x = Math.PI * 0.28;
    group.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.022, 16, 96), goldMat);
    ring2.rotation.y = Math.PI * 0.35;
    group.add(ring2);

    const ring3 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.75, 1), wireGoldMat);
    group.add(ring3);

    // Floating 3D golden octahedron accents
    const gemGeo = new THREE.OctahedronGeometry(0.14, 0);
    const gems: { mesh: THREE.Mesh; base: THREE.Vector3; speed: number; phase: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const mesh = new THREE.Mesh(gemGeo, goldMat);
      const angle = (i / 14) * Math.PI * 2;
      const radius = 2.8 + (i % 3) * 0.85;
      const base = new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * 0.7,
        (i % 2 === 0 ? 1 : -1) * 0.9,
      );
      mesh.position.copy(base);
      group.add(mesh);
      gems.push({ mesh, base, speed: 0.5 + (i % 4) * 0.18, phase: i * 0.8 });
    }

    // 3D Golden Particle Field
    const particleCount = 150;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0xd4a64a,
      size: 0.065,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Smooth mouse parallax
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.tx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      mouse.ty = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      width = Math.max(1, entry.contentRect.width);
      height = Math.max(1, entry.contentRect.height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      group.position.x = width >= 1024 ? 2.6 : 0;
    });
    ro.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const t = clock.getElapsedTime();
      if (!reducedMotion) {
        mouse.x += (mouse.tx - mouse.x) * 0.04;
        mouse.y += (mouse.ty - mouse.y) * 0.04;

        camera.position.x = mouse.x * 0.55;
        camera.position.y = -mouse.y * 0.35;
        camera.lookAt(0, 0, 0);

        ring1.rotation.z = t * 0.14;
        ring1.rotation.y = Math.sin(t * 0.2) * 0.25;
        ring2.rotation.x = t * 0.11;
        ring2.rotation.z = -t * 0.09;
        ring3.rotation.y = t * 0.08;
        ring3.rotation.x = t * 0.05;

        for (const g of gems) {
          g.mesh.rotation.x = t * g.speed;
          g.mesh.rotation.y = t * g.speed * 0.8;
          g.mesh.position.y = g.base.y + Math.sin(t * g.speed + g.phase) * 0.18;
        }

        particles.rotation.y = t * 0.025 + mouse.x * 0.06;
        particles.rotation.x = -mouse.y * 0.04;
      }

      renderer.render(scene, camera);
      if (!reducedMotion) {
        raf = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      ro.disconnect();
      ring1.geometry.dispose();
      ring2.geometry.dispose();
      ring3.geometry.dispose();
      gemGeo.dispose();
      particleGeo.dispose();
      goldMat.dispose();
      wireGoldMat.dispose();
      particleMat.dispose();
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
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-85"
    />
  );
}
