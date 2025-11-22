import { useRef, useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { Save, Upload, RotateCcw, FileSpreadsheet, Trash2, Clock, User, FileText, FolderOpen } from 'lucide-react';

interface SavedVersion {
    id: string;
    name: string;
    creator: string;
    timestamp: string;
    data: any;
}

export default function PersistenceControls() {
    const store = useStore();
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Version Control State
    const [savedVersions, setSavedVersions] = useState<SavedVersion[]>([]);
    const [versionName, setVersionName] = useState('');
    const [creatorName, setCreatorName] = useState('');
    const [showVersionList, setShowVersionList] = useState(false);

    // Load versions from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('factory_saved_versions');
        if (saved) {
            try {
                setSavedVersions(JSON.parse(saved));
            } catch (e) {
                console.error('Failed to parse saved versions', e);
            }
        }
    }, []);

    // Save version to localStorage
    const handleSaveVersion = () => {
        if (!versionName.trim() || !creatorName.trim()) {
            alert('请输入版本名称和创建者');
            return;
        }

        const newVersion: SavedVersion = {
            id: crypto.randomUUID(),
            name: versionName,
            creator: creatorName,
            timestamp: new Date().toISOString(),
            data: {
                factoryDimensions: store.factoryDimensions,
                objects: store.objects,
                floorMarkers: store.floorMarkers,
            }
        };

        const updatedVersions = [newVersion, ...savedVersions];
        setSavedVersions(updatedVersions);
        localStorage.setItem('factory_saved_versions', JSON.stringify(updatedVersions));

        setVersionName('');
        alert('版本保存成功！');
    };

    // Load version
    const handleLoadVersion = (version: SavedVersion) => {
        if (confirm(`确定要加载版本 "${version.name}" 吗？当前未保存的更改将丢失。`)) {
            store.loadState(version.data);
        }
    };

    // Delete version
    const handleDeleteVersion = (id: string) => {
        if (confirm('确定要删除此版本吗？')) {
            const updatedVersions = savedVersions.filter(v => v.id !== id);
            setSavedVersions(updatedVersions);
            localStorage.setItem('factory_saved_versions', JSON.stringify(updatedVersions));
        }
    };

    // Export CSV
    const handleExportCSV = () => {
        const headers = ['ID', '名称', '类型', '位置X', '位置Y', '位置Z', '宽', '高', '深', '颜色'];
        const rows = store.objects.map(obj => [
            obj.id,
            obj.name,
            obj.type,
            obj.position[0],
            obj.position[1],
            obj.position[2],
            obj.dimensions[0],
            obj.dimensions[1],
            obj.dimensions[2],
            obj.color || 'N/A'
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        // Add BOM for Excel compatibility
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `factory_bom_${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
    };

    // Save/Load File
    const handleSaveFile = () => {
        const data = {
            factoryDimensions: store.factoryDimensions,
            objects: store.objects,
            floorMarkers: store.floorMarkers,
            version: '1.0'
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `factory_layout_${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
    };

    const handleLoadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target?.result as string);
                store.loadState(data);
            } catch (err) {
                console.error(err);
                alert('文件格式错误');
            } finally {
                // Reset input so same file can be selected again
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        };
        reader.onerror = () => {
            alert('读取文件失败');
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        };
        reader.readAsText(file);
    };

    const handleReset = () => {
        if (confirm('确定要重置所有设置吗？这将清空所有对象和标记。')) {
            store.resetState();
        }
    };

    return (
        <div className="space-y-4">
            {/* Version Control Section */}
            <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Clock className="w-3 h-3" />
                    <span className="text-[10px] uppercase tracking-wider font-bold">版本控制</span>
                </div>

                <div className="space-y-2 bg-slate-950/50 p-2 rounded-sm border border-slate-800">
                    <input
                        type="text"
                        placeholder="版本名称 (如: 初始布局)"
                        value={versionName}
                        onChange={(e) => setVersionName(e.target.value)}
                        className="w-full px-2 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-sm focus:outline-none focus:border-blue-500 text-slate-200 placeholder-slate-600"
                    />
                    <input
                        type="text"
                        placeholder="创建者 (如: 王经理)"
                        value={creatorName}
                        onChange={(e) => setCreatorName(e.target.value)}
                        className="w-full px-2 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-sm focus:outline-none focus:border-blue-500 text-slate-200 placeholder-slate-600"
                    />
                    <button
                        onClick={handleSaveVersion}
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-sm transition-colors text-xs font-medium text-white shadow-lg shadow-blue-900/20"
                    >
                        <Save className="w-3.5 h-3.5" />
                        <span>保存新版本</span>
                    </button>
                </div>

                <button
                    onClick={() => setShowVersionList(!showVersionList)}
                    className="w-full flex items-center justify-between px-2 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-sm transition-colors text-xs text-slate-300 border border-slate-700 hover:border-slate-600"
                >
                    <span className="flex items-center gap-2">
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>历史版本 ({savedVersions.length})</span>
                    </span>
                    <span className="text-[10px]">{showVersionList ? '▼' : '▶'}</span>
                </button>

                {showVersionList && (
                    <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                        {savedVersions.length === 0 ? (
                            <div className="text-[10px] text-slate-600 text-center py-2">暂无保存的版本</div>
                        ) : (
                            savedVersions.map(version => (
                                <div key={version.id} className="bg-slate-900/80 p-2 rounded-sm border border-slate-800 text-xs group hover:border-slate-600 transition-colors">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="font-bold text-blue-400">{version.name}</span>
                                        <button
                                            onClick={() => handleDeleteVersion(version.id)}
                                            className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                            title="删除"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-1 text-slate-500 mb-1">
                                        <User className="w-3 h-3" />
                                        <span>{version.creator}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-slate-600 mb-2 text-[10px]">
                                        <Clock className="w-3 h-3" />
                                        <span>{new Date(version.timestamp).toLocaleString()}</span>
                                    </div>
                                    <button
                                        onClick={() => handleLoadVersion(version)}
                                        className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 py-1 rounded-sm transition-colors border border-slate-700"
                                    >
                                        加载此版本
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* File Operations Section */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <FileText className="w-3 h-3" />
                    <span className="text-[10px] uppercase tracking-wider font-bold">文件操作</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <button
                        onClick={handleSaveFile}
                        className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-sm transition-colors text-xs border border-slate-700 hover:border-slate-600"
                        title="保存为JSON文件"
                    >
                        <Save className="w-3.5 h-3.5" />
                        <span>导出JSON</span>
                    </button>

                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-sm transition-colors text-xs border border-slate-700 hover:border-slate-600"
                        title="从JSON文件加载"
                    >
                        <Upload className="w-3.5 h-3.5" />
                        <span>导入JSON</span>
                    </button>
                </div>

                <button
                    onClick={handleExportCSV}
                    className="w-full flex items-center justify-center gap-2 bg-green-900/20 hover:bg-green-900/30 text-green-400 border border-green-900/50 hover:border-green-500 px-3 py-2 rounded-sm transition-colors text-xs"
                    title="导出设备清单为Excel/CSV"
                >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>导出设备清单 (Excel)</span>
                </button>

                <button
                    onClick={handleReset}
                    className="w-full flex items-center justify-center gap-2 bg-red-900/10 hover:bg-red-900/20 text-red-500 border border-red-900/30 hover:border-red-500 px-3 py-2 rounded-sm transition-colors text-xs mt-4"
                >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>重置工厂</span>
                </button>

                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleLoadFile}
                    accept=".json"
                    className="hidden"
                />
            </div>
        </div>
    );
}
