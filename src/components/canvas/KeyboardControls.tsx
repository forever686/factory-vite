import { useEffect } from 'react';
import { useStore } from '@/store/useStore';

export default function KeyboardControls() {
    const { selectedId, objects, updateObject, removeObject, snapToGrid, snapInterval, factoryDimensions } = useStore();

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!selectedId) return;

            const selectedObject = objects.find(obj => obj.id === selectedId);
            if (!selectedObject) return;

            // Prevent default behavior for arrow keys and other control keys
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'q', 'e', 'Q', 'E', 'Delete', 'Backspace'].includes(e.key)) {
                // Don't prevent default for Backspace if we are in an input (handled by early return above, but good to be safe)
                // We use e.target instead of document.activeElement for better reliability
                if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

                e.preventDefault();
            }

            if (e.key === 'Delete' || e.key === 'Backspace') {
                removeObject(selectedId);
                return;
            }

            const moveStep = e.shiftKey ? 0.1 : (snapToGrid ? snapInterval : 1);
            const rotateStep = e.shiftKey ? (Math.PI / 180) : (Math.PI / 12); // 1° or 15°

            const newPosition: [number, number, number] = [...selectedObject.position];
            const newRotation: [number, number, number] = [...selectedObject.rotation];
            let positionChanged = false; // Track if position actually changed

            switch (e.key) {
                case 'ArrowUp':
                    // Move forward (negative Z)
                    newPosition[2] -= moveStep;
                    positionChanged = true;
                    break;
                case 'ArrowDown':
                    // Move backward (positive Z)
                    newPosition[2] += moveStep;
                    positionChanged = true;
                    break;
                case 'ArrowLeft':
                    // Move left (negative X)
                    newPosition[0] -= moveStep;
                    positionChanged = true;
                    break;
                case 'ArrowRight':
                    // Move right (positive X)
                    newPosition[0] += moveStep;
                    positionChanged = true;
                    break;
                case 'PageUp':
                    // Move up (only if canFloat is true)
                    if (selectedObject.canFloat) {
                        newPosition[1] += moveStep;
                        positionChanged = true;
                    }
                    break;
                case 'PageDown':
                    // Move down (only if canFloat is true, and not below ground)
                    if (selectedObject.canFloat) {
                        newPosition[1] = Math.max(selectedObject.dimensions[1] / 2, newPosition[1] - moveStep);
                        positionChanged = true;
                    }
                    break;
                case 'q':
                case 'Q':
                    // Rotate counter-clockwise (Y axis)
                    newRotation[1] -= rotateStep;
                    break;
                case 'e':
                case 'E':
                    // Rotate clockwise (Y axis)
                    newRotation[1] += rotateStep;
                    break;
                default:
                    return; // Don't update if no relevant key

            }

            // Apply snap to grid if enabled (only for position changes)
            if (positionChanged && snapToGrid && !e.shiftKey) {
                newPosition[0] = Math.round(newPosition[0] / snapInterval) * snapInterval;
                newPosition[2] = Math.round(newPosition[2] / snapInterval) * snapInterval;
            }

            // Boundary constraints: keep object within factory bounds (only for position changes)
            if (positionChanged) {
                const halfWidth = selectedObject.dimensions[0] / 2;
                const halfDepth = selectedObject.dimensions[2] / 2;

                newPosition[0] = Math.max(halfWidth, Math.min(factoryDimensions.width - halfWidth, newPosition[0]));
                newPosition[2] = Math.max(halfDepth, Math.min(factoryDimensions.depth - halfDepth, newPosition[2]));

                // Ground constraint: if object cannot float, keep it on the ground (only when position changes)
                if (!selectedObject.canFloat) {
                    newPosition[1] = selectedObject.dimensions[1] / 2; // Half height to sit on ground
                }
            }

            updateObject(selectedId, {
                position: newPosition,
                rotation: newRotation
            });
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedId, objects, updateObject, snapToGrid, snapInterval, factoryDimensions]);

    return null; // This component doesn't render anything
}
