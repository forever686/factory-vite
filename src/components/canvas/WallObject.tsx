import { useState, useMemo } from 'react';
import { useStore, FactoryObject } from '@/store/useStore';
import * as THREE from 'three';

interface WallObjectProps {
    data: FactoryObject;
}

export default function WallObject({ data }: WallObjectProps) {
    const { selectedId, setSelectedId } = useStore();
    const [hovered, setHovered] = useState(false);
    const isSelected = selectedId === data.id;

    const { dimensions, type, color } = data;
    const [width, height, depth] = dimensions;

    // Frame thickness
    const frameThickness = 0.1;
    const frameDepth = depth + 0.05; // Slightly thicker than wall/object to stick out

    const material = useMemo(() => {
        const baseColor = color || (type === 'DOOR' ? '#475569' : '#94A3B8');
        return new THREE.MeshStandardMaterial({
            color: isSelected ? '#3B82F6' : (hovered ? '#64748B' : baseColor),
            roughness: 0.5,
            metalness: 0.1,
            emissive: isSelected ? '#1D4ED8' : '#000000',
            emissiveIntensity: isSelected ? 0.2 : 0
        });
    }, [color, type, isSelected, hovered]);

    const glassMaterial = useMemo(() => {
        return new THREE.MeshStandardMaterial({
            color: '#A5F3FC',
            transparent: true,
            opacity: 0.3,
            roughness: 0.1,
            metalness: 0.1
        });
    }, []);

    return (
        <group
            position={data.position}
            rotation={data.rotation}
            onClick={(e) => {
                e.stopPropagation();
                setSelectedId(data.id);
            }}
            onPointerOver={(e) => {
                e.stopPropagation();
                setHovered(true);
                document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
                setHovered(false);
                document.body.style.cursor = 'default';
            }}
        >
            {/* Frame / Main Body */}
            {type === 'DOOR' ? (
                <group>
                    {/* Door Frame - Left */}
                    <mesh position={[-width / 2 + frameThickness / 2, 0, 0]}>
                        <boxGeometry args={[frameThickness, height, frameDepth]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                    {/* Door Frame - Right */}
                    <mesh position={[width / 2 - frameThickness / 2, 0, 0]}>
                        <boxGeometry args={[frameThickness, height, frameDepth]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                    {/* Door Frame - Top */}
                    <mesh position={[0, height / 2 - frameThickness / 2, 0]}>
                        <boxGeometry args={[width, frameThickness, frameDepth]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                    {/* Door Panel */}
                    <mesh position={[0, -frameThickness / 2, 0]}>
                        <boxGeometry args={[width - frameThickness * 2, height - frameThickness, depth]} />
                        <primitive object={material} />
                    </mesh>
                    {/* Handle */}
                    <mesh position={[width / 2 - 0.4, 0, depth / 2 + 0.02]}>
                        <boxGeometry args={[0.1, 0.4, 0.05]} />
                        <meshStandardMaterial color="#CBD5E1" />
                    </mesh>
                </group>
            ) : (
                <group>
                    {/* Window Frame - Left */}
                    <mesh position={[-width / 2 + frameThickness / 2, 0, 0]}>
                        <boxGeometry args={[frameThickness, height, frameDepth]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                    {/* Window Frame - Right */}
                    <mesh position={[width / 2 - frameThickness / 2, 0, 0]}>
                        <boxGeometry args={[frameThickness, height, frameDepth]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                    {/* Window Frame - Top */}
                    <mesh position={[0, height / 2 - frameThickness / 2, 0]}>
                        <boxGeometry args={[width, frameThickness, frameDepth]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                    {/* Window Frame - Bottom */}
                    <mesh position={[0, -height / 2 + frameThickness / 2, 0]}>
                        <boxGeometry args={[width, frameThickness, frameDepth]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                    {/* Glass */}
                    <mesh>
                        <boxGeometry args={[width - frameThickness * 2, height - frameThickness * 2, depth / 2]} />
                        <primitive object={glassMaterial} />
                    </mesh>
                </group>
            )}
        </group>
    );
}

