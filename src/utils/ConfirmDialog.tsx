import React from 'react';

interface ConfirmDialogProps {
    isOpen: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ isOpen, onConfirm, onCancel }) => {
    if (!isOpen) return null; // 如果不显示，返回 null

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white p-8 rounded-lg shadow-xl max-w-sm w-full">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">确认重置工厂</h3>
                <p className="text-gray-600 mb-6">你确定要重置工厂吗? 这将清除所有当前数据。</p>
                <div className="flex justify-end gap-4">
                    <button
                        onClick={onCancel}
                        className="px-5 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-colors"
                    >
                        取消
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        确认
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
