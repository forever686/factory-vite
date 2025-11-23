// API 客户端 - 与后端服务通信

const API_BASE_URL = 'http://localhost:3001/api';

export interface SavedVersion {
    id: string;
    name: string;
    creator: string;
    timestamp: string;
    filename?: string;
    fileSize?: number;
    objectCount?: number;
}

export interface VersionData {
    factoryDimensions: any;
    objects: any[];
    floorMarkers: any[];
}

class ApiClient {
    private baseUrl: string;

    constructor(baseUrl: string = API_BASE_URL) {
        this.baseUrl = baseUrl;
    }

    // 获取所有版本
    async getVersions(): Promise<SavedVersion[]> {
        const response = await fetch(`${this.baseUrl}/versions`);
        if (!response.ok) {
            throw new Error('获取版本列表失败');
        }
        const data = await response.json();
        return data.versions;
    }

    // 保存新版本
    async saveVersion(name: string, creator: string, data: VersionData): Promise<SavedVersion> {
        const response = await fetch(`${this.baseUrl}/versions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, creator, data }),
        });

        if (!response.ok) {
            throw new Error('保存版本失败');
        }

        const result = await response.json();
        return result.version;
    }

    // 加载版本
    async loadVersion(id: string): Promise<{ version: any }> {
        const response = await fetch(`${this.baseUrl}/versions/${id}`);
        if (!response.ok) {
            throw new Error('加载版本失败');
        }
        return await response.json();
    }

    // 删除版本
    async deleteVersion(id: string): Promise<void> {
        const response = await fetch(`${this.baseUrl}/versions/${id}`, {
            method: 'DELETE',
        });

        if (!response.ok) {
            throw new Error('删除版本失败');
        }
    }

    // 下载 CSV
    async downloadCSV(id: string): Promise<void> {
        window.open(`${this.baseUrl}/versions/${id}/csv`, '_blank');
    }

    // 检查服务器连接
    async checkHealth(): Promise<boolean> {
        try {
            const response = await fetch('http://localhost:3001/health');
            return response.ok;
        } catch {
            return false;
        }
    }
}

export const apiClient = new ApiClient();
