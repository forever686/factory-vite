import { useStore } from '@/store/useStore';
import { Settings, Grid3x3, Magnet, Ruler, Save, ChevronDown, ChevronRight, Maximize2 } from 'lucide-react';
import { useState } from 'react';
import PersistenceControls from './PersistenceControls';

export default function FactorySettings() {
    const {
        factoryDimensions,
        setFactoryDimensions,
        showGrid,
        setShowGrid,
        snapToGrid,
        setSnapToGrid,
        snapInterval,
        setSnapInterval
    } = useStore();

    const [isExpanded, setIsExpanded] = useState(false);

    const handleDimensionChange = (dimension: 'width' | 'depth' | 'height', value: string) => {
        const numValue = parseFloat(value);
        if (isNaN(numValue) || numValue < 10) return;

        setFactoryDimensions({
            ...factoryDimensions,
            [dimension]: numValue
        });
    };

    const area = factoryDimensions.width * factoryDimensions.depth;

    const NumberInput = ({ label, value, onChange }: { label: string, value: number, onChange: (val: string) => void }) => (
        <div className="relative group">
            <div className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-500 group-focus-within:text-blue-400">
                {label}
            </div>
            <input
                type="number"
                step="1"
                min="10"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 pl-8 pr-2 py-1.5 rounded-sm border border-slate-700 focus:border-blue-500 focus:outline-none text-xs font-mono transition-colors"
            />
        </div>
    );

    return (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-600 shadow-2xl text-slate-300 font-sans text-sm rounded-sm min-w-[320px] z-50 transition-all duration-300">
            {/* Header / Summary Bar */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center justify-between w-full px-4 py-2 hover:bg-slate-800 transition-colors rounded-sm group"
            >
                <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded bg-slate-800 group-hover:bg-blue-900/30 group-hover:text-blue-400 transition-colors ${isExpanded ? 'text-blue-400' : 'text-slate-400'}`}>
                        <Settings className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col items-start">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-200">工厂参数设置</span>
                        <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                            <span>{factoryDimensions.width}m x {factoryDimensions.depth}m</span>
                            <span className="w-1 h-1 rounded-full bg-slate-600" />
                            <span className="text-blue-400">{area}m²</span>
                        </div>
                    </div>
                </div>
                {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
            </button>

            {/* Expanded Content */}
            {isExpanded && (
                <div className="px-4 pb-4 space-y-4 border-t border-slate-800 pt-4 animate-in fade-in slide-in-from-top-2">

                    {/* Dimensions & Area */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-slate-400 mb-1">
                            <Maximize2 className="w-3 h-3" />
                            <span className="text-[10px] uppercase tracking-wider font-bold">厂房尺寸</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <NumberInput label="宽(W)" value={factoryDimensions.width} onChange={(v) => handleDimensionChange('width', v)} />
                            <NumberInput label="深(D)" value={factoryDimensions.depth} onChange={(v) => handleDimensionChange('depth', v)} />
                            <NumberInput label="高(H)" value={factoryDimensions.height} onChange={(v) => handleDimensionChange('height', v)} />
                        </div>
                        {/* Visual Area Indicator */}
                        <div className="flex items-center justify-between bg-slate-950 p-2 rounded-sm border border-slate-800">
                            <span className="text-[10px] text-slate-500 font-bold uppercase">总面积</span>
                            <span className="text-sm font-mono text-blue-400 font-bold">{area} <span className="text-[10px] text-slate-600">m²</span></span>
                        </div>
                    </div>

                    {/* Grid Controls */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-slate-400 mb-1">
                            <Grid3x3 className="w-3 h-3" />
                            <span className="text-[10px] uppercase tracking-wider font-bold">网格辅助</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={() => setShowGrid(!showGrid)}
                                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-sm border text-xs font-medium transition-all ${showGrid
                                        ? 'bg-blue-900/20 border-blue-500 text-blue-400'
                                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                                    }`}
                            >
                                <Grid3x3 className="w-3.5 h-3.5" />
                                显示网格
                            </button>
                            <button
                                onClick={() => setSnapToGrid(!snapToGrid)}
                                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-sm border text-xs font-medium transition-all ${snapToGrid
                                        ? 'bg-yellow-900/20 border-yellow-500 text-yellow-400'
                                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                                    }`}
                            >
                                <Magnet className="w-3.5 h-3.5" />
                                网格吸附
                            </button>
                        </div>

                        {snapToGrid && (
                            <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-sm border border-slate-800">
                                <span className="text-[10px] text-slate-500 px-2">吸附间距</span>
                                <div className="flex flex-1 gap-1">
                                    {[0.5, 1, 2].map((interval) => (
                                        <button
                                            key={interval}
                                            onClick={() => setSnapInterval(interval)}
                                            className={`flex-1 py-1 rounded-sm text-[10px] font-mono transition-colors ${snapInterval === interval
                                                    ? 'bg-yellow-600 text-white font-bold'
                                                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                                }`}
                                        >
                                            {interval}m
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Persistence Controls */}
                    <div className="pt-2 border-t border-slate-800">
                        <PersistenceControls />
                    </div>
                </div>
            )}
        </div>
    );
}
