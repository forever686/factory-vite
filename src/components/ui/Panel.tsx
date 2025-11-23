import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import {
    Plus, Box, Square, Trash2, Copy, PenTool, LayoutGrid,
    Hammer, Factory, MousePointer2, Settings, ScanLine,
    Package, Zap, Ruler, DoorOpen, AppWindow, Monitor, Grid3X3,
    ChevronLeft, ChevronRight
} from 'lucide-react';
import { EQUIPMENT_CONFIGS, createEquipment, EquipmentCategory } from '@/config/equipmentConfig';

// 定义分类显示的元数据（图标和中文名称）
const CATEGORY_META: Record<EquipmentCategory, { label: string; icon: any }> = {
    MACHINING: { label: '精密机加工', icon: Settings },
    PIPE_PROCESSING: { label: '管材加工', icon: Factory },
    QUALITY_CONTROL: { label: '质量检测', icon: ScanLine },
    STORAGE_LOGISTICS: { label: '仓储物流', icon: Package },
    FACILITY: { label: '厂务设施', icon: Zap },
};

export default function Panel() {
    const {
        addObject, removeObject, duplicateObject, selectedId, objects, setSelectedId,
        drawingMode, setDrawingMode, markerSettings, setMarkerSettings,
        selectedMarkerId, setSelectedMarkerId, floorMarkers, removeFloorMarker, updateFloorMarker, duplicateFloorMarker,
        setTransformMode, transformMode,
        showGrid, setShowGrid,
        is2DMode, setIs2DMode
    } = useStore();

    const [isPanelExpanded, setIsPanelExpanded] = useState(true);

    const selectedObject = objects.find(obj => obj.id === selectedId);
    const selectedMarker = floorMarkers.find(m => m.id === selectedMarkerId);

    // Handle keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ignore if typing in an input
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

            if (e.key === 'Delete') {
                if (selectedId) removeObject(selectedId);
                else if (selectedMarkerId) removeFloorMarker(selectedMarkerId);
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'd' && selectedId) {
                e.preventDefault();
                duplicateObject(selectedId);
            }
            if (e.key === 'Escape') {
                if (drawingMode) setDrawingMode(false);
                else if (selectedMarkerId) setSelectedMarkerId(null);
                else if (selectedId) setSelectedId(null);
            }

            // Transform modes
            if (e.key.toLowerCase() === 't') setTransformMode('translate');
            if (e.key.toLowerCase() === 'r') setTransformMode('rotate');
            if (e.key.toLowerCase() === 's') setTransformMode('scale');
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedId, setSelectedId, removeObject, duplicateObject, drawingMode, setDrawingMode, selectedMarkerId, removeFloorMarker, setSelectedMarkerId, setTransformMode]);

    const handleAddWall = () => {
        addObject({
            id: crypto.randomUUID(),
            type: 'WALL',
            name: '新墙体',
            position: [15, 2.5, 15],
            rotation: [0, 0, 0],
            dimensions: [0.2, 5, 10],
        });
    };

    const handleAddRoom = () => {
        addObject({
            id: crypto.randomUUID(),
            type: 'ROOM',
            name: '新房间',
            position: [30, 0, 30],
            rotation: [0, 0, 0],
            dimensions: [10, 2, 10],
        });
    };

    const handleAddCrane = () => {
        addObject({
            id: crypto.randomUUID(),
            type: 'CRANE',
            name: '行车',
            position: [15, 12, 15], // High up
            rotation: [0, 0, 0],
            dimensions: [10, 2, 5],
        });
    };

    const handleAddDoor = () => {
        addObject({
            id: crypto.randomUUID(),
            type: 'DOOR',
            name: '门',
            position: [15, 1.5, 0], // On the wall (approx)
            rotation: [0, 0, 0],
            dimensions: [2, 3, 0.2],
            color: '#475569',
        });
    };

    const handleAddWindow = () => {
        addObject({
            id: crypto.randomUUID(),
            type: 'WINDOW',
            name: '窗户',
            position: [20, 2, 0], // On the wall (approx)
            rotation: [0, 0, 0],
            dimensions: [2, 1.5, 0.2],
            color: '#94A3B8',
            canFloat: true
        });
    };

    // 更加紧凑的 Section Header
    const SectionHeader = ({ icon: Icon, title }: { icon: any, title: string }) => (
        <div className="flex items-center gap-1.5 text-slate-500 mb-2 mt-3 px-1">
            <Icon className="w-3 h-3" />
            <span className="text-[10px] uppercase tracking-wider font-bold">{title}</span>
        </div>
    );

    // 更加紧凑的 Action Button
    const ActionButton = ({ onClick, icon: Icon, label, active = false, color = 'slate' }: any) => {
        const baseClass = "w-full flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-sm transition-all text-[11px] font-medium border";
        const colorClasses = {
            slate: active
                ? "bg-blue-600 border-blue-500 text-white"
                : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:border-slate-600 hover:text-white",
            red: "bg-red-900/20 border-red-900/50 text-red-400 hover:bg-red-900/40 hover:border-red-500",
            purple: "bg-purple-900/20 border-purple-900/50 text-purple-400 hover:bg-purple-900/40 hover:border-purple-500",
            yellow: active
                ? "bg-yellow-600 border-yellow-500 text-white"
                : "bg-yellow-900/20 border-yellow-900/50 text-yellow-400 hover:bg-yellow-900/40 hover:border-yellow-500"
        };

        return (
            <button onClick={onClick} className={`${baseClass} ${(colorClasses as any)[color]}`}>
                <Icon className="w-3 h-3" />
                {label}
            </button>
        );
    };

    // 辅助函数：按分类获取设备
    const getEquipmentByCategory = (category: string) => {
        return EQUIPMENT_CONFIGS.filter(item => item.category === category);
    };

    // 渲染设备按钮 (极简模式)
    const renderEquipmentButton = (item: typeof EQUIPMENT_CONFIGS[0]) => (
        <button
            key={item.type}
            onClick={() => addObject(createEquipment(item.type, [5 + Math.random() * 5, 0, 5]))}
            title={item.description} // 鼠标悬停显示描述
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-500 p-1.5 rounded-sm transition-all group text-left"
        >
            <div className="w-5 h-5 min-w-[20px] rounded-[2px] bg-slate-900 flex items-center justify-center text-slate-500 group-hover:text-blue-400 transition-colors">
                <Plus className="w-3 h-3" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 group-hover:text-white truncate">
                {item.displayName}
            </span>
        </button>
    );

    return (
        // 宽度调整：w-64 -> w-60，使整体更瘦
        <div className={`absolute top-3 left-3 ${isPanelExpanded ? 'w-60' : 'w-14'} bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 shadow-2xl text-slate-300 font-sans text-xs rounded-md max-h-[calc(100vh-24px)] overflow-hidden flex flex-col transition-all duration-300`}>

            <div className="flex items-center justify-between px-3 py-2 bg-slate-800/80 border-b border-slate-700 shrink-0">
                {isPanelExpanded ? (
                    <>
                        <div className="flex items-center gap-2">
                            <LayoutGrid className="w-3.5 h-3.5 text-blue-400" />
                            <span className="font-bold tracking-wider text-[11px] uppercase text-slate-100">工厂组件库</span>
                        </div>
                        <button
                            onClick={() => setIsPanelExpanded(false)}
                            className="text-slate-400 hover:text-white transition-colors"
                            title="收起面板"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                    </>
                ) : (
                    <button
                        onClick={() => setIsPanelExpanded(true)}
                        className="w-full flex justify-center text-slate-400 hover:text-white transition-colors"
                        title="展开面板"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                )}
            </div>
            {isPanelExpanded ? (<>
                <div className="p-2 space-y-1 flex-1 overflow-y-auto custom-scrollbar">
                    {/* Infrastructure */}
                    <SectionHeader icon={Ruler} title="基础建设" />
                    <div className="grid grid-cols-2 gap-1.5">
                        <ActionButton onClick={handleAddWall} icon={Square} label="墙体" />
                        <ActionButton onClick={handleAddRoom} icon={Box} label="房间" />
                        <ActionButton onClick={handleAddCrane} icon={Hammer} label="行车" />
                        <ActionButton onClick={handleAddDoor} icon={DoorOpen} label="门" />
                        <ActionButton onClick={handleAddWindow} icon={AppWindow} label="窗户" />
                    </div>
                    <div className="mt-1.5">
                        <ActionButton
                            onClick={() => setDrawingMode(!drawingMode)}
                            icon={PenTool}
                            label={drawingMode ? "完成绘制" : "地面标记"}
                            active={drawingMode}
                            color="yellow"
                        />
                    </div>

                    {/* Drawing Settings (Compact) */}
                    {drawingMode && (
                        <div className="mt-1.5 p-2 bg-slate-950/40 rounded border border-yellow-900/30 space-y-2 animate-in fade-in zoom-in-95">
                            {/* Shape Select */}
                            <div className="flex gap-1 bg-slate-900 p-0.5 rounded border border-slate-800">
                                {[{ type: 'line', icon: '─' }, { type: 'rectangle', icon: '▭' }, { type: 'circle', icon: '○' }].map((s: any) => (
                                    <button
                                        key={s.type}
                                        onClick={() => setMarkerSettings({ ...markerSettings, shapeType: s.type })}
                                        className={`flex-1 py-0.5 rounded text-[10px] font-bold ${markerSettings.shapeType === s.type ? 'bg-yellow-700 text-white' : 'text-slate-500 hover:bg-slate-800'}`}
                                    >
                                        {s.icon}
                                    </button>
                                ))}
                            </div>

                            {/* Presets (Grid) */}
                            <div className="grid grid-cols-3 gap-1">
                                {['焊接', '装配', '加工', '机床', '检验', '仓储', '通道', '警示'].map(zone => (
                                    <button
                                        key={zone}
                                        onClick={() => setMarkerSettings({
                                            ...markerSettings,
                                            shapeType: 'rectangle', // Zones are usually rectangles
                                            isZoneMode: true,
                                            zoneLabel: zone + '区'
                                        })}
                                        className={`px-1 py-0.5 text-[9px] rounded border ${markerSettings.zoneLabel === zone + '区' ? 'bg-yellow-900/40 border-yellow-600 text-yellow-400' : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-600'}`}
                                    >
                                        {zone}
                                    </button>
                                ))}
                            </div>

                            {/* Color Picker (Small dots) */}
                            <div className="flex justify-between items-center px-1">
                                <div className="flex gap-1">
                                    {['#F59E0B', '#EF4444', '#10B981', '#3B82F6', '#FFFFFF'].map(color => (
                                        <button
                                            key={color}
                                            onClick={() => setMarkerSettings({ ...markerSettings, color })}
                                            className={`w-3.5 h-3.5 rounded-full ring-1 ring-offset-1 ring-offset-slate-900 transition-all ${markerSettings.color === color ? 'ring-slate-400 scale-110' : 'ring-transparent opacity-60 hover:opacity-100'}`}
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                                <input
                                    type="range" min="1" max="20"
                                    value={markerSettings.width}
                                    onChange={(e) => setMarkerSettings({ ...markerSettings, width: parseInt(e.target.value) })}
                                    className="w-16 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                                />
                            </div>
                        </div>
                    )}

                    {/* Selection Actions */}
                    {(selectedObject || selectedMarker) && (
                        <div className="mt-2 pt-2 border-t border-slate-800 animate-in fade-in">
                            <div className="flex items-center gap-1.5 text-blue-400 mb-1.5 px-1">
                                <MousePointer2 className="w-3 h-3" />
                                <span className="text-[10px] font-bold truncate max-w-[180px]">
                                    {selectedObject ? selectedObject.name : (selectedMarker?.label || '未命名标记')}
                                </span>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                                <ActionButton onClick={() => selectedObject ? duplicateObject(selectedId!) : duplicateFloorMarker(selectedMarkerId!)} icon={Copy} label="复制" color="purple" />
                                <ActionButton onClick={() => selectedObject ? removeObject(selectedId!) : removeFloorMarker(selectedMarkerId!)} icon={Trash2} label="删除" color="red" />
                            </div>
                        </div>
                    )}
                    {/* Equipment Categories Loop */}
                    {/* 循环渲染所有设备分类 */}
                    {(Object.keys(CATEGORY_META) as EquipmentCategory[]).map((categoryKey) => {
                        const items = getEquipmentByCategory(categoryKey);
                        if (items.length === 0) return null;
                        const meta = CATEGORY_META[categoryKey];

                        return (
                            <div key={categoryKey}>
                                <SectionHeader icon={meta.icon} title={meta.label} />
                                {/* 使用 Grid 布局，每行两个，极大地节省空间 */}
                                <div className="grid grid-cols-2 gap-1.5">
                                    {items.map(renderEquipmentButton)}
                                </div>
                            </div>
                        );
                    })}

                </div>

                {/* Footer / Hints (Minimalist) */}
                <div className="px-3 py-2 bg-slate-950 border-t border-slate-800 text-[9px] text-slate-600 flex justify-between shrink-0">
                    <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-md border border-slate-700">
                        <button
                            onClick={() => setIs2DMode(!is2DMode)}
                            className={`p-2 rounded-sm transition-colors ${is2DMode ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
                            title={is2DMode ? "切换到 3D 视图" : "切换到 2D 俯视图"}
                        >
                            {is2DMode ? <Box className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
                        </button>
                        <div className="w-px h-6 bg-slate-700 mx-1" />
                        <button
                            onClick={() => setShowGrid(!showGrid)}
                            className={`p-2 rounded-sm transition-colors ${showGrid ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
                            title="显示/隐藏网格"
                        >
                            <Grid3X3 className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="px-3 py-2 bg-slate-950 border-t border-slate-800 shrink-0">
                        <div className="grid grid-cols-2 gap-1 text-[9px]">
                            <div className="flex items-center gap-1">
                                <kbd className={`px-1.5 py-0.5 rounded text-[8px] font-mono ${transformMode === 'translate' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500'}`}>T</kbd>
                                <span className="text-slate-600">平移</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <kbd className={`px-1.5 py-0.5 rounded text-[8px] font-mono ${transformMode === 'rotate' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500'}`}>R</kbd>
                                <span className="text-slate-600">旋转</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <kbd className={`px-1.5 py-0.5 rounded text-[8px] font-mono ${transformMode === 'scale' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500'}`}>S</kbd>
                                <span className="text-slate-600">缩放</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <kbd className="px-1.5 py-0.5 rounded text-[8px] font-mono bg-slate-800 text-slate-500">Del</kbd>
                                <span className="text-slate-600">删除</span>
                            </div>
                        </div>
                    </div>

                </div>
            </>
            ) : (
                // 收起状态显示的快捷图标
                <div className="flex-1 flex flex-col items-center gap-3 py-4 overflow-y-auto">
                    <button onClick={() => setIs2DMode(!is2DMode)} className={`p-2 rounded-md transition-colors ${is2DMode ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`} title={is2DMode ? "3D视图" : "2D视图"}>
                        {is2DMode ? <Box className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
                    </button>
                    <button onClick={() => setShowGrid(!showGrid)} className={`p-2 rounded-md transition-colors ${showGrid ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`} title="网格">
                        <Grid3X3 className="w-5 h-5" />
                    </button>
                    <div className="w-8 h-px bg-slate-700 my-1" />
                    <button onClick={handleAddRoom} className="p-2 rounded-md text-slate-400 hover:bg-slate-800 hover:text-white transition-colors" title="添加房间">
                        <Box className="w-5 h-5" />
                    </button>
                    <button onClick={handleAddWall} className="p-2 rounded-md text-slate-400 hover:bg-slate-800 hover:text-white transition-colors" title="添加墙体">
                        <Square className="w-5 h-5" />
                    </button>
                    <button onClick={() => setDrawingMode(!drawingMode)} className={`p-2 rounded-md transition-colors ${drawingMode ? 'bg-yellow-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`} title="地面标记">
                        <PenTool className="w-5 h-5" />
                    </button>
                </div>
            )}
        </div>
    );  
}