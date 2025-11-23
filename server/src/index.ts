import express from 'express';
import cors from 'cors';
import { versionsRouter } from './routes/versions.js';

const app = express();
const PORT = 3001;

// 中间件
app.use(cors());
app.use(express.json({ limit: '50mb' })); // 支持大型布局数据

// 路由
app.use('/api/versions', versionsRouter);

// 健康检查
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: '工厂布局后端服务运行中' });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`🚀 工厂布局后端服务已启动`);
    console.log(`📡 服务地址: http://localhost:${PORT}`);
    console.log(`💾 版本文件保存在: saved_versions/`);
});
