import { useRef, useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { Save, RotateCcw, FileSpreadsheet, Trash2, Clock, User, FolderOpen, AlertCircle, CheckCircle } from 'lucide-react';
import { apiClient, SavedVersion } from '@/utils/api';
import ConfirmDialog from '@/utils/ConfirmDialog';
// 加在这个文件最上面 useState 旁边

export default function PersistenceControls() {
    const store = useStore();
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Version Control State
    const [savedVersions, setSavedVersions] = useState<SavedVersion[]>([]);
    const [versionName, setVersionName] = useState('');
    const [creatorName, setCreatorName] = useState('');
    const [showVersionList, setShowVersionList] = useState(false);
    const [loading, setLoading] = useState(false);
    const [serverOnline, setServerOnline] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');


    // Check server status and load versions
    useEffect(() => {
        checkServerStatus();
        const interval = setInterval(checkServerStatus, 10000);
        return () => clearInterval(interval);
    }, []);

    async function checkServerStatus() {
        const isOnline = await apiClient.checkHealth();
        setServerOnline(isOnline);
        if (isOnline) {
            loadVersions();
        }
    }

    async function loadVersions() {
        try {
            const versions = await apiClient.getVersions();
            setSavedVersions(versions);
        } catch (error) {
            console.error('[Load Versions] Failed:', error);
        }
    }

    // Save version to backend
    const handleSaveVersion = async () => {
        if (!versionName.trim() || !creatorName.trim()) {
            setErrorMessage('请输入版本名称和创建者');
            setTimeout(() => setErrorMessage(''), 3000);
            return;
        }

        if (!serverOnline) {
            setErrorMessage('后端服务未连接，请先启动服务器');
            setTimeout(() => setErrorMessage(''), 3000);
            return;
        }

        setLoading(true);
        try {
            await apiClient.saveVersion(versionName, creatorName, {
                factoryDimensions: store.factoryDimensions,
                objects: store.objects,
                floorMarkers: store.floorMarkers,
            });
            setVersionName('');
            await loadVersions();
            setErrorMessage('');
            alert('版本保存成功！');
        } catch (error) {
            console.error('[Save Version] Failed:', error);
            setErrorMessage('保存失败: ' + (error as Error).message);
            setTimeout(() => setErrorMessage(''), 3000);
        } finally {
            setLoading(false);
        }
    };

    // Load version from backend
    const handleLoadVersion = async (version: SavedVersion) => {
        console.log('[Load Version] Starting:', version.id);
        setLoading(true);
        try {
            console.log('[Load Version] Fetching from API...');
            const result = await apiClient.loadVersion(version.id);
            console.log('[Load Version] Data received:', result);
            store.loadState(result.version.data);
            console.log('[Load Version] State loaded successfully');
            alert('版本加载成功！');
        } catch (error) {
            console.error('[Load Version] Failed:', error);
            alert('加载失败: ' + (error as Error).message);
        } finally {
            setLoading(false);
        }
    };

    // Delete version from backend
    const handleDeleteVersion = async (id: string) => {
        console.log('[Delete Version] Starting:', id);
        setLoading(true);
        try {
            await apiClient.deleteVersion(id);
            await loadVersions();
            alert('版本删除成功！');
        } catch (error) {
            console.error('[Delete Version] Failed:', error);
            alert('删除失败: ' + (error as Error).message);
        } finally {
            setLoading(false);
        }
    };

    // 1. 把这个函数改成接收 id 参数（你已经写了，但没 async 也没处理响应）
    const handleExportCSV = async (id: string) => {
        if (!id) {
            alert('请先选择一个版本');
            return;
        }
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

    // 把原来的 handleReset 改成这样
    // 1. 控制确认弹窗显示与隐藏
    const [showConfirmReset, setShowConfirmReset] = useState(false);
    const handleReset = () => {
        setShowConfirmReset(true); // 显示确认弹窗
    };
    const confirmReset = () => {
        store.resetState(); // 重置工厂状态
        setShowConfirmReset(false); // 关闭弹窗
    };
    const cancelReset = () => {
        setShowConfirmReset(false); // 关闭弹窗
    };

    return (
        <div className="space-y-4">
            {/* Server Status Indicator */}
            {!serverOnline && (
                <div className="bg-red-900/20 border border-red-500/50 rounded-sm p-2 text-xs text-red-400 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>后端服务未连接</span>
                </div>
            )}

            {errorMessage && (
                <div className="bg-yellow-900/20 border border-yellow-500/50 rounded-sm p-2 text-xs text-yellow-400">
                    {errorMessage}
                </div>
            )}

            {/* Version Control Section */}
            <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Clock className="w-3 h-3" />
                    <span className="text-[10px] uppercase tracking-wider font-bold">版本控制</span>
                    {serverOnline && <CheckCircle className="w-3 h-3 text-green-500" />}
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
                        disabled={loading || !serverOnline}
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-3 py-1.5 rounded-sm transition-colors text-xs font-medium text-white shadow-lg shadow-blue-900/20"
                    >
                        <Save className="w-3.5 h-3.5" />
                        <span>{loading ? '保存中...' : '保存新版本'}</span>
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

                {showVersionList && savedVersions.length > 0 && (
                    <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                        {savedVersions.map(version => (
                            <div key={version.id} className="bg-slate-900/80 p-3 rounded-sm border border-slate-800 text-xs group hover:border-slate-600 transition-colors">

                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <div className="font-bold text-blue-400">{version.name}</div>
                                        <div className="text-slate-500 flex items-center gap-1 mt-1">
                                            <User className="w-3 h-3" />
                                            <span>{version.creator}</span>
                                            <Clock className="w-3 h-3 ml-2" />
                                            <span>{new Date(version.timestamp).toLocaleDateString()}</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteVersion(version.id);
                                        }}
                                        className="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="flex gap-2 mt-3">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleLoadVersion(version);
                                        }}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-1.5 rounded text-xs"
                                    >
                                        加载
                                    </button>

                                    {/* 新增：导出这个版本的 CSV */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleExportCSV(version.id);
                                        }}
                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-1.5 rounded text-xs flex items-center justify-center gap-1"
                                        title="下载这个版本的设备清单"
                                    >
                                        <FileSpreadsheet className="w-3.5 h-3.5" />
                                        CSV
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* File Operations Section */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
                <button
                    onClick={handleReset}
                    className="w-full flex items-center justify-center gap-2 bg-red-900/10 hover:bg-red-900/20 text-red-500 border border-red-900/30 hover:border-red-500 px-3 py-2 rounded-sm transition-colors text-xs mt-4"
                >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>重置工厂</span>
                </button>

                {/* 确认重置弹窗 */}
                <ConfirmDialog
                    isOpen={showConfirmReset}
                    onConfirm={confirmReset}
                    onCancel={cancelReset}
                />
            </div>
        </div>

    );


}
