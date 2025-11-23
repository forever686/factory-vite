import { useStore } from '@/store/useStore';
import { useRef, useState } from 'react';
import { Vector3 } from 'three';
import { Line, Html } from '@react-three/drei';

export default function MarkerDrawer() {
    const {
        drawingMode,
        markerSettings,
        addFloorMarker,
        factoryDimensions
    } = useStore();

    const [isDrawing, setIsDrawing] = useState(false);
    const [startPoint, setStartPoint] = useState<[number, number] | null>(null);
    const [currentPoint, setCurrentPoint] = useState<[number, number] | null>(null);
    const planeRef = useRef<any>(null);

    if (!drawingMode) {
        if (isDrawing) {
            setIsDrawing(false);
            setStartPoint(null);
            setCurrentPoint(null);
        }
        return null;
    }

    const handlePointerClick = (e: any) => {
        e.stopPropagation();
        const point: [number, number] = [e.point.x, e.point.z];

        if (!isDrawing) {
            // Step 1: Start Drawing
            setIsDrawing(true);
            setStartPoint(point);
            setCurrentPoint(point);
        } else {
            // Step 2: Finish Drawing
            if (startPoint) {
                // Calculate distance to avoid zero-size markers
                const dist = Math.sqrt(
                    Math.pow(point[0] - startPoint[0], 2) +
                    Math.pow(point[1] - startPoint[1], 2)
                );

                if (dist < 0.1) {
                    // Too small, maybe accidental double click, ignore or cancel?
                    // Let's cancel if it's essentially the same point
                    setIsDrawing(false);
                    setStartPoint(null);
                    setCurrentPoint(null);
                    return;
                }

                // Create the marker
                const newMarker = {
                    id: crypto.randomUUID(),
                    type: markerSettings.shapeType,
                    name: markerSettings.isZoneMode ? markerSettings.zoneLabel || '新区域' : '新标记',
                    points: [startPoint, point] as [number, number][],
                    color: markerSettings.color,
                    width: markerSettings.width,
                    label: markerSettings.isZoneMode ? markerSettings.zoneLabel : undefined,
                    filled: markerSettings.isZoneMode,
                    opacity: 0.2,
                    showLabel: true
                };

                addFloorMarker(newMarker);

                // Reset
                setIsDrawing(false);
                setStartPoint(null);
                setCurrentPoint(null);
            }
        }
    };

    const handlePointerMove = (e: any) => {
        if (isDrawing && startPoint) {
            e.stopPropagation();
            setCurrentPoint([e.point.x, e.point.z]);
        }
    };

    // Preview rendering
    const renderPreview = () => {
        if (!startPoint || !currentPoint) return null;

        const y = 0.05; // Slightly higher than markers
        const color = markerSettings.color;
        const lineWidth = markerSettings.width;

        switch (markerSettings.shapeType) {
            case 'line':
                return (
                    <Line
                        points={[
                            new Vector3(startPoint[0], y, startPoint[1]),
                            new Vector3(currentPoint[0], y, currentPoint[1])
                        ]}
                        color={color}
                        lineWidth={lineWidth}
                    />
                );
            case 'rectangle': {
                const [p1, p2] = [startPoint, currentPoint];
                const points = [
                    new Vector3(p1[0], y, p1[1]),
                    new Vector3(p2[0], y, p1[1]),
                    new Vector3(p2[0], y, p2[1]),
                    new Vector3(p1[0], y, p2[1]),
                    new Vector3(p1[0], y, p1[1])
                ];
                // Calculate dimensions for label
                const width = Math.abs(p2[0] - p1[0]);
                const depth = Math.abs(p2[1] - p1[1]);
                const centerX = (p1[0] + p2[0]) / 2;
                const centerZ = (p1[1] + p2[1]) / 2;

                return (
                    <>
                        <Line
                            points={points}
                            color={color}
                            lineWidth={lineWidth}
                        />
                        <Html position={[centerX, y + 0.5, centerZ]} center>
                            <div className="bg-black/70 text-white px-2 py-1 rounded text-xs pointer-events-none whitespace-nowrap">
                                {width.toFixed(1)}m x {depth.toFixed(1)}m
                            </div>
                        </Html>
                    </>
                );
            }
            case 'circle': {
                const radius = Math.sqrt(
                    Math.pow(currentPoint[0] - startPoint[0], 2) +
                    Math.pow(currentPoint[1] - startPoint[1], 2)
                );
                return (
                    <>
                        <mesh position={[startPoint[0], y, startPoint[1]]} rotation={[-Math.PI / 2, 0, 0]}>
                            <ringGeometry args={[radius - 0.05, radius + 0.05, 64]} />
                            <meshBasicMaterial color={color} />
                        </mesh>
                        <Html position={[startPoint[0], y + 0.5, startPoint[1]]} center>
                            <div className="bg-black/70 text-white px-2 py-1 rounded text-xs pointer-events-none whitespace-nowrap">
                                R: {radius.toFixed(1)}m
                            </div>
                        </Html>
                    </>
                );
            }
            default:
                return null;
        }
    };

    return (
        <group>
            {/* Invisible plane to catch mouse events */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[factoryDimensions.width / 2, 0.01, factoryDimensions.depth / 2]}
                onClick={handlePointerClick}
                onPointerMove={handlePointerMove}
                ref={planeRef}
            >
                <planeGeometry args={[factoryDimensions.width, factoryDimensions.depth]} />
                <meshBasicMaterial visible={false} />
            </mesh>

            {/* Start Point Indicator */}
            {isDrawing && startPoint && (
                <mesh position={[startPoint[0], 0.1, startPoint[1]]}>
                    <sphereGeometry args={[0.2, 16, 16]} />
                    <meshBasicMaterial color={markerSettings.color} />
                </mesh>
            )}

            {/* Drawing Preview */}
            {isDrawing && renderPreview()}
        </group>
    );
}
