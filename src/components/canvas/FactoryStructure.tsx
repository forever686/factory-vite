import { useStore } from '@/store/useStore';
import * as THREE from 'three';
import { useMemo } from 'react';

// Helper component for a wall with holes
const WallWithHoles = ({ width, height, thickness, material, holes, position, rotation }: any) => {
    const geometry = useMemo(() => {
        const shape = new THREE.Shape();
        // Define the main wall rectangle
        shape.moveTo(0, 0);
        shape.lineTo(width, 0);
        shape.lineTo(width, height);
        shape.lineTo(0, height);
        shape.lineTo(0, 0);

        // Add holes
        if (holes && holes.length > 0) {
            holes.forEach((h: any) => {
                const holePath = new THREE.Path();
                // Ensure hole is within bounds (basic check)
                const x = Math.max(0, h.x);
                const y = Math.max(0, h.y);
                const w = Math.min(width - x, h.w);
                const h_dim = Math.min(height - y, h.h);

                if (w > 0 && h_dim > 0) {
                    holePath.moveTo(x, y);
                    holePath.lineTo(x + w, y);
                    holePath.lineTo(x + w, y + h_dim);
                    holePath.lineTo(x, y + h_dim);
                    holePath.lineTo(x, y);
                    shape.holes.push(holePath);
                }
            });
        }

        return new THREE.ExtrudeGeometry(shape, {
            depth: thickness,
            bevelEnabled: false,
        });
    }, [width, height, thickness, holes]);

    return (
        <mesh
            position={position}
            rotation={rotation}
            geometry={geometry}
            material={material}
        />
    );
};

