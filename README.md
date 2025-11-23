# 🏭 工厂布局可视化系统

一个基于 React + Three.js 的 3D 工厂车间布局可视化和管理系统，支持设备放置、版本控制、BOM 导出等功能。

## ✨ 功能特性

- 🎨 **3D 可视化** - 使用 Three.js 实现真实的 3D 工厂车间布局
- 🏗️ **设备管理** - 支持多种设备类型（机床、货架、行车、房间等）
- 📐 **自由编辑** - 拖拽放置、旋转、缩放设备
- 🎯 **地面标记** - 支持绘制区域标记（矩形、圆形、箭头、文字）
- 💾 **版本控制** - 保存和加载不同版本的布局方案
- 📊 **BOM 导出** - 自动生成设备清单并导出为 CSV
- 🖱️ **交互控制** - 支持鼠标和键盘操作，自由视角控制

## 🚀 快速开始

### 方式一：Docker 部署（推荐）

```bash
# 一键启动
docker-compose up -d

# 访问应用
# 前端: http://localhost:3000
# 后端: http://localhost:3001
```

### 方式二：本地开发

#### 前置要求

- Node.js 18+
- npm 或 yarn

#### 安装依赖

```bash
# 安装前端依赖
npm install

# 安装后端依赖
cd server
npm install
cd ..
```

#### 启动开发服务器

```bash
# 启动前端（终端1）
npm run dev

# 启动后端（终端2）
npm run server
```

访问 http://localhost:5173

## 📖 使用教程

### 1️⃣ 基础操作

#### 视角控制
- **旋转视角**: 鼠标左键拖拽
- **平移视角**: 鼠标右键拖拽 或 Shift + 左键拖拽
- **缩放视角**: 鼠标滚轮

#### 添加设备
1. 点击右侧面板的 **"设备库"** 标签
2. 选择设备类型（机床、货架、房间等）
3. 点击具体设备，设备会出现在场景中央
4. 拖拽设备到目标位置

#### 编辑设备
1. 点击选中设备（高亮显示）
2. 在右侧 **"属性"** 面板中修改：
   - 名称
   - 位置 (X, Y, Z)
   - 旋转角度
   - 尺寸
   - 颜色
3. 点击 **"删除对象"** 可删除设备

### 2️⃣ 地面标记

#### 绘制区域标记
1. 点击右侧 **"标记"** 标签
2. 选择标记类型：
   - 📦 矩形区域
   - ⭕ 圆形区域
   - ➡️ 箭头
   - 📝 文字标签
3. 在地面上点击绘制
4. 可设置颜色、填充、透明度等

### 3️⃣ 版本管理

#### 保存布局
1. 点击左上角 **"💾 保存"** 按钮
2. 输入版本名称和创建者
3. 点击确认保存

#### 加载布局
1. 点击左上角 **"📂 加载"** 按钮
2. 从列表中选择要加载的版本
3. 点击 **"加载"** 按钮

#### 导出 BOM
1. 点击 **"📊 导出 BOM"** 按钮
2. 自动生成设备清单 CSV 文件
3. 包含设备名称、类型、位置、尺寸等信息

### 4️⃣ 快捷键

- `Delete` - 删除选中的对象
- `Esc` - 取消选择
- `Ctrl + S` - 快速保存（需先设置版本名）
- `Ctrl + Z` - 撤销（部分操作）

## 🏗️ 项目结构

```
factory-vite/
├── src/
│   ├── components/
│   │   ├── canvas/          # 3D 场景组件
│   │   │   ├── Factory.tsx  # 主场景
│   │   │   ├── Machine.tsx  # 设备对象
│   │   │   ├── FloorMarker.tsx  # 地面标记
│   │   │   └── ...
│   │   └── ui/              # UI 组件
│   │       ├── Panel.tsx    # 右侧面板
│   │       ├── EquipmentLibrary.tsx  # 设备库
│   │       └── ...
│   ├── store/
│   │   └── useStore.ts      # Zustand 状态管理
│   ├── config/
│   │   └── equipmentConfig.ts  # 设备配置
│   └── App.tsx
├── server/                  # 后端服务
│   └── src/
│       ├── index.ts
│       └── routes/
│           └── versions.ts  # 版本管理 API
├── saved_versions/          # 保存的版本文件
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## 🎨 设备类型

### 加工设备
- CNC 加工中心
- 数控车床
- 铣床
- 钻床
- 磨床
- 激光切割机
- 剪板机

### 物流设备
- 货架
- 叉车
- 行车（天车）
- 传送带

### 检测设备
- 三坐标测量机 (CMM)
- 光学投影仪
- 检测房

### 辅助设施
- 配电柜
- 空压机
- 清洗机
- 工作台
- 焊接工位

### 建筑结构
- 房间（办公室、休息室、厕所等）
- 窗户
- 门

## 🔧 配置说明

### 工厂尺寸
在 `useStore.ts` 中修改默认工厂尺寸：

```typescript
factoryDimensions: {
  width: 100,   // 宽度（米）
  depth: 60,    // 深度（米）
  height: 10    // 高度（米）
}
```

### 添加新设备
在 `equipmentConfig.ts` 中添加新设备类型：

```typescript
export const equipmentConfig = {
  YOUR_EQUIPMENT: {
    name: '设备名称',
    dimensions: [长, 高, 宽],
    color: '#颜色代码',
    category: 'MACHINING' // 分类
  }
}
```

## 📡 API 接口

### 保存版本
```
POST /api/versions/save
Body: { id, name, creator, timestamp, data }
```

### 获取版本列表
```
GET /api/versions/list
```

### 加载版本
```
GET /api/versions/load/:id
```

### 导出 BOM
```
POST /api/versions/export-bom/:id
```

## 🐳 Docker 命令

```bash
# 启动服务
docker-compose up -d

# 停止服务
docker-compose down

# 查看日志
docker-compose logs -f

# 重启服务
docker-compose restart

# 重新构建
docker-compose up -d --build
```

## 📝 数据持久化

所有保存的版本文件存储在 `saved_versions/` 目录中，格式为 JSON。即使重启 Docker 容器，数据也不会丢失。

## 🛠️ 技术栈

- **前端**
  - React 18
  - TypeScript
  - Three.js / React Three Fiber
  - Zustand (状态管理)
  - Vite (构建工具)
  - Tailwind CSS

- **后端**
  - Node.js
  - Express
  - TypeScript

- **部署**
  - Docker
  - Docker Compose

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📞 联系方式

如有问题或建议，请提交 Issue。
