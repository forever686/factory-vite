import { Line, Html } from '@react-three/drei';
import { FloorMarker as FloorMarkerType, useStore } from '@/store/useStore';
import { Vector3 } from 'three';
import { useState, useRef, useEffect } from 'react';

interface FloorMarkerProps {
    data: FloorMarkerType;
}

export default function FloorMarker({ data }: FloorMarkerProps) {
    const { selectedMarkerId, setSelectedMarkerId, updateFloorMarker, setIsHoveringMarker } = useStore();
    const isSelected = selectedMarkerId === data.id;
    const [isDragging, setIsDragging] = useState(false);
    const dragStartPos = useRef<[number, number] | null>(null);
    const originalPoints = useRef<[number, number][]>([]);

    // 处理键盘移动选中标记
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isSelected && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
                const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                const dz = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;

                const newPoints = data.points.map(p => [p[0] + dx, p[1] + dz]);
                updateFloorMarker(data.id, { points: newPoints });
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [data.id, isSelected, data.points, updateFloorMarker]);

    const handleClick = (e: any) => {
        e.stopPropagation();
        if (!isDragging) {
            setSelectedMarkerId(data.id);
        }
    };

    const handlePointerEnter = () => {
        if (isSelected) {
            setIsHoveringMarker(true);
        }
    };

    const handlePointerLeave = () => {
        if (isSelected && !isDragging) {
            setIsHoveringMarker(false);
        }
    };

    const handlePointerDown = (e: any) => {
        if (!isSelected) return;
        e.stopPropagation();
        setIsDragging(true);
        dragStartPos.current = [e.point.x, e.point.z];
        originalPoints.current = [...data.points];
    };

    const handlePointerMove = (e: any) => {
        if (!isDragging || !dragStartPos.current) return;
        e.stopPropagation();
        const dx = e.point.x - dragStartPos.current[0];
        const dz = e.point.z - dragStartPos.current[1];
        const newPoints: [number, number][] = originalPoints.current.map(p => [p[0] + dx, p[1] + dz]);
        updateFloorMarker(data.id, { points: newPoints });
    };

    const handlePointerUp = () => {
        setIsDragging(false);
        dragStartPos.current = null;
        setIsHoveringMarker(false);
    };

    const renderShape = () => {
        const y = 0.02; // Slightly above ground to avoid z‑fighting
        const color = isSelected ? '#FFFFFF' : data.color;
        const lineWidth = isSelected ? data.width + 2 : data.width;

        switch (data.type) {
            case 'line': {
                const points = data.points.map(p => new Vector3(p[0], y, p[1]));
                const xs = data.points.map(p => p[0]);
                const zs = data.points.map(p => p[1]);
                const minX = Math.min(...xs);
                const maxX = Math.max(...xs);
                const minZ = Math.min(...zs);
                const maxZ = Math.max(...zs);
                const planeWidth = Math.max(maxX - minX, 0.1);
                const planeDepth = Math.max(maxZ - minZ, 0.1);
                const planeX = (minX + maxX) / 2;
                const planeZ = (minZ + maxZ) / 2;
                return (
                    <>
                        <Line points={points} color={color} lineWidth={lineWidth} dashed={false} />
                        <mesh position={[planeX, y, planeZ]} visible={false}>
                            <boxGeometry args={[planeWidth, 0.01, planeDepth]} />
                            <meshBasicMaterial transparent opacity={0} />
                        </mesh>
                        {data.label && (
                            <Html position={[planeX, y + 0.1, planeZ]} center>
                                <div className="bg-black/70 text-white px-2 py-1 rounded text-sm font-semibold pointer-events-none whitespace-nowrap">
                                    {data.label}
                                </div>
                            </Html>
                        )}
                    </>
                );
            }

            case 'rectangle': {
                const [p1, p2] = data.points;
                const rectPoints = [
                    new Vector3(p1[0], y, p1[1]),
                    new Vector3(p2[0], y, p1[1]),
                    new Vector3(p2[0], y, p2[1]),
                    new Vector3(p1[0], y, p2[1]),
                    new Vector3(p1[0], y, p1[1])
                ];
                const centerX = (p1[0] + p2[0]) / 2;
                const centerZ = (p1[1] + p2[1]) / 2;
                const width = Math.abs(p2[0] - p1[0]);
                const depth = Math.abs(p2[1] - p1[1]);
                return (
                    <>
                        <mesh position={[centerX, y, centerZ]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
                            <planeGeometry args={[width, depth]} />
                            <meshBasicMaterial transparent opacity={0} />
                        </mesh>
                        {data.filled && (
                            <mesh position={[centerX, y, centerZ]} rotation={[-Math.PI / 2, 0, 0]}>
                                <planeGeometry args={[width, depth]} />
                                <meshBasicMaterial
                                    color={color}
                                    transparent
                                    opacity={isSelected ? (data.opacity || 0.2) * 2 : (data.opacity || 0.2)}
                                />
                            </mesh>
                        )}
                        <Line points={rectPoints} color={color} lineWidth={lineWidth} dashed={false} />
                        {data.label && data.showLabel !== false && (
                            <Html position={[centerX, y + 0.1, centerZ]} center>
                                <div className="bg-black/70 text-white px-2 py-1 rounded text-sm font-semibold pointer-events-none whitespace-nowrap flex flex-col items-center">
                                    <span>{data.label}</span>
                                    <span className="text-[10px] text-gray-300 font-normal">
                                        {width.toFixed(1)}m x {depth.toFixed(1)}m
                                    </span>
                                </div>
                            </Html>
                        )}
                    </>
                );
            }

            case 'circle': {
                const [center, edge] = data.points;
                const radius = Math.sqrt(
                    Math.pow(edge[0] - center[0], 2) + Math.pow(edge[1] - center[1], 2)
                );
                return (
                    <>
                        <mesh position={[center[0], y, center[1]]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
                            <circleGeometry args={[radius, 64]} />
                            <meshBasicMaterial transparent opacity={0} />
                        </mesh>
                        {data.filled && (
                            <mesh position={[center[0], y, center[1]]} rotation={[-Math.PI / 2, 0, 0]}>
                                <circleGeometry args={[radius, 64]} />
                                <meshBasicMaterial
                                    color={color}
                                    transparent
                                    opacity={isSelected ? (data.opacity || 0.2) * 2 : (data.opacity || 0.2)}
                                />
                            </mesh>
                        )}
                        <mesh position={[center[0], y, center[1]]} rotation={[-Math.PI / 2, 0, 0]}>
                            <ringGeometry args={[radius - lineWidth / 200, radius + lineWidth / 200, 64]} />
                            <meshBasicMaterial color={color} />
                        </mesh>
                        {data.label && data.showLabel !== false && (
                            <Html position={[center[0], y + 0.1, center[1]]} center>
                                <div className="bg-black/70 text-white px-2 py-1 rounded text-sm font-semibold pointer-events-none whitespace-nowrap flex flex-col items-center">
                                    <span>{data.label}</span>
                                    <span className="text-[10px] text-gray-300 font-normal">{radius.toFixed(1)}m</span>
                                </div>
                            </Html>
                        )}
                    </>
                );
            }

            default:
                return null;
        }
    };

    return (
        <group
            onClick={handleClick}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            visible={!data.deleted}
        >
            {renderShape()}
        </group>
    );
}
