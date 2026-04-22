import { useEffect, useRef, useState } from 'react';
import Globe, { GlobeMethods } from 'react-globe.gl';
import * as THREE from 'three';

import { capitals } from '../globeData';
import { Capital, CityMarker, FocusTarget } from '../types';

interface GlobeViewProps {
  markers: CityMarker[];
  selectedCapital: Capital;
  focusTarget: FocusTarget | null;
  isAutoRotate: boolean;
  onCapitalSelect: (capital: Capital) => void;
  onMarkerClick: (city: CityMarker) => void;
}

const TOOLTIP_OFFSET = 20;
const TOOLTIP_WIDTH = 180;
const TOOLTIP_HEIGHT = 72;

export function GlobeView({
  markers,
  selectedCapital,
  focusTarget,
  isAutoRotate,
  onCapitalSelect,
  onMarkerClick,
}: GlobeViewProps) {
  const globeEl = useRef<GlobeMethods | undefined>(undefined);
  const cityMarkerObjectsRef = useRef(new Map<string, THREE.Group>());
  const markersRef = useRef<CityMarker[]>(markers);
  const atmosphereParticlesRef = useRef<THREE.Points | null>(null);

  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [hoveredMarker, setHoveredMarker] = useState<CityMarker | null>(null);
  const [dimensions, setDimensions] = useState(() => ({
    width: typeof window === 'undefined' ? 0 : window.innerWidth,
    height: typeof window === 'undefined' ? 0 : window.innerHeight,
  }));

  useEffect(() => {
    markersRef.current = markers;
  }, [markers]);

  useEffect(() => {
    const handleResize = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!globeEl.current) return;
    const controls = globeEl.current.controls() as unknown as {
      enableZoom: boolean;
      autoRotate: boolean;
      autoRotateSpeed: number;
    };
    controls.enableZoom = true;
    globeEl.current.pointOfView(
      { lat: selectedCapital.lat, lng: selectedCapital.lng, altitude: 2.2 },
      1200,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!globeEl.current || !focusTarget) return;
    globeEl.current.pointOfView(focusTarget, 1800);
  }, [focusTarget]);

  useEffect(() => {
    if (!globeEl.current) return;
    const controls = globeEl.current.controls() as unknown as {
      autoRotate: boolean;
      autoRotateSpeed: number;
    };
    controls.autoRotate = isAutoRotate;
    controls.autoRotateSpeed = 0.35;
  }, [isAutoRotate]);

  useEffect(() => {
    if (!globeEl.current) return;

    const scene = globeEl.current.scene();
    const globeRadius = globeEl.current.getGlobeRadius();
    const layer = new THREE.Group();
    const particleCount = 240;
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i += 1) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = globeRadius * (1.04 + Math.random() * 0.16);
      const sinPhi = Math.sin(phi);
      particlePositions[i * 3] = radius * sinPhi * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.cos(phi);
      particlePositions[i * 3 + 2] = radius * sinPhi * Math.sin(theta);
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: '#9be7ff',
      size: globeRadius * 0.007,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const atmosphereParticles = new THREE.Points(particleGeometry, particleMaterial);
    layer.add(atmosphereParticles);
    atmosphereParticlesRef.current = atmosphereParticles;
    scene.add(layer);

    return () => {
      scene.remove(layer);
      particleGeometry.dispose();
      particleMaterial.dispose();
      layer.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else {
          mat?.dispose?.();
        }
      });
      atmosphereParticlesRef.current = null;
    };
  }, []);

  useEffect(() => {
    let frameId = 0;
    const startedAt = performance.now();

    const animate = (time: number) => {
      const elapsed = (time - startedAt) / 1000;

      cityMarkerObjectsRef.current.forEach((group, id) => {
        const marker = markersRef.current.find((m) => m.id === id);
        if (!marker) return;

        const sphere = group.children[0] as THREE.Mesh | undefined;
        const halo = group.children[1] as THREE.Mesh | undefined;
        const material = sphere?.material as THREE.MeshStandardMaterial | undefined;
        const haloMaterial = halo?.material as THREE.MeshBasicMaterial | undefined;

        if (!sphere || !halo || !material || !haloMaterial) return;

        const speed = marker.isActive ? 3.0 : 2.0;
        const pulse = 1 + Math.sin(elapsed * speed) * 0.18;

        group.scale.setScalar(marker.size * pulse);
        material.emissiveIntensity = marker.isActive
          ? 2.2 + Math.sin(elapsed * speed) * 0.6
          : 1.4 + Math.sin(elapsed * speed) * 0.3;
        haloMaterial.opacity = marker.isActive
          ? 0.28 + Math.sin(elapsed * speed) * 0.1
          : 0.14 + Math.sin(elapsed * speed) * 0.05;
      });

      if (atmosphereParticlesRef.current) {
        atmosphereParticlesRef.current.rotation.y = elapsed * 0.02;
        atmosphereParticlesRef.current.rotation.x = Math.sin(elapsed * 0.08) * 0.08;
      }

      frameId = window.requestAnimationFrame(animate);
    };

    frameId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const createCityMarkerObject = (marker: CityMarker) => {
    const cached = cityMarkerObjectsRef.current.get(marker.id);
    if (cached) return cached;

    const group = new THREE.Group();

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 20),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#ff1a1a'),
        emissive: new THREE.Color('#ff0000'),
        emissiveIntensity: 1.8,
        metalness: 0.1,
        roughness: 0.2,
      }),
    );

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 20, 20),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#ff3300'),
        transparent: true,
        opacity: 0.18,
        side: THREE.BackSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );

    group.add(sphere);
    group.add(halo);
    group.scale.setScalar(marker.size);
    cityMarkerObjectsRef.current.set(marker.id, group);
    return group;
  };

  const clampedTooltipPos = (() => {
    const maxX = dimensions.width - TOOLTIP_WIDTH - TOOLTIP_OFFSET;
    const maxY = dimensions.height - TOOLTIP_HEIGHT - TOOLTIP_OFFSET;
    return {
      left: Math.max(TOOLTIP_OFFSET, Math.min(tooltipPos.x + TOOLTIP_OFFSET, maxX)),
      top: Math.max(TOOLTIP_OFFSET, Math.min(tooltipPos.y + TOOLTIP_OFFSET, maxY)),
    };
  })();

  // capitals kept in scope for future use; currently empty so objectsData renders nothing by default
  void capitals;
  void onCapitalSelect;

  return (
    <div
      className="relative size-full overflow-hidden"
      onMouseMove={(e) => setTooltipPos({ x: e.clientX, y: e.clientY })}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/4 top-1/4 h-1 w-1 animate-pulse rounded-full bg-cyan-400 opacity-60" style={{ boxShadow: '0 0 20px #00d4ff' }}></div>
        <div className="animation-delay-1000 absolute right-1/4 top-1/3 h-1 w-1 animate-pulse rounded-full bg-purple-400 opacity-60" style={{ boxShadow: '0 0 20px #a855f7' }}></div>
        <div className="animation-delay-2000 absolute bottom-1/4 left-1/3 h-1 w-1 animate-pulse rounded-full bg-blue-400 opacity-60" style={{ boxShadow: '0 0 20px #3b82f6' }}></div>
        <div className="animation-delay-3000 absolute right-1/3 top-1/2 h-1 w-1 animate-pulse rounded-full bg-cyan-400 opacity-60" style={{ boxShadow: '0 0 20px #00d4ff' }}></div>
      </div>

      <div className="flex size-full items-center justify-center">
        <Globe
          ref={globeEl}
          globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
          bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
          backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
          objectsData={markers}
          objectLat="lat"
          objectLng="lng"
          objectAltitude={0.015}
          objectFacesSurfaces={false}
          objectThreeObject={(d: object) => createCityMarkerObject(d as CityMarker)}
          objectLabel={() => ''}
          onObjectHover={(obj) => setHoveredMarker((obj as CityMarker | null) ?? null)}
          onObjectClick={(obj) => onMarkerClick(obj as CityMarker)}
          atmosphereColor="#00d4ff"
          atmosphereAltitude={0.25}
          width={dimensions.width}
          height={dimensions.height}
          enablePointerInteraction={true}
        />
      </div>

      {hoveredMarker && (
        <div
          className="pointer-events-none fixed z-50 rounded-lg border border-red-400/30 px-5 py-3 backdrop-blur-md transition-opacity duration-200"
          style={{
            left: `${clampedTooltipPos.left}px`,
            top: `${clampedTooltipPos.top}px`,
            background: 'rgba(10, 10, 26, 0.9)',
            boxShadow: '0 0 30px rgba(255, 50, 50, 0.3)',
          }}
        >
          <div className="text-sm tracking-wider text-red-400">{hoveredMarker.name}</div>
          <div className="mt-1 text-xs text-red-400/60">{hoveredMarker.country}</div>
        </div>
      )}

      <div className="pointer-events-none absolute left-0 top-0 h-32 w-32">
        <div className="absolute left-3 top-3 h-px w-16 bg-gradient-to-r from-cyan-400/60 to-transparent"></div>
        <div className="absolute left-3 top-3 h-16 w-px bg-gradient-to-b from-cyan-400/60 to-transparent"></div>
      </div>
      <div className="pointer-events-none absolute right-0 top-0 h-32 w-32">
        <div className="absolute right-3 top-3 h-px w-16 bg-gradient-to-l from-cyan-400/60 to-transparent"></div>
        <div className="absolute right-3 top-3 h-16 w-px bg-gradient-to-b from-cyan-400/60 to-transparent"></div>
      </div>
      <div className="pointer-events-none absolute bottom-0 left-0 h-32 w-32">
        <div className="absolute bottom-3 left-3 h-px w-16 bg-gradient-to-r from-cyan-400/60 to-transparent"></div>
        <div className="absolute bottom-3 left-3 h-16 w-px bg-gradient-to-t from-cyan-400/60 to-transparent"></div>
      </div>
      <div className="pointer-events-none absolute bottom-0 right-0 h-32 w-32">
        <div className="absolute bottom-3 right-3 h-px w-16 bg-gradient-to-l from-cyan-400/60 to-transparent"></div>
        <div className="absolute bottom-3 right-3 h-16 w-px bg-gradient-to-t from-cyan-400/60 to-transparent"></div>
      </div>
    </div>
  );
}