export default function FactoryStructure() {
    const { factoryDimensions, wallConfig, roofConfig, objects } = useStore();
    const { width, height, depth } = factoryDimensions;

    const wallMaterial = useMemo(() => {
        return new THREE.MeshPhongMaterial({
            color: wallConfig.color,
            transparent: wallConfig.transparent,
            opacity: wallConfig.opacity,
            side: THREE.DoubleSide,
        });
    }, [wallConfig.color, wallConfig.transparent, wallConfig.opacity]);

    const roofMaterial = useMemo(() => {
        return new THREE.MeshPhongMaterial({
            color: roofConfig.color,
            transparent: roofConfig.transparent,
            opacity: roofConfig.opacity,
            side: THREE.DoubleSide,
        });
    }, [roofConfig.color, roofConfig.transparent, roofConfig.opacity]);

    // Calculate holes for each wall
    const { backHoles, frontHoles, leftHoles, rightHoles } = useMemo(() => {
        const back: any[] = [];
        const front: any[] = [];
        const left: any[] = [];
        const right: any[] = [];

        const tolerance = 1.0; // Distance from wall to be considered "on" the wall

        objects.forEach(obj => {
            if (obj.type !== 'DOOR' && obj.type !== 'WINDOW') return;

            const { position: pos, dimensions: dims } = obj;
            const [w, h] = dims;

            // Back Wall (Z=0)
            if (Math.abs(pos[2]) < tolerance) {
                back.push({ x: pos[0] - w / 2, y: pos[1] - h / 2, w, h });
            }
            // Front Wall (Z=depth)
            else if (Math.abs(pos[2] - depth) < tolerance) {
                front.push({ x: pos[0] - w / 2, y: pos[1] - h / 2, w, h });
            }
            // Left Wall (X=0)
            else if (Math.abs(pos[0]) < tolerance) {
                // Map Z to X
                left.push({ x: pos[2] - w / 2, y: pos[1] - h / 2, w, h });
            }
            // Right Wall (X=width)
            else if (Math.abs(pos[0] - width) < tolerance) {
                // Map Z to X
                right.push({ x: pos[2] - w / 2, y: pos[1] - h / 2, w, h });
            }
        });

        return { backHoles: back, frontHoles: front, leftHoles: left, rightHoles: right };
    }, [objects, width, depth]);

    const wallThickness = 0.2;

    // Calculate Sloped Roof Geometry
    const roofGeometry = useMemo(() => {
        if (roofConfig.type !== 'SLOPED') return null;

        const halfWidth = width / 2;
        const rise = roofConfig.height;
        const slopeLength = Math.sqrt(halfWidth * halfWidth + rise * rise);
        const angle = Math.atan2(rise, halfWidth);

        return { halfWidth, rise, slopeLength, angle };
    }, [width, roofConfig.type, roofConfig.height]);

    // Early return AFTER all hooks
    if (!wallConfig.visible && roofConfig.type === 'NONE') return null;

    return (
        <group>
            {/* Walls */}
            {wallConfig.visible && (
                <group>
                    {/* Back Wall (Z=0) - Draws in XY plane, extrudes +Z */}
                    <WallWithHoles
                        width={width}
                        height={height}
                        thickness={wallThickness}
                        material={wallMaterial}
                        holes={backHoles}
                        position={[0, 0, 0]}
                        rotation={[0, 0, 0]}
                    />

                    {/* Front Wall (Z=depth) - Draws in XY plane, extrudes +Z */}
                    <WallWithHoles
                        width={width}
                        height={height}
                        thickness={wallThickness}
                        material={wallMaterial}
                        holes={frontHoles}
                        position={[0, 0, depth - wallThickness]} // Adjust for thickness to keep inside? Or outside?
                        // Let's align with grid. If grid is 0..depth.
                        // Back wall at 0..thickness.
                        // Front wall at depth-thickness..depth.
                        rotation={[0, 0, 0]}
                    />

                    {/* Left Wall (X=0) - Draws in XY (mapped to ZY), extrudes +Z (mapped to +X) */}
                    {/* We want it to span Z. So we draw width=depth. */}
                    {/* Rotate -90 deg around Y. X becomes Z. */}
                    <WallWithHoles
                        width={depth}
                        height={height}
                        thickness={wallThickness}
                        material={wallMaterial}
                        holes={leftHoles}
                        position={[0, 0, 0]} // Starts at 0,0,0
                        rotation={[0, -Math.PI / 2, 0]} // Rotates +X to +Z
                    />

                    {/* Right Wall (X=width) */}
                    <WallWithHoles
                        width={depth}
                        height={height}
                        thickness={wallThickness}
                        material={wallMaterial}
                        holes={rightHoles}
                        position={[width - wallThickness, 0, 0]} // Starts at width-thickness
                        rotation={[0, -Math.PI / 2, 0]}
                    />
                </group>
            )}

            {/* Roof */}
            {roofConfig.type === 'FLAT' && (
                <mesh
                    position={[width / 2, height + 0.25, depth / 2]}
                    material={roofMaterial}
                >
                    <boxGeometry args={[width + 2, 0.5, depth + 2]} />
                </mesh>
            )}

            {roofConfig.type === 'SLOPED' && roofGeometry && (
                <group position={[width / 2, height, depth / 2]}>
                    {/* Left Slope */}
                    <mesh
                        position={[-roofGeometry.halfWidth / 2, roofGeometry.rise / 2, 0]}
                        rotation={[0, 0, roofGeometry.angle]}
                        material={roofMaterial}
                    >
                        <boxGeometry args={[roofGeometry.slopeLength + 1, 0.5, depth + 2]} />
                    </mesh>

                    {/* Right Slope */}
                    <mesh
                        position={[roofGeometry.halfWidth / 2, roofGeometry.rise / 2, 0]}
                        rotation={[0, 0, -roofGeometry.angle]}
                        material={roofMaterial}
                    >
                        <boxGeometry args={[roofGeometry.slopeLength + 1, 0.5, depth + 2]} />
                    </mesh>
                </group>
            )}

            {/* Gable Ends using ShapeGeometry */}
            {roofConfig.type === 'SLOPED' && roofGeometry && (
                <group position={[width / 2, height, depth / 2]}>
                    {[0, depth].map((zPos, i) => {
                        const shape = new THREE.Shape();
                        shape.moveTo(-width / 2, 0);
                        shape.lineTo(width / 2, 0);
                        shape.lineTo(0, roofConfig.height);
                        shape.lineTo(-width / 2, 0);

                        return (
                            <mesh
                                key={i}
                                position={[0, 0, zPos - depth / 2]}
                                material={wallMaterial}
                            >
                                <shapeGeometry args={[shape]} />
                            </mesh>
                        );
                    })}
                </group>
            )}
        </group>
    );
}
