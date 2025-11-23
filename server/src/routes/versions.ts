import express, { Request, Response } from 'express';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createObjectCsvWriter } from 'csv-writer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// 版本存储文件夹路径
const VERSIONS_DIR = path.join(__dirname, '../../../saved_versions');

// 确保版本文件夹存在
async function ensureVersionsDir() {
    try {
        await fs.access(VERSIONS_DIR);
    } catch {
        await fs.mkdir(VERSIONS_DIR, { recursive: true });
    }
}

// 生成文件名（安全处理特殊字符）
function sanitizeFilename(str: string): string {
    return str.replace(/[<>:"/\\|?*]/g, '_').substring(0, 50);
}

// 获取所有版本列表
router.get('/', async (req: Request, res: Response) => {
    try {
        await ensureVersionsDir();
        const files = await fs.readdir(VERSIONS_DIR);

        // 只读取 JSON 文件
        const jsonFiles = files.filter(f => f.endsWith('.json'));

        const versions = await Promise.all(
            jsonFiles.map(async (filename) => {
                const filePath = path.join(VERSIONS_DIR, filename);
                const content = await fs.readFile(filePath, 'utf-8');
                const data = JSON.parse(content);
                const stats = await fs.stat(filePath);

                return {
                    id: data.id,
                    name: data.name,
                    creator: data.creator,
                    timestamp: data.timestamp,
                    filename: filename,
                    fileSize: stats.size,
                    objectCount: data.data?.objects?.length || 0
                };
            })
        );

        // 按时间戳降序排序
        versions.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        res.json({ versions });
    } catch (error) {
        console.error('获取版本列表失败:', error);
        res.status(500).json({ error: '获取版本列表失败' });
    }
});

// 保存新版本
router.post('/', async (req: Request, res: Response) => {
    try {
        const { name, creator, data } = req.body;

        if (!name || !creator || !data) {
            return res.status(400).json({ error: '缺少必要参数' });
        }

        await ensureVersionsDir();

        const id = crypto.randomUUID();
        const timestamp = new Date().toISOString();
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');

        const version = {
            id,
            name,
            creator,
            timestamp,
            data
        };

        // 生成文件名
        const safeName = sanitizeFilename(name);
        const safeCreator = sanitizeFilename(creator);
        const jsonFilename = `v_${dateStr}_${safeName}_${safeCreator}.json`;
        const csvFilename = `v_${dateStr}_${safeName}_${safeCreator}_BOM.csv`;

        // 保存 JSON 文件
        const jsonPath = path.join(VERSIONS_DIR, jsonFilename);
        await fs.writeFile(jsonPath, JSON.stringify(version, null, 2), 'utf-8');

        // 生成并保存 CSV 文件
        if (data.objects && data.objects.length > 0) {
            const csvPath = path.join(VERSIONS_DIR, csvFilename);
            const csvWriter = createObjectCsvWriter({
                path: csvPath,
                header: [
                    { id: 'id', title: 'ID' },
                    { id: 'name', title: '名称' },
                    { id: 'type', title: '类型' },
                    { id: 'posX', title: '位置X' },
                    { id: 'posY', title: '位置Y' },
                    { id: 'posZ', title: '位置Z' },
                    { id: 'width', title: '宽' },
                    { id: 'height', title: '高' },
                    { id: 'depth', title: '深' },
                    { id: 'color', title: '颜色' }
                ]
            });

            const records = data.objects.map((obj: any) => ({
                id: obj.id,
                name: obj.name,
                type: obj.type,
                posX: obj.position[0],
                posY: obj.position[1],
                posZ: obj.position[2],
                width: obj.dimensions[0],
                height: obj.dimensions[1],
                depth: obj.dimensions[2],
                color: obj.color || 'N/A'
            }));

            await csvWriter.writeRecords(records);
        }

        res.json({
            success: true,
            version: {
                id,
                name,
                creator,
                timestamp,
                filename: jsonFilename
            }
        });
    } catch (error) {
        console.error('保存版本失败:', error);
        res.status(500).json({ error: '保存版本失败' });
    }
});

// 获取单个版本
router.get('/:id', async (req: Request, res: Response) => {
    try {
        await ensureVersionsDir();
        const files = await fs.readdir(VERSIONS_DIR);
        const jsonFiles = files.filter(f => f.endsWith('.json'));

        for (const filename of jsonFiles) {
            const filePath = path.join(VERSIONS_DIR, filename);
            const content = await fs.readFile(filePath, 'utf-8');
            const version = JSON.parse(content);

            if (version.id === req.params.id) {
                return res.json({ version });
            }
        }

        res.status(404).json({ error: '版本不存在' });
    } catch (error) {
        console.error('加载版本失败:', error);
        res.status(500).json({ error: '加载版本失败' });
    }
});

// 删除版本
router.delete('/:id', async (req: Request, res: Response) => {
    try {
        await ensureVersionsDir();
        const files = await fs.readdir(VERSIONS_DIR);
        const jsonFiles = files.filter(f => f.endsWith('.json'));

        for (const filename of jsonFiles) {
            const filePath = path.join(VERSIONS_DIR, filename);
            const content = await fs.readFile(filePath, 'utf-8');
            const version = JSON.parse(content);

            if (version.id === req.params.id) {
                // 删除 JSON 文件
                await fs.unlink(filePath);

                // 删除对应的 CSV 文件（如果存在）
                const csvFilename = filename.replace('.json', '_BOM.csv');
                const csvPath = path.join(VERSIONS_DIR, csvFilename);
                try {
                    await fs.unlink(csvPath);
                } catch {
                    // CSV 文件可能不存在，忽略错误
                }

                return res.json({ success: true });
            }
        }

        res.status(404).json({ error: '版本不存在' });
    } catch (error) {
        console.error('删除版本失败:', error);
        res.status(500).json({ error: '删除版本失败' });
    }
});

// 下载 CSV 文件
router.get('/:id/csv', async (req: Request, res: Response) => {
    try {
        await ensureVersionsDir();
        const files = await fs.readdir(VERSIONS_DIR);
        const jsonFiles = files.filter(f => f.endsWith('.json'));

        for (const filename of jsonFiles) {
            const filePath = path.join(VERSIONS_DIR, filename);
            const content = await fs.readFile(filePath, 'utf-8');
            const version = JSON.parse(content);

            if (version.id === req.params.id) {
                const csvFilename = filename.replace('.json', '_BOM.csv');
                const csvPath = path.join(VERSIONS_DIR, csvFilename);

                try {
                    await fs.access(csvPath);
                    res.download(csvPath);
                } catch {
                    res.status(404).json({ error: 'CSV 文件不存在' });
                }
                return;
            }
        }
        console.log('正在导出');
        res.status(404).json({ error: '版本不存在' });
    } catch (error) {
        console.error('下载 CSV 失败:', error);
        res.status(500).json({ error: '下载 CSV 失败' });
    }
});

export { router as versionsRouter };
