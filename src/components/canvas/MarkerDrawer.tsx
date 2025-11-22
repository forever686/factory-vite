import { useState, useRef } from 'react';
import { Line, Html } from '@react-three/drei';
import { useStore } from '@/store/useStore';
import { Vector3 } from 'three';

export default function MarkerDrawer() {
    const { drawingMode, addFloorMarker, factoryDimensions, snapToGrid, snapInterval, markerSettings } = useStore();
    const [points, setPoints] = useState<[number, number][]>([]);
    const [mousePos, setMousePos] = useState<[number, number] | null>(null);
    const planeRef = useRef<any>(null);

    // Reset when drawing mode is disabled
    if (!drawingMode && points.length > 0) {
        setPoints([]);
        setMousePos(null);
    }

    if (!drawingMode) return null;

    const handlePointerMove = (e: any) => {
        e.stopPropagation();
        let x = e.point.x;
        let z = e.point.z;

        // Apply snapping if enabled
        if (snapToGrid) {
            x = Math.round(x / snapInterval) * snapInterval;
            z = Math.round(z / snapInterval) * snapInterval;
        }

        // Boundary constraints: valid range is [0, width] and [0, depth]
        x = Math.max(0, Math.min(factoryDimensions.width, x));
        z = Math.max(0, Math.min(factoryDimensions.depth, z));

        setMousePos([x, z]);
    };

    const handleClick = (e: any) => {
        e.stopPropagation();
        // Right click to cancel current point
        if (e.button === 2) {
            if (points.length > 0) {
                setPoints([]);
            }
            return;
        }

        if (!mousePos) return;

        const newPoints = [...points, mousePos];
        setPoints(newPoints);

        if (newPoints.length === 2) {
            const shapeNames = {
                line: '直线标记',
                rectangle: '矩形标记',
                circle: '圆形标记'
            };

            // Get zone name from global window object (set by Panel)
            const zoneName = (window as any).selectedZoneName || '';
            const isZone = markerSettings.isZoneMode && zoneName;

            addFloorMarker({
                id: crypto.randomUUID(),
                type: markerSettings.shapeType,
                name: isZone ? zoneName : shapeNames[markerSettings.shapeType],
                points: newPoints,
                color: markerSettings.color,
                width: markerSettings.width,
                label: isZone ? zoneName : undefined,
                filled: isZone,
                opacity: isZone ? 0.2 : undefined,
                showLabel: isZone ? true : undefined
            });
            setPoints([]);

            // Clear zone name after creating
            if (isZone) {
                (window as any).selectedZoneName = '';
            }
        }
    };

    // Preview line points
    const previewPoints = points.length > 0 && mousePos
        ? [new Vector3(points[0][0], 0.05, points[0][1]), new Vector3(mousePos[0], 0.05, mousePos[1])]
        : [];

    // Get hint text based on shape type
    const getHintText = () => {
        if (points.length === 0) {
            const hints = {
                line: '点击起点',
                rectangle: '点击第一个角',
                circle: '点击圆心'
            };
            return hints[markerSettings.shapeType];
        } else {
            const hints = {
                line: '点击终点',
                rectangle: '点击对角',
                circle: '点击边缘点'
            };
            return hints[markerSettings.shapeType];
        }
    };

    return (
        <group>
            {/* Invisible plane to capture events - positioned to match factory floor */}
            <mesh
                ref={planeRef}
                rotation={[-Math.PI / 2, 0, 0]}
                position={[factoryDimensions.width / 2, 0.01, factoryDimensions.depth / 2]}
                onPointerMove={handlePointerMove}
                onClick={handleClick}
                onContextMenu={handleClick}
                visible={false}
            >
                <planeGeometry args={[factoryDimensions.width, factoryDimensions.depth]} />
                <meshBasicMaterial color="red" transparent opacity={0.1} />
            </mesh>

            {/* Cursor Indicator */}
            {mousePos && (
                <mesh position={[mousePos[0], 0.05, mousePos[1]]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.2, 0.3, 32]} />
                    <meshBasicMaterial color={markerSettings.color} />
                </mesh>
            )}

            {/* Preview Line */}
            {previewPoints.length > 0 && (
                <Line
                    points={previewPoints}
                    color={markerSettings.color}
                    lineWidth={markerSettings.width}
                    dashed={true}
                    dashScale={2}
                    dashSize={1}
                    gapSize={1}
                />
            )}

            {/* UI Hint */}
            <Html position={[0, 5, 0]} center>
                <div className="bg-black/70 text-white px-3 py-1 rounded text-sm pointer-events-none whitespace-nowrap">
                    {getHintText()} (右键取消)
                </div>
            </Html>
        </group>
    );
}
