import { Line, Html } from '@react-three/drei';
import { FloorMarker as FloorMarkerType, useStore } from '@/store/useStore';
import { Vector3 } from 'three';
import { useState, useRef } from 'react';

interface FloorMarkerProps {
    data: FloorMarkerType;
}

export default function FloorMarker({ data }: FloorMarkerProps) {
    const { selectedMarkerId, setSelectedMarkerId, updateFloorMarker, setIsHoveringMarker } = useStore();
    const isSelected = selectedMarkerId === data.id;
    const [isDragging, setIsDragging] = useState(false);
    const dragStartPos = useRef<[number, number] | null>(null);
    const originalPoints = useRef<[number, number][]>([]);

    const handleClick = (e: any) => {
        e.stopPropagation();
        if (!isDragging) {
            setSelectedMarkerId(data.id);
        }
    };

    const handlePointerEnter = () => {
        // Enable hover state when mouse enters selected marker
        if (isSelected) {
            setIsHoveringMarker(true);
        }
    };

    const handlePointerLeave = () => {
        // Disable hover state when mouse leaves
        if (isSelected && !isDragging) {
            setIsHoveringMarker(false);
        }
    };

    const handlePointerDown = (e: any) => {
        // Allow dragging when marker is selected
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
        // Re-check hover state after drag ends
        setIsHoveringMarker(false);
    };

    const renderShape = () => {
        const y = 0.02; // Slightly above ground to avoid z-fighting
        const color = isSelected ? '#FFFFFF' : data.color;
        const lineWidth = isSelected ? data.width + 2 : data.width;

        switch (data.type) {
            case 'line': {
                // Simple line from point A to point B
                const points = data.points.map(p => new Vector3(p[0], y, p[1]));
                return (
                    <Line
                        points={points}
                        color={color}
                        lineWidth={lineWidth}
                        dashed={false}
                    />
                );
            }

            case 'rectangle': {
                // Rectangle defined by two opposite corners
                const [p1, p2] = data.points;
                const rectPoints = [
                    new Vector3(p1[0], y, p1[1]),
                    new Vector3(p2[0], y, p1[1]),
                    new Vector3(p2[0], y, p2[1]),
                    new Vector3(p1[0], y, p2[1]),
                    new Vector3(p1[0], y, p1[1]) // Close the rectangle
                ];

                const centerX = (p1[0] + p2[0]) / 2;
                const centerZ = (p1[1] + p2[1]) / 2;
                const width = Math.abs(p2[0] - p1[0]);
                const depth = Math.abs(p2[1] - p1[1]);

                return (
                    <>
                        {/* Filled plane if this is a zone */}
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

                        {/* Border line */}
                        <Line
                            points={rectPoints}
                            color={color}
                            lineWidth={lineWidth}
                            dashed={false}
                        />

                        {/* Label text for zones */}
                        {data.label && data.showLabel !== false && (
                            <Html position={[centerX, y + 0.1, centerZ]} center>
                                <div className="bg-black/70 text-white px-2 py-1 rounded text-sm font-semibold pointer-events-none whitespace-nowrap">
                                    {data.label}
                                </div>
                            </Html>
                        )}
                    </>
                );
            }

            case 'circle': {
                // Circle defined by center and a point on the edge
                const [center, edge] = data.points;
                const radius = Math.sqrt(
                    Math.pow(edge[0] - center[0], 2) +
                    Math.pow(edge[1] - center[1], 2)
                );

                return (
                    <>
                        {/* Filled circle if this is a zone */}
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

                        {/* Border ring */}
                        <mesh position={[center[0], y, center[1]]} rotation={[-Math.PI / 2, 0, 0]}>
                            <ringGeometry args={[radius - lineWidth / 200, radius + lineWidth / 200, 64]} />
                            <meshBasicMaterial color={color} />
                        </mesh>

                        {/* Label text for zones */}
                        {data.label && data.showLabel !== false && (
                            <Html position={[center[0], y + 0.1, center[1]]} center>
                                <div className="bg-black/70 text-white px-2 py-1 rounded text-sm font-semibold pointer-events-none whitespace-nowrap">
                                    {data.label}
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
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
        >
            {renderShape()}
        </group>
    );
}
