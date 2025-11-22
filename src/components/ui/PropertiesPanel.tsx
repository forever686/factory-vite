import { useStore } from '@/store/useStore';
import { radiansToDegrees, degreesToRadians, formatNumber, normalizeAngle } from '@/utils/formatters';
import { X, Settings2, Move, RotateCw, Scaling, Palette, Type, Box as BoxIcon } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function PropertiesPanel() {
    const { selectedId, objects, updateObject } = useStore();
    const selectedObject = objects.find(obj => obj.id === selectedId);

    const [localName, setLocalName] = useState('');

    // Update local name when selection changes
    useEffect(() => {
        if (selectedObject) {
            setLocalName(selectedObject.name);
        }
    }, [selectedObject?.id, selectedObject?.name]);

    if (!selectedObject) return null;

    const handlePositionChange = (axis: 'x' | 'y' | 'z', value: string) => {
        const numValue = parseFloat(value);
        if (isNaN(numValue)) return;

        const newPosition: [number, number, number] = [...selectedObject.position];
        const axisIndex = { x: 0, y: 1, z: 2 }[axis];
        newPosition[axisIndex] = numValue;

        updateObject(selectedId!, { position: newPosition });
    };

    const handleRotationChange = (axis: 'x' | 'y' | 'z', value: string) => {
        const degrees = parseFloat(value);
        if (isNaN(degrees)) return;

        const radians = degreesToRadians(normalizeAngle(degrees));
        const newRotation: [number, number, number] = [...selectedObject.rotation];
        const axisIndex = { x: 0, y: 1, z: 2 }[axis];
        newRotation[axisIndex] = radians;

        updateObject(selectedId!, { rotation: newRotation });
    };

    const handleDimensionChange = (dimension: 'width' | 'height' | 'depth', value: string) => {
        const numValue = parseFloat(value);
        if (isNaN(numValue) || numValue < 0.1) return;

        const newDimensions: [number, number, number] = [...selectedObject.dimensions];
        const dimensionIndex = { width: 0, height: 1, depth: 2 }[dimension];
        newDimensions[dimensionIndex] = numValue;

        updateObject(selectedId!, { dimensions: newDimensions });
    };

    const handleNameChange = () => {
        if (localName.trim() && localName !== selectedObject.name) {
            updateObject(selectedId!, { name: localName.trim() });
        }
    };

    const handleColorChange = (color: string) => {
        updateObject(selectedId!, { color });
    };

    const presetColors = [
        { name: '工业灰', value: '#e0e0e0' },
        { name: '机械黑', value: '#4B5563' },
        { name: '安全蓝', value: '#3B82F6' },
        { name: '通行绿', value: '#10B981' },
        { name: '警示红', value: '#EF4444' },
        { name: '注意黄', value: '#F59E0B' },
    ];

    const InputGroup = ({ label, icon: Icon, children }: { label: string, icon: any, children: React.ReactNode }) => (
        <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-400 border-b border-slate-700 pb-1 mb-2">
                <Icon className="w-3 h-3" />
                <span className="text-[10px] uppercase tracking-wider font-semibold">{label}</span>
            </div>
            {children}
        </div>
    );

    const NumberInput = ({ label, value, onChange, step = "0.1", min }: { label: string, value: number | string, onChange: (val: string) => void, step?: string, min?: string }) => (
        <div className="relative group">
            <div className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-500 group-focus-within:text-blue-400">
                {label}
            </div>
            <input
                type="number"
                step={step}
                min={min}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 pl-6 pr-2 py-1.5 rounded-sm border border-slate-700 focus:border-blue-500 focus:outline-none text-xs font-mono transition-colors"
            />
        </div>
    );

    return (
        <div className="absolute top-4 right-4 w-72 bg-slate-900 border border-slate-600 shadow-2xl text-slate-300 font-sans text-sm rounded-sm overflow-hidden z-50">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 bg-slate-800 border-b border-slate-700">
                <div className="flex items-center gap-2">
                    <Settings2 className="w-4 h-4 text-blue-400" />
                    <span className="font-bold tracking-wider text-xs uppercase text-slate-100">对象属性</span>
                </div>
                <button
                    onClick={() => updateObject(selectedId!, {})}
                    className="text-slate-500 hover:text-white transition-colors"
                    title="取消选择"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            <div className="p-4 space-y-5 max-h-[calc(100vh-100px)] overflow-y-auto custom-scrollbar">
                {/* Info Section */}
                <div className="bg-slate-950/50 p-3 rounded-sm border border-slate-800">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase text-slate-500 font-bold">类型</span>
                        <span className="text-xs font-mono text-blue-400 bg-blue-400/10 px-1.5 py-0.5 rounded">{selectedObject.type}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase text-slate-500 font-bold">ID</span>
                        <span className="text-[10px] font-mono text-slate-400 truncate max-w-[120px]">{selectedObject.id}</span>
                    </div>
                </div>

                {/* Name Input */}
                <InputGroup label="基础信息" icon={Type}>
                    <input
                        type="text"
                        value={localName}
                        onChange={(e) => setLocalName(e.target.value)}
                        onBlur={handleNameChange}
                        onKeyDown={(e) => e.key === 'Enter' && handleNameChange()}
                        className="w-full bg-slate-950 text-slate-200 px-3 py-1.5 rounded-sm border border-slate-700 focus:border-blue-500 focus:outline-none text-xs"
                        placeholder="对象名称"
                    />
                    <div className="flex items-center gap-2 mt-2">
                        <input
                            type="checkbox"
                            id="canFloat"
                            checked={selectedObject.canFloat || false}
                            onChange={(e) => updateObject(selectedId!, { canFloat: e.target.checked })}
                            className="w-3 h-3 bg-slate-950 border-slate-600 rounded-sm focus:ring-0 checked:bg-blue-500"
                        />
                        <label htmlFor="canFloat" className="text-xs text-slate-400 cursor-pointer select-none">允许悬空</label>
                    </div>
                </InputGroup>

                {/* Transform Controls */}
                <InputGroup label="位置 (米)" icon={Move}>
                    <div className="grid grid-cols-3 gap-2">
                        <NumberInput label="X" value={formatNumber(selectedObject.position[0], 2)} onChange={(v) => handlePositionChange('x', v)} />
                        <NumberInput label="Y" value={formatNumber(selectedObject.position[1], 2)} onChange={(v) => handlePositionChange('y', v)} />
                        <NumberInput label="Z" value={formatNumber(selectedObject.position[2], 2)} onChange={(v) => handlePositionChange('z', v)} />
                    </div>
                </InputGroup>

                <InputGroup label="旋转 (度)" icon={RotateCw}>
                    <div className="grid grid-cols-3 gap-2">
                        <NumberInput label="X" step="1" value={Math.round(normalizeAngle(radiansToDegrees(selectedObject.rotation[0])))} onChange={(v) => handleRotationChange('x', v)} />
                        <NumberInput label="Y" step="1" value={Math.round(normalizeAngle(radiansToDegrees(selectedObject.rotation[1])))} onChange={(v) => handleRotationChange('y', v)} />
                        <NumberInput label="Z" step="1" value={Math.round(normalizeAngle(radiansToDegrees(selectedObject.rotation[2])))} onChange={(v) => handleRotationChange('z', v)} />
                    </div>
                </InputGroup>

                <InputGroup label="尺寸 (米)" icon={Scaling}>
                    <div className="grid grid-cols-3 gap-2">
                        <NumberInput label="宽" min="0.1" value={formatNumber(selectedObject.dimensions[0], 2)} onChange={(v) => handleDimensionChange('width', v)} />
                        <NumberInput label="高" min="0.1" value={formatNumber(selectedObject.dimensions[1], 2)} onChange={(v) => handleDimensionChange('height', v)} />
                        <NumberInput label="深" min="0.1" value={formatNumber(selectedObject.dimensions[2], 2)} onChange={(v) => handleDimensionChange('depth', v)} />
                    </div>
                </InputGroup>

                {/* Color Picker */}
                <InputGroup label="外观材质" icon={Palette}>
                    <div className="grid grid-cols-6 gap-1 mb-2">
                        {presetColors.map((preset) => (
                            <button
                                key={preset.value}
                                onClick={() => handleColorChange(preset.value)}
                                className={`w-full aspect-square rounded-sm border ${selectedObject.color === preset.value
                                    ? 'border-white ring-1 ring-white'
                                    : 'border-slate-600 hover:border-slate-400'
                                    }`}
                                style={{ backgroundColor: preset.value }}
                                title={preset.name}
                            />
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <div className="relative w-8 h-8 shrink-0 overflow-hidden rounded-sm border border-slate-600">
                            <input
                                type="color"
                                value={selectedObject.color || '#e0e0e0'}
                                onChange={(e) => handleColorChange(e.target.value)}
                                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] p-0 border-0 cursor-pointer"
                            />
                        </div>
                        <input
                            type="text"
                            value={selectedObject.color || '#e0e0e0'}
                            onChange={(e) => handleColorChange(e.target.value)}
                            className="flex-1 bg-slate-950 text-slate-200 px-2 py-1 rounded-sm border border-slate-700 focus:border-blue-500 focus:outline-none text-xs font-mono uppercase"
                            placeholder="#HEX"
                        />
                    </div>
                </InputGroup>
            </div>
        </div>
    );
}
