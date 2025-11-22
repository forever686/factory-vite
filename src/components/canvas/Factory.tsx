import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment } from '@react-three/drei';
import { useStore } from '@/store/useStore';
import ObjectManager from './ObjectManager';
import FloorMarker from './FloorMarker';
import MarkerDrawer from './MarkerDrawer';
import * as THREE from 'three';

export default function Factory() {
    const { factoryDimensions, setSelectedId, showGrid, floorMarkers, drawingMode, isHoveringMarker } = useStore();

    return (
        <div className="w-full h-screen bg-gray-900">
            <Canvas
                shadows
                camera={{ position: [70, 80, 70], fov: 50 }}
                gl={{ antialias: true }}
            >
                <color attach="background" args={['#374151']} />

                {/* Controls: Disable LEFT button only when hovering over selected marker */}
                <OrbitControls
                    makeDefault
                    target={[factoryDimensions.width / 2, 0, factoryDimensions.depth / 2]}
                    mouseButtons={{
                        LEFT: isHoveringMarker ? undefined : THREE.MOUSE.PAN, // Disable LEFT only when hovering
                        MIDDLE: THREE.MOUSE.DOLLY,
                        RIGHT: THREE.MOUSE.ROTATE
                    }}
                />

                {/* Lighting */}
                <ambientLight intensity={1} />
                <directionalLight
                    position={[factoryDimensions.width, factoryDimensions.height * 4, factoryDimensions.depth / 2]}
                    intensity={3}
                    castShadow
                    shadow-mapSize={[2048, 2048]}
                    shadow-camera-left={-factoryDimensions.width * 2}
                    shadow-camera-right={factoryDimensions.width * 2}
                    shadow-camera-top={factoryDimensions.depth * 2}
                    shadow-camera-bottom={-factoryDimensions.depth * 2}
                />
                <Environment preset="city" />

                {/* Floor Grid - Conditional Rendering */}
                {showGrid && (
                    <Grid
                        position={[factoryDimensions.width / 2, 0.01, factoryDimensions.depth / 2]}
                        args={[Math.max(factoryDimensions.width, factoryDimensions.depth) * 2, Math.max(factoryDimensions.width, factoryDimensions.depth) * 2 / 5]}
                        cellSize={1}
                        cellThickness={0.5}
                        cellColor="#888888"
                        sectionSize={5}
                        sectionThickness={1}
                        sectionColor="#444444"
                        fadeDistance={500}
                        infiniteGrid
                    />
                )}

                {/* Factory Floor */}
                <mesh
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[factoryDimensions.width / 2, 0, factoryDimensions.depth / 2]}
                    receiveShadow
                    onClick={() => {
                        if (!drawingMode) {
                            setSelectedId(null);
                        }
                    }}
                >
                    <planeGeometry args={[factoryDimensions.width, factoryDimensions.depth]} />
                    <meshPhongMaterial color="#374151" side={THREE.DoubleSide} />
                </mesh>

                {/* Factory Walls - White Color */}
                {/* Back Wall */}
                <mesh position={[factoryDimensions.width / 2, factoryDimensions.height / 2, factoryDimensions.depth]}>
                    <boxGeometry args={[factoryDimensions.width, factoryDimensions.height, 0.1]} />
                    <meshPhongMaterial color="#ffffff" transparent opacity={0.3} side={THREE.DoubleSide} />
                </mesh>

                {/* Left Wall */}
                <mesh position={[0, factoryDimensions.height / 2, factoryDimensions.depth / 2]}>
                    <boxGeometry args={[0.1, factoryDimensions.height, factoryDimensions.depth]} />
                    <meshPhongMaterial color="#ffffff" transparent opacity={0.3} side={THREE.DoubleSide} />
                </mesh>

                {/* Floor Markers */}
                {floorMarkers.map(marker => (
                    <FloorMarker key={marker.id} data={marker} />
                ))}

                {/* Marker Drawer */}
                <MarkerDrawer />

                {/* Objects Manager */}
                <ObjectManager />

            </Canvas>
        </div>
    );
}
