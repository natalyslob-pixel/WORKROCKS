import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Apartment3DViewer({ unitId }: { unitId: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Setup Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0);

    // Camera
    const camera = new THREE.PerspectiveCamera(75, containerRef.current.clientWidth / containerRef.current.clientHeight, 0.1, 1000);
    camera.position.set(5, 5, 5);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    containerRef.current.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(10, 10, 10);
    scene.add(directionalLight);

    // Simple Apartment Model (Box for now)
    const geometry = new THREE.BoxGeometry(4, 0.2, 4);
    const material = new THREE.MeshStandardMaterial({ color: 0xcccccc });
    const floor = new THREE.Mesh(geometry, material);
    scene.add(floor);

    // Walls
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const wall1 = new THREE.Mesh(new THREE.BoxGeometry(4, 2, 0.1), wallMat);
    wall1.position.set(0, 1, -2);
    scene.add(wall1);

    const wall2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2, 4), wallMat);
    wall2.position.set(-2, 1, 0);
    scene.add(wall2);

    // Animation Loop
    const animate = () => {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current) return;
      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, [unitId]);

  return (
    <div className="w-full h-full min-h-[400px] bg-gray-200 rounded-3xl overflow-hidden relative">
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute top-4 left-4 bg-white/80 backdrop-blur px-4 py-2 rounded-full text-xs font-bold text-blue-900 shadow-sm">
        3D APARTMENT ENGINE v1.0
      </div>
    </div>
  );
}
