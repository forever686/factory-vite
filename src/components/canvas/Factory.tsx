import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Environment } from '@react-three/drei';
import { useStore } from '@/store/useStore';
import ObjectManager from './ObjectManager';
import FloorMarker from './FloorMarker';
import MarkerDrawer from './MarkerDrawer';
import FactoryStructure from './FactoryStructure';
import * as THREE from 'three';
import { useEffect } from 'react';

function CameraHandler({ is2DMode, factoryDimensions }: { is2DMode: boolean, factoryDimensions: any }) {
    const { camera, controls } = useThree();

    useEffect(() => {
        if (is2DMode && controls) {
            const cx = factoryDimensions.width / 2;
            const cz = factoryDimensions.depth / 2;
            const height = Math.max(factoryDimensions.width, factoryDimensions.depth) + 50;

            // 1. 强制重置控制器目标为中心点
            (controls as any).target.set(cx, 0, cz);

            // 2. 设置相机位置和 Up 向量（解决俯视旋转问题）
            camera.position.set(cx, height, cz);
            camera.up.set(0, 1, 0); // Z轴负方向为屏幕上方
            camera.lookAt(cx, 0, cz);

            // 3. 关键：强制重置水平旋转角度为 0，消除歪斜
            (controls as any).object.rotation.z = 0; // 确保相机自身不旋转
            (controls as any).azimuthAngle = 0;      // 重置轨道旋转
            (controls as any).update();

        } else if (controls) {
            // 退出 2D 模式时恢复默认 Up 向量
            camera.up.set(0, 1, 0);
            (controls as any).update();
        }
    }, [is2DMode, factoryDimensions, camera, controls]);

    return null;
}

export default function Factory() {
    const { factoryDimensions, setSelectedId, showGrid, floorMarkers, drawingMode, isHoveringMarker, is2DMode } = useStore();

    return (
        <div className="w-full h-screen bg-gray-900">
            <Canvas shadows camera={{ position: [70, 80, 70], fov: 50 }} gl={{ antialias: true }}>
                <color attach="background" args={['#374151']} />

                <CameraHandler is2DMode={is2DMode} factoryDimensions={factoryDimensions} />

                {/* Controls: Disable LEFT button only when hovering over selected marker */}
                <OrbitControls
                    makeDefault
                    target={[factoryDimensions.width / 2, 0, factoryDimensions.depth / 2]}
                    minDistance={1}
                    maxDistance={500}
                    zoomSpeed={2.0}
                    enableDamping={true}
                    dampingFactor={0.1}
                    screenSpacePanning={true} // Enable panning in 2D mode (screen space is XZ in top-down)
                    enableRotate={!is2DMode}
                    maxPolarAngle={is2DMode ? 0 : Math.PI / 2 - 0.05}
                    minPolarAngle={is2DMode ? 0 : 0}
                    mouseButtons={{
                        LEFT: isHoveringMarker ? undefined : THREE.MOUSE.PAN,
                        MIDDLE: THREE.MOUSE.DOLLY,
                        RIGHT: THREE.MOUSE.ROTATE,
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
                        position={[factoryDimensions.width / 2, 0.02, factoryDimensions.depth / 2]}
                        args={[Math.max(factoryDimensions.width, factoryDimensions.depth) * 2, Math.max(factoryDimensions.width, factoryDimensions.depth) * 2 / 5]}
                        cellSize={1}
                        cellThickness={0.5}
                        cellColor="#888888"
                        sectionSize={5}
                        sectionThickness={1}
                        sectionColor="#444444"
                        infiniteGrid
                    />
                )}

                {/* Factory Floor - Render only when grid is hidden */}
                {!showGrid && (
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
                )}

                {/* Factory Structure (Walls & Roof) */}
                <FactoryStructure />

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
