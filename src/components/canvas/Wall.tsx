import { useState } from 'react';
import { useStore, FactoryObject } from '@/store/useStore';

interface WallProps {
    data: FactoryObject;
}

export default function Wall({ data }: WallProps) {
    const { selectedId, setSelectedId } = useStore();
    const [hovered, setHovered] = useState(false);
    const isSelected = selectedId === data.id;

    // Determine color based on state
    const getColor = () => {
        if (isSelected) return "#ffd700"; // Gold when selected
        if (hovered) return "#f0f0f0"; // Light gray when hovered
        return data.color || "#e0e0e0"; // Custom color or default
    };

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
            <mesh>
                <boxGeometry args={data.dimensions} />
                <meshStandardMaterial
                    color={getColor()}
                    roughness={0.5}
                />
            </mesh>
        </group>
    );
}
