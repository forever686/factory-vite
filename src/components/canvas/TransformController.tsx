import { useEffect, useRef } from 'react';
import { TransformControls } from '@react-three/drei';
import { useStore } from '@/store/useStore';

export default function TransformController() {
    const { selectedId, objects, updateObject, snapToGrid, snapInterval, factoryDimensions } = useStore();
    const transformRef = useRef<any>(null);
    const selectedObject = objects.find(obj => obj.id === selectedId);

    // Handle keyboard shortcuts for mode switching
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!transformRef.current || !selectedId) return;

            // Mode switching
            if (e.key === 't' || e.key === 'T') {
                transformRef.current.setMode('translate');
            } else if (e.key === 'r' || e.key === 'R') {
                transformRef.current.setMode('rotate');
            } else if (e.key === 's' || e.key === 'S') {
                transformRef.current.setMode('scale');
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedId]);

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

        // Boundary constraints: keep object within factory bounds
        const halfWidth = selectedObject.dimensions[0] / 2;
        const halfDepth = selectedObject.dimensions[2] / 2;

        position[0] = Math.max(halfWidth, Math.min(factoryDimensions.width - halfWidth, position[0]));
        position[2] = Math.max(halfDepth, Math.min(factoryDimensions.depth - halfDepth, position[2]));

        // Ground constraint: if object cannot float, keep it on the ground
        if (!selectedObject.canFloat) {
            position[1] = selectedObject.dimensions[1] / 2; // Half height to sit on ground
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
        object.scale.set(1, 1, 1);
    };

    if (!selectedObject) return null;

    return (
        <TransformControls
            ref={transformRef}
            position={selectedObject.position}
            rotation={selectedObject.rotation}
            mode="translate"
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
