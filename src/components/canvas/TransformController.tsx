import { useEffect, useRef } from 'react';
import { TransformControls } from '@react-three/drei';
import { useStore } from '@/store/useStore';

export default function TransformController() {
    const { selectedId, objects, updateObject, snapToGrid, snapInterval, factoryDimensions, placementRestricted, transformMode } = useStore();
    const transformRef = useRef<any>(null);
    const selectedObject = objects.find(obj => obj.id === selectedId);

    // ... (keep existing code)

    // Handle transform changes
    const handleChange = () => {
        if (!transformRef.current || !selectedObject) return;

        const object = transformRef.current.object;
        if (!object) return;

        // Get current position, rotation, and scale
        let position: [number, number, number] = [
            object.position.x,
            object.position.y,
            object.position.z
        ];

        // Apply grid snapping for position if enabled
        if (transformRef.current.mode === 'translate' && snapToGrid) {
            position = [
                Math.round(position[0] / snapInterval) * snapInterval,
                position[1], // Don't snap Y axis during drag
                Math.round(position[2] / snapInterval) * snapInterval
            ];
        }

        // Boundary constraints: keep object within factory bounds if restricted
        if (placementRestricted && transformRef.current.mode === 'translate') {
            // Calculate AABB (Axis Aligned Bounding Box) based on rotation
            const rotationY = object.rotation.y;
            const w = selectedObject.dimensions[0];
            const d = selectedObject.dimensions[2];

            // Project dimensions onto X and Z axes
            const effectiveWidth = Math.abs(w * Math.cos(rotationY)) + Math.abs(d * Math.sin(rotationY));
            const effectiveDepth = Math.abs(w * Math.sin(rotationY)) + Math.abs(d * Math.cos(rotationY));

            const halfWidth = effectiveWidth / 2;
            const halfDepth = effectiveDepth / 2;

            position[0] = Math.max(halfWidth, Math.min(factoryDimensions.width - halfWidth, position[0]));
            position[2] = Math.max(halfDepth, Math.min(factoryDimensions.depth - halfDepth, position[2]));
        }

        // Ground constraint: if object cannot float, keep it on the ground
        if (!selectedObject.canFloat && transformRef.current.mode === 'translate') {
            position[1] = 0;
        }

        const rotation: [number, number, number] = [
            object.rotation.x,
            object.rotation.y,
            object.rotation.z
        ];

        const scale = object.scale;
        const dimensions: [number, number, number] = [
            selectedObject.dimensions[0] * scale.x,
            selectedObject.dimensions[1] * scale.y,
            selectedObject.dimensions[2] * scale.z
        ];

        // Update the object in store
        updateObject(selectedObject.id, {
            position,
            rotation,
            dimensions
        });

        // Reset scale to 1 after applying to dimensions
        if (transformRef.current.mode === 'scale') {
            object.scale.set(1, 1, 1);
        }
    };

    if (!selectedObject) return null;

    return (
        <TransformControls
            ref={transformRef}
            position={selectedObject.position}
            rotation={selectedObject.rotation}
            mode={transformMode}
            onChange={handleChange}
            onMouseDown={() => {
                // Disable orbit controls when dragging
                if (transformRef.current) {
                    const orbitControls = transformRef.current.camera?.parent?.children.find(
                        (child: any) => child.isOrbitControls
                    );
                    if (orbitControls) {
                        (orbitControls as any).enabled = false;
                    }
                }
            }}
            onMouseUp={() => {
                // Re-enable orbit controls after dragging
                if (transformRef.current) {
                    const orbitControls = transformRef.current.camera?.parent?.children.find(
                        (child: any) => child.isOrbitControls
                    );
                    if (orbitControls) {
                        (orbitControls as any).enabled = true;
                    }
                }
            }}
        />
    );
}
