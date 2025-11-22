import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import {
    Plus, Box, Square, Trash2, Copy, PenTool, LayoutGrid,
    Hammer, Factory, MousePointer2, Settings, ScanLine,
    Package, Zap, Ruler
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
        addObject, removeObject, duplicateObject, selectedId, objects,
        drawingMode, setDrawingMode, markerSettings, setMarkerSettings,
        selectedMarkerId, setSelectedMarkerId, floorMarkers, removeFloorMarker, updateFloorMarker, duplicateFloorMarker
    } = useStore();

    const selectedObject = objects.find(obj => obj.id === selectedId);
    const selectedMarker = floorMarkers.find(m => m.id === selectedMarkerId);
    const [selectedZoneName, setSelectedZoneName] = useState<string>('');

    // Handle keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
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
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedId, removeObject, duplicateObject, drawingMode, setDrawingMode, selectedMarkerId, removeFloorMarker, setSelectedMarkerId]);

    useEffect(() => {
        (window as any).selectedZoneName = selectedZoneName;
    }, [selectedZoneName]);

    const handleAddWall = () => {
        addObject({
            id: crypto.randomUUID(),
            type: 'WALL',
            name: '新墙体',
            position: [15, 2.5, 15],
            rotation: [0, 0, 0],
            dimensions: [0.5, 5, 10],
        });
    };

    const handleAddRoom = () => {
        addObject({
            id: crypto.randomUUID(),
            type: 'ROOM',
            name: '新房间',
            position: [30, 0, 30],
            rotation: [0, 0, 0],
            dimensions: [10, 0.1, 10],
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
        <div className="absolute top-3 left-3 w-60 bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 shadow-2xl text-slate-300 font-sans text-xs rounded-md max-h-[calc(100vh-24px)] overflow-hidden flex flex-col">

            {/* Header - 更紧凑 */}
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-800/80 border-b border-slate-700 shrink-0">
                <LayoutGrid className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-bold tracking-wider text-[11px] uppercase text-slate-100">工厂组件库</span>
            </div>

            <div className="p-2 space-y-1 flex-1 overflow-y-auto custom-scrollbar">

                {/* Infrastructure */}
                <SectionHeader icon={Ruler} title="基础建设" />
                <div className="grid grid-cols-2 gap-1.5">
                    <ActionButton onClick={handleAddWall} icon={Square} label="墙体" />
                    <ActionButton onClick={handleAddRoom} icon={Box} label="房间" />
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
                                    onClick={() => setSelectedZoneName(zone + '区')}
                                    className={`px-1 py-0.5 text-[9px] rounded border ${selectedZoneName === zone + '区' ? 'bg-yellow-900/40 border-yellow-600 text-yellow-400' : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-600'}`}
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

                        {/* Marker specific edits */}
                        {selectedMarker && (
                            <div className="mt-1.5 flex items-center gap-1.5">
                                <input
                                    type="text"
                                    value={selectedMarker.label || ''}
                                    placeholder="标记名称..."
                                    onChange={(e) => updateFloorMarker(selectedMarker.id, { label: e.target.value })}
                                    className="flex-1 bg-slate-950 text-slate-200 text-[10px] rounded px-2 py-1 border border-slate-800 focus:border-blue-500 outline-none"
                                />
                                <div className="flex gap-1">
                                    {['#F59E0B', '#EF4444', '#10B981', '#3B82F6'].map(color => (
                                        <button key={color} onClick={() => updateFloorMarker(selectedMarker.id, { color })} className="w-4 h-4 rounded-sm" style={{ backgroundColor: color }} />
                                    ))}
                                </div>
                            </div>
                        )}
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
                <span>T: 平移</span>
                <span>R: 旋转</span>
                <span>S: 缩放</span>
                <span>Del: 删除</span>
            </div>
        </div>
    );
}