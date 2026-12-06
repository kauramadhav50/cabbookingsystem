import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Scene3DCab — Hyper-Aurora Three.js isometric city grid, glowing coral-violet
 * orbital ring, animated moving EV cabs, gyroscope-ringed solar beacon,
 * and cursor-controlled camera parallax with ResizeObserver & WebGL fallback.
 */
export default function Scene3DCab({ surgeCap = 1.0, activeStatus = 'idle' }) {
  const containerRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    let animationId;
    let resizeObserver;
    const disposables = [];

    try {
      const width = container.clientWidth || 600;
      const height = container.clientHeight || 380;

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x07040f, 0.04);

      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
      const baseCamPos = new THREE.Vector3(11.5, 9.2, 12.2);
      camera.position.copy(baseCamPos);
      camera.lookAt(0, 0.7, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x07040f, 0);
      container.appendChild(renderer.domElement);

      // Lighting
      const ambient = new THREE.AmbientLight(0xc4b5fd, 0.85);
      scene.add(ambient);

      const coralLight = new THREE.DirectionalLight(0xfb7185, 1.9);
      coralLight.position.set(10, 18, 8);
      scene.add(coralLight);

      const violetLight = new THREE.PointLight(0xa855f7, 2.6, 24);
      violetLight.position.set(-5, 5, -4);
      scene.add(violetLight);

      const goldLight = new THREE.PointLight(0xfbbf24, 1.8, 18);
      goldLight.position.set(4, 4, 4);
      scene.add(goldLight);

      // Isometric Aurora Grid
      const grid = new THREE.GridHelper(28, 28, 0xc026d3, 0x1e1338);
      grid.position.y = 0;
      grid.material.opacity = 0.42;
      grid.material.transparent = true;
      scene.add(grid);

      // City Skyscrapers with glowing rooftop crown strips
      const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
      const crownGeo = new THREE.BoxGeometry(1.38, 0.1, 1.38);
      disposables.push(buildingGeo, crownGeo);

      const buildingMat = new THREE.MeshStandardMaterial({
        color: 0x130b29,
        roughness: 0.4,
        metalness: 0.7,
        emissive: 0x3b0764,
        emissiveIntensity: 0.4,
      });
      const accentMat = new THREE.MeshStandardMaterial({
        color: 0x1e1035,
        roughness: 0.35,
        metalness: 0.75,
        emissive: 0x4c0519,
        emissiveIntensity: 0.48,
      });
      const crownCoralMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });
      const crownGoldMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
      disposables.push(buildingMat, accentMat, crownCoralMat, crownGoldMat);

      const coords = [
        [-7, -7, 2.8], [-7, -2, 1.9], [-7, 4, 3.4], [-7, 7, 2.2],
        [-3, -7, 4.0], [3, -7, 2.5], [7, -7, 3.6],
        [7, -2, 3.0], [7, 3, 4.3], [7, 7, 2.4],
        [-3, 7, 3.2], [2, 7, 2.8], [-2, -2, 1.6], [2, 2, 1.8],
      ];

      coords.forEach(([x, z, h], idx) => {
        const mesh = new THREE.Mesh(buildingGeo, idx % 2 === 0 ? accentMat : buildingMat);
        mesh.scale.set(1.35, h, 1.35);
        mesh.position.set(x, h / 2, z);
        scene.add(mesh);

        if (idx % 2 === 0) {
          const crown = new THREE.Mesh(crownGeo, idx % 4 === 0 ? crownGoldMat : crownCoralMat);
          crown.position.set(x, h + 0.05, z);
          scene.add(crown);
        }
      });

      // Glowing Orbital Route Ring + Outer Halo
      const ringRadius = 4.6;
      const ringGeo = new THREE.TorusGeometry(ringRadius, 0.09, 16, 96);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.92 });
      const outerRingGeo = new THREE.RingGeometry(ringRadius - 0.38, ringRadius + 0.38, 72);
      const outerRingMat = new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.16,
      });
      disposables.push(ringGeo, ringMat, outerRingGeo, outerRingMat);

      const routeRing = new THREE.Mesh(ringGeo, ringMat);
      routeRing.rotation.x = Math.PI / 2;
      routeRing.position.y = 0.08;
      scene.add(routeRing);

      const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
      outerRing.rotation.x = Math.PI / 2;
      outerRing.position.y = 0.03;
      scene.add(outerRing);

      // Floating Solar-Gold & Violet Holographic Octahedron Beacon + Gyro Ring
      const beaconGeo = new THREE.OctahedronGeometry(0.95, 0);
      const beaconMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf43f5e,
        emissiveIntensity: 0.72,
        transparent: true,
        opacity: 0.88,
        metalness: 0.45,
        roughness: 0.18,
      });
      const wireGeo = new THREE.OctahedronGeometry(1.3, 0);
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0xe879f9,
        wireframe: true,
        transparent: true,
        opacity: 0.48,
      });
      const gyroGeo = new THREE.TorusGeometry(1.75, 0.035, 12, 64);
      const gyroMat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.7 });
      disposables.push(beaconGeo, beaconMat, wireGeo, wireMat, gyroGeo, gyroMat);

      const beaconGroup = new THREE.Group();
      beaconGroup.position.set(0, 2.35, 0);
      beaconGroup.add(new THREE.Mesh(beaconGeo, beaconMat));
      beaconGroup.add(new THREE.Mesh(wireGeo, wireMat));
      const gyro = new THREE.Mesh(gyroGeo, gyroMat);
      gyro.rotation.x = Math.PI / 3;
      beaconGroup.add(gyro);
      scene.add(beaconGroup);

      // Animated Futuristic Cabs on the Ring
      const cabBodyGeo = new THREE.BoxGeometry(0.78, 0.3, 0.44);
      const cabTopGeo = new THREE.BoxGeometry(0.44, 0.2, 0.36);
      const cabLedGeo = new THREE.BoxGeometry(0.16, 0.08, 0.24);
      disposables.push(cabBodyGeo, cabTopGeo, cabLedGeo);

      const cabConfigs = [
        { angleOffset: 0, speed: 0.58, color: 0xfb7185 },
        { angleOffset: 2.1, speed: 0.58, color: 0xfbbf24 },
        { angleOffset: 4.2, speed: 0.58, color: 0x2dd4bf },
      ];

      const cabs = cabConfigs.map((cfg) => {
        const g = new THREE.Group();
        const bodyMat = new THREE.MeshStandardMaterial({
          color: cfg.color,
          emissive: cfg.color,
          emissiveIntensity: 0.42,
          metalness: 0.55,
          roughness: 0.25,
        });
        const topMat = new THREE.MeshStandardMaterial({ color: 0x130b24, metalness: 0.8, roughness: 0.2 });
        const ledMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        disposables.push(bodyMat, topMat, ledMat);

        const body = new THREE.Mesh(cabBodyGeo, bodyMat);
        body.position.y = 0.22;
        const top = new THREE.Mesh(cabTopGeo, topMat);
        top.position.set(-0.04, 0.44, 0);
        const led = new THREE.Mesh(cabLedGeo, ledMat);
        led.position.set(0, 0.58, 0);

        g.add(body, top, led);
        scene.add(g);
        return { group: g, ...cfg };
      });

      // Cursor Parallax
      const targetParallax = { x: 0, y: 0 };
      const handlePointerMove = (e) => {
        const rect = container.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetParallax.x = nx * 2.4;
        targetParallax.y = ny * 1.5;
      };
      container.addEventListener('pointermove', handlePointerMove);

      resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = entry.contentRect.width;
          const h = entry.contentRect.height;
          if (w > 0 && h > 0) {
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          }
        }
      });
      resizeObserver.observe(container);

      const clock = new THREE.Clock();
      const animate = () => {
        animationId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        beaconGroup.rotation.y = t * 0.85;
        beaconGroup.rotation.x = Math.sin(t * 0.7) * 0.14;
        beaconGroup.position.y = 2.3 + Math.sin(t * 2.0) * 0.28;
        gyro.rotation.z = t * 1.25;

        cabs.forEach((cab) => {
          const a = t * cab.speed + cab.angleOffset;
          const x = Math.cos(a) * ringRadius;
          const z = Math.sin(a) * ringRadius;
          cab.group.position.set(x, 0.04, z);
          cab.group.rotation.y = -a + Math.PI / 2;
        });

        camera.position.x += (baseCamPos.x + targetParallax.x - camera.position.x) * 0.06;
        camera.position.y += (baseCamPos.y - targetParallax.y - camera.position.y) * 0.06;
        camera.lookAt(0, 0.7, 0);

        renderer.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(animationId);
        container.removeEventListener('pointermove', handlePointerMove);
        if (resizeObserver) resizeObserver.disconnect();
        disposables.forEach((d) => d.dispose && d.dispose());
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement && renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch (err) {
      setWebglFailed(true);
      return undefined;
    }
  }, []);

  if (webglFailed) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#120b24] via-[#1f0d33] to-rose-950/50 p-6">
        <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-2 border-rose-400/60 shadow-glow">
          <div className="absolute inset-3 animate-spin rounded-full border border-dashed border-amber-400/70" />
          <div className="text-center">
            <div className="font-display text-lg font-bold text-amber-300">VeloCab 3D</div>
            <div className="text-xs text-slate-300">Aurora 2D Fallback</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full w-full cursor-grab active:cursor-grabbing">
      <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-rose-400/40 bg-[#0b0618]/80 px-2.5 py-1 text-[11px] font-medium text-rose-200 backdrop-blur-md">
          Interactive 3D Aurora City · Move Cursor
        </span>
        <span className="rounded-full border border-amber-400/35 bg-[#0b0618]/80 px-2.5 py-1 text-[11px] font-medium text-amber-300 backdrop-blur-md">
          Cap: {surgeCap.toFixed(1)}x · {activeStatus.toUpperCase()}
        </span>
      </div>
    </div>
  );
}
