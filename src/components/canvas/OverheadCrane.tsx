import { useStore } from '@/store/useStore';
import { FactoryObject } from '@/store/useStore';
import * as THREE from 'three';
import { useMemo, useState } from 'react';

interface OverheadCraneProps {
    data: FactoryObject;
}

export default function OverheadCrane({ data }: OverheadCraneProps) {
    const { factoryDimensions, objects, setSelectedId, selectedId } = useStore();
    const { position, rotation, color, id } = data;
    const [hovered, setHovered] = useState(false);
    const isSelected = selectedId === id;

    // Find the room this crane is inside (if any)
    const containerRoom = useMemo(() => {
        return objects.find(obj => {
            if (obj.type !== 'ROOM') return false;

            // Check if crane position is within room bounds
            // Room position is center-based
            const halfW = obj.dimensions[0] / 2;
            const halfD = obj.dimensions[2] / 2;

            const inX = position[0] >= obj.position[0] - halfW && position[0] <= obj.position[0] + halfW;
            const inZ = position[2] >= obj.position[2] - halfD && position[2] <= obj.position[2] + halfD;

            return inX && inZ;
        });
    }, [objects, position]);

    // Dimensions to use (Factory or Room)
    const containerWidth = containerRoom ? containerRoom.dimensions[0] : factoryDimensions.width;
    const containerDepth = containerRoom ? containerRoom.dimensions[2] : factoryDimensions.depth;
    const containerHeight = containerRoom ? containerRoom.dimensions[1] : factoryDimensions.height;

    // Container center position
    const containerX = containerRoom ? containerRoom.position[0] : factoryDimensions.width / 2;
    const containerZ = containerRoom ? containerRoom.position[2] : factoryDimensions.depth / 2;

    // Calculate fixed Y position (Roof height)
    // Room visual extends from local 0 to H. So World Top = Room.position.y + H.
    // Factory Top = factoryDimensions.height.
    // Note: Room.position.y might be H/2 if placed by controller, meaning it floats. 
    // We'll stick to the visual top.
    const containerTopY = containerRoom
        ? containerRoom.position[1] + containerHeight
        : containerHeight;

    const craneY = containerTopY - 1.5; // Fixed height from ceiling

    // Check if rotated 90 degrees (approx)
    const isRotated = Math.abs(rotation[1]) > 0.1;

    // Crane dimensions
    const railHeight = 0.5;
    const railWidth = 0.3;
    const bridgeHeight = 0.8;
    const bridgeWidth = 1.0; // Width of the bridge beam itself
    const hoistSize = 1.2;
    const railOffset = 1.0; // Distance from wall

    const railMaterial = useMemo(() => new THREE.MeshPhongMaterial({
        color: hovered ? '#666666' : '#555555'
    }), [hovered]);

    const bridgeMaterial = useMemo(() => new THREE.MeshPhongMaterial({
        color: isSelected ? '#3B82F6' : (color || '#F59E0B'),
        emissive: isSelected ? '#1D4ED8' : '#000000',
        emissiveIntensity: isSelected ? 0.2 : 0
    }), [color, isSelected]);

    const hoistMaterial = useMemo(() => new THREE.MeshPhongMaterial({ color: '#333333' }), []);

    if (isRotated) {
        // Spanning Depth (Rails along X-axis)
        return (
            <group
                onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(id);
                }}
                onPointerOver={(e) => {
                    e.stopPropagation();
                    setHovered(true);
                }}
                onPointerOut={(e) => {
                    setHovered(false);
                }}
            >
                {/* Rails - Along X axis */}
                {/* Front Rail (Z+) */}
                <mesh position={[containerX, craneY, containerZ + containerDepth / 2 - railOffset]} material={railMaterial}>
                    <boxGeometry args={[containerWidth, railHeight, railWidth]} />
                </mesh>
                {/* Back Rail (Z-) */}
                <mesh position={[containerX, craneY, containerZ - containerDepth / 2 + railOffset]} material={railMaterial}>
                    <boxGeometry args={[containerWidth, railHeight, railWidth]} />
                </mesh>

                {/* Bridge - Moves along X axis based on object position X */}
                <group position={[position[0], craneY + railHeight / 2 + bridgeHeight / 2, containerZ]}>
                    <mesh material={bridgeMaterial}>
                        <boxGeometry args={[bridgeWidth, bridgeHeight, containerDepth - railOffset * 2]} />
                    </mesh>

                    {/* Hoist - Moves along Z axis based on object position Z */}
                    {/* Local Z = position.z - containerZ */}
                    <group position={[0, -bridgeHeight / 2 - hoistSize / 2, position[2] - containerZ]}>
                        <mesh material={hoistMaterial}>
                            <boxGeometry args={[hoistSize, hoistSize, hoistSize]} />
                        </mesh>
                        {/* Hook */}
                        <mesh position={[0, -2, 0]}>
                            <cylinderGeometry args={[0.05, 0.05, 4]} />
                            <meshStandardMaterial color="#000000" />
                        </mesh>
                        <mesh position={[0, -4, 0]} rotation={[0, Math.PI / 2, 0]}>
                            <torusGeometry args={[0.3, 0.05, 16, 100]} />
                            <meshStandardMaterial color="#F59E0B" />
                        </mesh>
                    </group>
                </group>
            </group>
        );
    } else {
        // Spanning Width (Rails along Z-axis) - Default
        return (
            <group
                onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(id);
                }}
                onPointerOver={(e) => {
                    e.stopPropagation();
                    setHovered(true);
                }}
                onPointerOut={(e) => {
                    setHovered(false);
                }}
            >
                {/* Rails - Along Z axis */}
                {/* Left Rail (X-) */}
                <mesh position={[containerX - containerWidth / 2 + railOffset, craneY, containerZ]} material={railMaterial}>
                    <boxGeometry args={[railWidth, railHeight, containerDepth]} />
                </mesh>
                {/* Right Rail (X+) */}
                <mesh position={[containerX + containerWidth / 2 - railOffset, craneY, containerZ]} material={railMaterial}>
                    <boxGeometry args={[railWidth, railHeight, containerDepth]} />
                </mesh>

                {/* Bridge - Moves along Z axis based on object position Z */}
                <group position={[containerX, craneY + railHeight / 2 + bridgeHeight / 2, position[2]]}>
                    <mesh material={bridgeMaterial}>
                        <boxGeometry args={[containerWidth - railOffset * 2, bridgeHeight, bridgeWidth]} />
                    </mesh>

                    {/* Hoist - Moves along X axis based on object position X */}
                    {/* Local X = position.x - containerX */}
                    <group position={[position[0] - containerX, -bridgeHeight / 2 - hoistSize / 2, 0]}>
                        <mesh material={hoistMaterial}>
                            <boxGeometry args={[hoistSize, hoistSize, hoistSize]} />
                        </mesh>
                        {/* Hook */}
                        <mesh position={[0, -2, 0]}>
                            <cylinderGeometry args={[0.05, 0.05, 4]} />
                            <meshStandardMaterial color="#000000" />
                        </mesh>
                        <mesh position={[0, -4, 0]}>
                            <torusGeometry args={[0.3, 0.05, 16, 100]} />
                            <meshStandardMaterial color="#F59E0B" />
                        </mesh>
                    </group>
                </group>
            </group>
        );
    }
}
