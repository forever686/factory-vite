import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ObjectType = 'MACHINE' | 'CRANE' | 'ZONE' | 'WALL' | 'DOOR' | 'WINDOW' | 'ROOM';

export interface FactoryObject {
    id: string;
    type: ObjectType;
    name: string;
    position: [number, number, number];
    rotation: [number, number, number];
    dimensions: [number, number, number]; // [width, height, depth]
    color?: string; // Optional custom color
    properties?: Record<string, any>;
    parentId?: string; // For hierarchy (e.g. Window in Wall, Machine in Room)
    canFloat?: boolean; // Whether object can be positioned above ground (default: false)
    equipmentType?: 'CNC' | 'LATHE' | 'GANTRY_MILL' | 'DEEP_HOLE_DRILL' | 'PIPE_LASER_CUTTER' | 'BAND_SAW' | 'PIPE_BENDER' | 'CMM' | 'INSPECTION_ROOM' | 'ELECTRICAL_CABINET' | 'TRANSFORMER' | 'ASSEMBLY_TABLE' | 'WELDING_GAS' | 'SHELF' | 'RAW_MATERIAL'; // Equipment subtype
}

export interface FloorMarker {
    id: string;
    type: 'line' | 'rectangle' | 'circle';
    name: string;
    points: [number, number][]; // [x, z] coordinates
    color: string;
    width: number;
    label?: string; // Optional text label for zones
    filled?: boolean; // Whether to fill the shape (for zones)
    opacity?: number; // Fill opacity (0-1), default 0.2
    showLabel?: boolean; // Whether to show the label, default true
}

export interface WallConfig {
    visible: boolean;
    opacity: number;
    transparent: boolean;
    color: string;
}

export interface RoofConfig {
    type: 'NONE' | 'FLAT' | 'SLOPED';
    height: number; // Height of the slope (apex height relative to wall top)
    color: string;
    opacity: number;
    transparent: boolean;
}

interface FactoryState {
    factoryDimensions: {
        width: number;
        depth: number;
        height: number;
    };
    objects: FactoryObject[];
    selectedId: string | null;
    showGrid: boolean;
    snapToGrid: boolean;
    snapInterval: number; // in meters
    floorMarkers: FloorMarker[];
    drawingMode: boolean;
    markerSettings: {
        color: string;
        width: number;
        shapeType: 'line' | 'rectangle' | 'circle';
        isZoneMode: boolean;
        zoneLabel?: string;
    };
    selectedMarkerId: string | null;
    markerMoveMode: boolean; // Toggle for moving markers vs camera control
    isDraggingMarker: boolean; // True when actively dragging a marker
    isHoveringMarker: boolean; // True when mouse is over a selected marker
    transformMode: 'translate' | 'rotate' | 'scale'; // Current transform mode

    // Structure Config
    wallConfig: WallConfig;
    roofConfig: RoofConfig;
    placementRestricted: boolean;

    setFactoryDimensions: (dimensions: { width: number; depth: number; height: number }) => void;
    setWallConfig: (config: Partial<WallConfig>) => void;
    setRoofConfig: (config: Partial<RoofConfig>) => void;
    setPlacementRestricted: (restricted: boolean) => void;

    addObject: (object: FactoryObject) => void;
    updateObject: (id: string, updates: Partial<FactoryObject>) => void;
    removeObject: (id: string) => void;
    duplicateObject: (id: string) => void;
    setSelectedId: (id: string | null) => void;
    setShowGrid: (show: boolean) => void;
    setSnapToGrid: (snap: boolean) => void;
    setSnapInterval: (interval: number) => void;
    addFloorMarker: (marker: FloorMarker) => void;
    removeFloorMarker: (id: string) => void;
    setDrawingMode: (mode: boolean) => void;
    setMarkerSettings: (settings: { color: string; width: number; shapeType: 'line' | 'rectangle' | 'circle'; isZoneMode: boolean; zoneLabel?: string }) => void;
    setSelectedMarkerId: (id: string | null) => void;
    updateFloorMarker: (id: string, updates: Partial<FloorMarker>) => void;
    duplicateFloorMarker: (id: string) => void;
    setMarkerMoveMode: (mode: boolean) => void;
    setIsDraggingMarker: (dragging: boolean) => void;
    setIsHoveringMarker: (hovering: boolean) => void;
    setTransformMode: (mode: 'translate' | 'rotate' | 'scale') => void;

    // View Mode
    is2DMode: boolean;
    setIs2DMode: (is2D: boolean) => void;

    // Actions for file persistence
    loadState: (state: Partial<FactoryState>) => void;
    resetState: () => void;
}

