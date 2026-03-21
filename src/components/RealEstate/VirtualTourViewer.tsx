import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, PerspectiveCamera, ContactShadows } from '@react-three/drei';

export interface Room {
  id: string;
  name: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
}

interface FloorProps {
  width: number;
  depth: number;
  x: number;
  z: number;
}

const Floor: React.FC<FloorProps> = ({ width, depth, x, z }) => {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.01, z]} receiveShadow>
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial color="#f3f3f3" roughness={0.8} />
    </mesh>
  );
};

interface WallProps {
  position: [number, number, number];
  args: [number, number, number];
}

const Wall: React.FC<WallProps> = ({ position, args }) => {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={args} />
      <meshStandardMaterial color="#fafafa" roughness={0.5} metalness={0.1} />
    </mesh>
  );
};

const RoomBox: React.FC<{ room: Room }> = ({ room }) => {
  const wallThickness = 0.15;
  const h = room.height;
  const y = h / 2;

  return (
    <group>
      {/* Floor */}
      <Floor width={room.width} depth={room.depth} x={room.x} z={room.z} />

      {/* Top Wall */}
      <Wall
        position={[room.x, y, room.z - room.depth / 2]}
        args={[room.width + wallThickness, h, wallThickness]}
      />

      {/* Bottom Wall */}
      <Wall
        position={[room.x, y, room.z + room.depth / 2]}
        args={[room.width + wallThickness, h, wallThickness]}
      />

      {/* Left Wall */}
      <Wall
        position={[room.x - room.width / 2, y, room.z]}
        args={[wallThickness, h, room.depth]}
      />

      {/* Right Wall */}
      <Wall
        position={[room.x + room.width / 2, y, room.z]}
        args={[wallThickness, h, room.depth]}
      />
      
      {/* Room Label Placeholder (could add text here if needed) */}
    </group>
  );
};

interface VirtualTourViewerProps {
  rooms: Room[];
}

const VirtualTourViewer: React.FC<VirtualTourViewerProps> = ({ rooms }) => {
  return (
    <div className="w-full h-full bg-white relative">
      <Canvas
        shadows
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[12, 12, 12]} fov={45} />
          
          <ambientLight intensity={0.8} />
          <spotLight
            position={[10, 15, 10]}
            angle={0.3}
            penumbra={1}
            intensity={2}
            castShadow
            shadow-mapSize={[2048, 2048]}
          />
          <directionalLight
            position={[-10, 10, -5]}
            intensity={0.5}
          />

          <Environment preset="city" />
          
          <Grid
            args={[40, 40]}
            cellSize={1}
            cellThickness={1}
            sectionSize={5}
            sectionThickness={1.5}
            fadeDistance={50}
            fadeStrength={1}
            infiniteGrid
            sectionColor="#e5e7eb"
            cellColor="#f3f4f6"
          />

          <group>
            {rooms.map((room) => (
              <RoomBox key={room.id} room={room} />
            ))}
          </group>

          <ContactShadows
            position={[0, 0, 0]}
            opacity={0.4}
            scale={40}
            blur={2}
            far={4.5}
          />

          <OrbitControls
            enablePan={true}
            enableRotate={true}
            enableZoom={true}
            maxPolarAngle={Math.PI / 2.1}
            minDistance={5}
            maxDistance={30}
          />
        </Suspense>
      </Canvas>
      
      <div className="absolute bottom-6 left-6 flex flex-col gap-2 pointer-events-none">
        <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-gray-100 pointer-events-auto">
          <h3 className="text-sm font-bold text-blue-900 mb-1">3D Controls</h3>
          <p className="text-xs text-gray-500">Left Click: Rotate</p>
          <p className="text-xs text-gray-500">Right Click: Pan</p>
          <p className="text-xs text-gray-500">Scroll: Zoom</p>
        </div>
      </div>
    </div>
  );
};

export default VirtualTourViewer;
