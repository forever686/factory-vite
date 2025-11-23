import { useState, useMemo } from 'react';
import { useStore, FactoryObject } from '@/store/useStore';
import * as THREE from 'three';

interface WallProps {
    data: FactoryObject;
}

export default function Wall({ data }: WallProps) {
    const { selectedId, setSelectedId } = useStore();
    const [hovered, setHovered] = useState(false);
    const isSelected = selectedId === data.id;

    const { dimensions, color } = data;
    const [width, height, depth] = dimensions;

    const material = useMemo(() => {
        const baseColor = color || '#64748B';
        return new THREE.MeshStandardMaterial({
            color: isSelected ? '#3B82F6' : (hovered ? '#94A3B8' : baseColor),
            roughness: 0.8,
            metalness: 0.2,
            emissive: isSelected ? '#1D4ED8' : '#000000',
            emissiveIntensity: isSelected ? 0.3 : 0
        });
    }, [color, isSelected, hovered]);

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
            <mesh castShadow receiveShadow>
                <boxGeometry args={[width, height, depth]} />
                <primitive object={material} />
            </mesh>
        </group>
    );
}
