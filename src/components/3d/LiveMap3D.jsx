import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * LiveMap3D — Hyper-Aurora Three.js 3D telemetry map
 * Shows coral pickup, amber stop, and mint drop 3D pins,
 * radar matching pulse rings, smooth moving 3D cab, and red deviation alert shift.
 */
export default function LiveMap3D({
  bookingStatus = 'idle',
  tripProgress = 0,
  stops = [],
  routeDeviated = false,
  matchingRadiusKm = 1.0,
}) {
  const containerRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    bookingStatus,
    tripProgress,
    routeDeviated,
    matchingRadiusKm,
    stopsCount: stops.filter((s) => s.trim().length > 0).length,
  });

  useEffect(() => {
    stateRef.current = {
      bookingStatus,
      tripProgress,
      routeDeviated,
      matchingRadiusKm,
      stopsCount: stops.filter((s) => s.trim().length > 0).length,
    };
  }, [bookingStatus, tripProgress, routeDeviated, matchingRadiusKm, stops]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    let animationId;
    let resizeObserver;
    const disposables = [];

    try {
      const width = container.clientWidth || 560;
      const height = container.clientHeight || 340;

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x07040f, 0.036);

      const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
      camera.position.set(0, 10.5, 11.8);
      camera.lookAt(0, 0.2, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x07040f, 0);
      container.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xc4b5fd, 1.0));
      const keyLight = new THREE.DirectionalLight(0xfb7185, 1.8);
      keyLight.position.set(8, 14, 6);
      scene.add(keyLight);

      const grid = new THREE.GridHelper(24, 24, 0x581c87, 0x1a0f33);
      scene.add(grid);

      const blockGeo = new THREE.BoxGeometry(1, 1, 1);
      const blockMat = new THREE.MeshStandardMaterial({
        color: 0x160d2d,
        metalness: 0.65,
        roughness: 0.35,
        emissive: 0x4c1d95,
        emissiveIntensity: 0.32,
      });
      disposables.push(blockGeo, blockMat);

      const blockSpots = [
        [-6, -4, 1.8], [-5, 3.5, 2.2], [-2, -5.5, 2.6],
        [2, 5.2, 2.4], [5.5, -3.5, 2.9], [6, 3.8, 1.9],
      ];
      blockSpots.forEach(([x, z, h]) => {
        const b = new THREE.Mesh(blockGeo, blockMat);
        b.scale.set(1.2, h, 1.2);
        b.position.set(x, h / 2, z);
        scene.add(b);
      });

      const routePoints = [
        new THREE.Vector3(-5.8, 0.15, 3.2),
        new THREE.Vector3(-2.4, 0.15, 0.6),
        new THREE.Vector3(0.4, 0.15, -1.2),
        new THREE.Vector3(3.1, 0.15, 1.1),
        new THREE.Vector3(5.8, 0.15, -2.8),
      ];
      const curve = new THREE.CatmullRomCurve3(routePoints);
      const tubeGeo = new THREE.TubeGeometry(curve, 72, 0.12, 10, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: 0xe879f9,
        emissive: 0xa855f7,
        emissiveIntensity: 0.85,
        roughness: 0.25,
      });
      disposables.push(tubeGeo, tubeMat);
      scene.add(new THREE.Mesh(tubeGeo, tubeMat));

      const devCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.4, 0.18, -1.2),
        new THREE.Vector3(1.5, 0.18, -4.4),
        new THREE.Vector3(4.8, 0.18, -4.8),
      ]);
      const devGeo = new THREE.TubeGeometry(devCurve, 36, 0.11, 8, false);
      const devMat = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0,
      });
      disposables.push(devGeo, devMat);
      scene.add(new THREE.Mesh(devGeo, devMat));

      const createPin = (color, pos) => {
        const g = new THREE.Group();
        const coneGeo = new THREE.ConeGeometry(0.28, 0.7, 16);
        const sphereGeo = new THREE.SphereGeometry(0.26, 16, 16);
        const mat = new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.65,
        });
        disposables.push(coneGeo, sphereGeo, mat);
        const cone = new THREE.Mesh(coneGeo, mat);
        cone.rotation.x = Math.PI;
        cone.position.y = 0.45;
        const head = new THREE.Mesh(sphereGeo, mat);
        head.position.y = 0.92;
        g.add(cone, head);
        g.position.copy(pos);
        scene.add(g);
        return g;
      };

      const pickupPin = createPin(0xfb7185, routePoints[0]);
      const dropPin = createPin(0x2dd4bf, routePoints[4]);
      const stopPin1 = createPin(0xfbbf24, curve.getPointAt(0.35));
      const stopPin2 = createPin(0xfbbf24, curve.getPointAt(0.68));

      const radarGeo = new THREE.RingGeometry(0.45, 0.62, 48);
      const radarMat1 = new THREE.MeshBasicMaterial({
        color: 0xfb7185,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const radarMat2 = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
      });
      disposables.push(radarGeo, radarMat1, radarMat2);

      const radarRing1 = new THREE.Mesh(radarGeo, radarMat1);
      radarRing1.rotation.x = Math.PI / 2;
      radarRing1.position.set(routePoints[0].x, 0.06, routePoints[0].z);

      const radarRing2 = new THREE.Mesh(radarGeo, radarMat2);
      radarRing2.rotation.x = Math.PI / 2;
      radarRing2.position.set(routePoints[0].x, 0.06, routePoints[0].z);
      scene.add(radarRing1, radarRing2);

      // Moving Futuristic Cab
      const cabGroup = new THREE.Group();
      const bodyGeo = new THREE.BoxGeometry(0.84, 0.34, 0.48);
      const roofGeo = new THREE.BoxGeometry(0.46, 0.22, 0.4);
      const beaconGeo = new THREE.SphereGeometry(0.13, 12, 12);
      const cabBodyMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.5,
        metalness: 0.55,
        roughness: 0.25,
      });
      const cabRoofMat = new THREE.MeshStandardMaterial({ color: 0x130b24 });
      const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });
      disposables.push(bodyGeo, roofGeo, beaconGeo, cabBodyMat, cabRoofMat, beaconMat);

      const cBody = new THREE.Mesh(bodyGeo, cabBodyMat);
      cBody.position.y = 0.26;
      const cRoof = new THREE.Mesh(roofGeo, cabRoofMat);
      cRoof.position.set(-0.04, 0.5, 0);
      const cBeacon = new THREE.Mesh(beaconGeo, beaconMat);
      cBeacon.position.set(0, 0.66, 0);
      cabGroup.add(cBody, cRoof, cBeacon);
      scene.add(cabGroup);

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
        const s = stateRef.current;

        stopPin1.visible = s.stopsCount >= 1;
        stopPin2.visible = s.stopsCount >= 2;

        pickupPin.position.y = Math.sin(t * 2.5) * 0.08;
        dropPin.position.y = Math.cos(t * 2.5) * 0.08;

        const isMatching = s.bookingStatus === 'matching';
        radarRing1.visible = isMatching;
        radarRing2.visible = isMatching;
        if (isMatching) {
          const p1 = (t * 0.9) % 1;
          const p2 = (t * 0.9 + 0.5) % 1;
          const scaleFactor = 1 + (s.matchingRadiusKm || 1) * 0.65;
          radarRing1.scale.setScalar(0.5 + p1 * 4.5 * scaleFactor * 0.45);
          radarMat1.opacity = (1 - p1) * 0.88;
          radarRing2.scale.setScalar(0.5 + p2 * 4.5 * scaleFactor * 0.45);
          radarMat2.opacity = (1 - p2) * 0.72;
        }

        if (s.routeDeviated) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 8);
          tubeMat.color.setHex(0xef4444);
          tubeMat.emissive.setHex(0xdc2626);
          tubeMat.emissiveIntensity = 0.65 + pulse * 0.85;
          devMat.opacity = 0.45 + pulse * 0.5;
          cabBodyMat.color.setHex(0xef4444);
          cabBodyMat.emissive.setHex(0xef4444);
          beaconMat.color.setHex(0xfef08a);
        } else {
          tubeMat.color.setHex(0xe879f9);
          tubeMat.emissive.setHex(0xa855f7);
          tubeMat.emissiveIntensity = 0.85;
          devMat.opacity = 0;
          cabBodyMat.color.setHex(0xfbbf24);
          cabBodyMat.emissive.setHex(0xf59e0b);
          beaconMat.color.setHex(0xfb7185);
        }

        let u = 0;
        if (s.bookingStatus === 'idle' || s.bookingStatus === 'matching') {
          u = (Math.sin(t * 0.35) + 1) * 0.12;
        } else if (s.bookingStatus === 'arriving') {
          u = 0.04 + (Math.sin(t * 1.4) + 1) * 0.04;
        } else if (s.bookingStatus === 'ongoing') {
          u = Math.max(0.02, Math.min(0.98, s.tripProgress / 100));
        } else if (s.bookingStatus === 'completed') {
          u = 0.99;
        }

        const pos =
          s.routeDeviated && s.bookingStatus === 'ongoing'
            ? devCurve.getPointAt(Math.min(0.95, Math.max(0.1, (u - 0.3) * 1.4)))
            : curve.getPointAt(u);
        const tangent =
          s.routeDeviated && s.bookingStatus === 'ongoing'
            ? devCurve.getTangentAt(Math.min(0.95, Math.max(0.1, (u - 0.3) * 1.4)))
            : curve.getTangentAt(u);

        cabGroup.position.copy(pos);
        cabGroup.rotation.y = Math.atan2(tangent.x, tangent.z) - Math.PI / 2;

        camera.position.x = Math.sin(t * 0.18) * 1.2;
        camera.lookAt(0, 0.2, 0);

        renderer.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(animationId);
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
      <div className="relative flex h-full w-full flex-col items-center justify-center rounded-2xl border border-fuchsia-300/20 bg-[#0d071b] p-6">
        <svg viewBox="0 0 400 180" className="h-44 w-full max-w-md">
          <path
            d="M 40 130 Q 130 40 210 95 T 360 50"
            fill="none"
            stroke={routeDeviated ? '#ef4444' : '#e879f9'}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="40" cy="130" r="8" fill="#fb7185" />
          <circle cx="360" cy="50" r="8" fill="#2dd4bf" />
        </svg>
        <p className="mt-2 text-xs text-slate-300">Aurora 2D Telemetry Fallback Active</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden rounded-2xl">
      <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md ${
            routeDeviated
              ? 'border border-red-500/50 bg-red-950/85 text-red-200'
              : 'border border-fuchsia-400/35 bg-[#0b0618]/80 text-fuchsia-200'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              routeDeviated ? 'animate-ping bg-red-400' : 'animate-pulse bg-amber-400'
            }`}
          />
          {routeDeviated ? '3D ROUTE DEVIATION ALERT' : '3D Aurora Telemetry'}
        </span>
        {bookingStatus === 'matching' && (
          <span className="rounded-full border border-rose-400/40 bg-rose-950/80 px-2.5 py-1 text-[11px] font-semibold text-rose-200 backdrop-blur-md">
            Radar Radius: {matchingRadiusKm.toFixed(1)} km
          </span>
        )}
      </div>

      <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-2 rounded-xl border border-fuchsia-300/15 bg-[#0b0618]/80 px-2.5 py-1 text-[11px] text-slate-200 backdrop-blur-md">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-rose-400" /> Pickup
        </span>
        {stops.filter((s) => s.trim().length > 0).length > 0 && (
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Stop
          </span>
        )}
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-teal-400" /> Drop
        </span>
      </div>
    </div>
  );
}