export const useStore = create<FactoryState>()(
    persist(
        (set) => ({
            factoryDimensions: {
                width: 100,
                depth: 60,
                height: 25,
            },
            objects: [],
            selectedId: null,
            showGrid: true,
            snapToGrid: false,
            snapInterval: 1, // 1 meter
            floorMarkers: [],
            drawingMode: false,
            markerSettings: {
                color: '#F59E0B',
                width: 5,
                shapeType: 'line',
                isZoneMode: false,
                zoneLabel: ''
            },
            selectedMarkerId: null,
            markerMoveMode: false,
            isDraggingMarker: false,
            isHoveringMarker: false,
            transformMode: 'translate',
            is2DMode: false,

            // Default Structure Config
            wallConfig: {
                visible: true,
                opacity: 0.3,
                transparent: true,
                color: '#ffffff'
            },
            roofConfig: {
                type: 'NONE',
                height: 5,
                opacity: 1,
                transparent: false,
                color: '#4B5563'
            },
            placementRestricted: false,

            setFactoryDimensions: (dimensions) => set({ factoryDimensions: dimensions }),
            setWallConfig: (config) => set((state) => ({ wallConfig: { ...state.wallConfig, ...config } })),
            setRoofConfig: (config) => set((state) => ({ roofConfig: { ...state.roofConfig, ...config } })),
            setPlacementRestricted: (restricted) => set({ placementRestricted: restricted }),

            addObject: (object) => set((state) => ({ objects: [...state.objects, object] })),
            updateObject: (id, updates) =>
                set((state) => ({
                    objects: state.objects.map((obj) => (obj.id === id ? { ...obj, ...updates } : obj)),
                })),
            removeObject: (id) =>
                set((state) => ({
                    objects: state.objects.filter((obj) => obj.id !== id),
                    selectedId: state.selectedId === id ? null : state.selectedId
                })),
            duplicateObject: (id) =>
                set((state) => {
                    const original = state.objects.find((obj) => obj.id === id);
                    if (!original) return state;

                    const duplicate: FactoryObject = {
                        ...original,
                        id: crypto.randomUUID(),
                        name: `${original.name} (副本)`,
                        position: [
                            original.position[0] + 2,
                            original.position[1],
                            original.position[2] + 2
                        ]
                    };

                    return {
                        objects: [...state.objects, duplicate],
                        selectedId: duplicate.id,
                        selectedMarkerId: null
                    };
                }),
            setSelectedId: (id) => set((state) => ({ selectedId: id, selectedMarkerId: id ? null : state.selectedMarkerId })),
            setShowGrid: (show) => set({ showGrid: show }),
            setSnapToGrid: (snap) => set({ snapToGrid: snap }),
            setSnapInterval: (interval) => set({ snapInterval: interval }),
            addFloorMarker: (marker) => set((state) => ({ floorMarkers: [...state.floorMarkers, marker] })),
            removeFloorMarker: (id) => set((state) => ({
                floorMarkers: state.floorMarkers.filter(m => m.id !== id),
                selectedMarkerId: state.selectedMarkerId === id ? null : state.selectedMarkerId
            })),
            setDrawingMode: (mode) => set({ drawingMode: mode }),
            setMarkerSettings: (settings) => set({ markerSettings: settings }),
            setSelectedMarkerId: (id) => set((state) => ({ selectedMarkerId: id, selectedId: id ? null : state.selectedId })),
            updateFloorMarker: (id, updates) =>
                set((state) => ({
                    floorMarkers: state.floorMarkers.map((m) => (m.id === id ? { ...m, ...updates } : m))
                })),
            duplicateFloorMarker: (id) =>
                set((state) => {
                    const marker = state.floorMarkers.find(m => m.id === id);
                    if (!marker) return state;

                    // Offset the duplicated marker slightly
                    const offset = 2; // 2 meters offset
                    const newPoints: [number, number][] = marker.points.map(p => [p[0] + offset, p[1] + offset]);

                    const newMarker: FloorMarker = {
                        ...marker,
                        id: crypto.randomUUID(),
                        name: marker.name + ' (副本)',
                        points: newPoints
                    };

                    return {
                        floorMarkers: [...state.floorMarkers, newMarker],
                        selectedMarkerId: newMarker.id,
                        selectedId: null
                    };
                }),
            setMarkerMoveMode: (mode) => set({ markerMoveMode: mode }),
            setIsDraggingMarker: (dragging) => set({ isDraggingMarker: dragging }),
            setIsHoveringMarker: (hovering) => set({ isHoveringMarker: hovering }),
            setTransformMode: (mode) => set({ transformMode: mode }),
            setIs2DMode: (is2D) => set({ is2DMode: is2D }),

            loadState: (newState) => set((state) => ({ ...state, ...newState })),
            resetState: () => set({
                objects: [],
                floorMarkers: [],
                factoryDimensions: { width: 100, depth: 60, height: 25 },
                selectedId: null,
                selectedMarkerId: null,
                is2DMode: false
            }),
        }),
        {
            name: 'factory-storage', // unique name for localStorage key
            partialize: (state) => ({
                factoryDimensions: state.factoryDimensions,
                objects: state.objects,
                showGrid: state.showGrid,
                snapToGrid: state.snapToGrid,
                snapInterval: state.snapInterval,
                floorMarkers: state.floorMarkers,
                markerSettings: state.markerSettings,
                wallConfig: state.wallConfig,
                roofConfig: state.roofConfig,
                placementRestricted: state.placementRestricted,
            }),
        }
    )
);
