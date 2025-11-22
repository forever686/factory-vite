// Equipment configuration for easy addition of new equipment types

// 1. 定义设备大类，方便后续做菜单筛选或折叠
export type EquipmentCategory = 'MACHINING' | 'PIPE_PROCESSING' | 'QUALITY_CONTROL' | 'STORAGE_LOGISTICS' | 'FACILITY';

// 2. 更新类型定义，包含新加的管材和电气设备
export type EquipmentType =
    | 'CNC'
    | 'LATHE'
    | 'GANTRY_MILL'
    | 'DEEP_HOLE_DRILL'
    | 'PIPE_LASER_CUTTER'  // 新增：激光切管机
    | 'BAND_SAW'           // 新增：带锯床
    | 'PIPE_BENDER'        // 新增：弯管机
    | 'CMM'
    | 'INSPECTION_ROOM'
    | 'ELECTRICAL_CABINET'
    | 'TRANSFORMER'        // 新增：变压器
    | 'ASSEMBLY_TABLE'
    | 'WELDING_GAS'
    | 'SHELF'
    | 'RAW_MATERIAL';

export interface EquipmentConfig {
    type: EquipmentType;
    category: EquipmentCategory; // 新增字段：用于UI分类
    name: string;
    displayName: string;
    dimensions: [number, number, number]; // [width, height, depth]
    defaultColor: string;
    description?: string;
}

export const EQUIPMENT_CONFIGS: EquipmentConfig[] = [
    // ==========================================
    // 精密机加工 (Machining)
    // ==========================================
    {
        type: 'CNC',
        category: 'MACHINING',
        name: 'CNC机床',
        displayName: 'CNC机床',
        dimensions: [3, 2.5, 2],
        defaultColor: '#4B5563',
        description: '数控机床，用于精密加工'
    },
    {
        type: 'LATHE',
        category: 'MACHINING',
        name: '数控车床',
        displayName: '数控车床',
        dimensions: [3, 1.8, 1.5],
        defaultColor: '#4B5563',
        description: '高精度数控车削中心'
    },
    {
        type: 'GANTRY_MILL',
        category: 'MACHINING',
        name: '龙门铣床',
        displayName: '龙门铣床',
        dimensions: [5, 4, 6],
        defaultColor: '#1E293B',
        description: '大型龙门加工中心，用于大型工件'
    },
    {
        type: 'DEEP_HOLE_DRILL',
        category: 'MACHINING',
        name: '深孔钻',
        displayName: '深孔钻',
        dimensions: [6, 1.8, 2],
        defaultColor: '#475569',
        description: '卧式深孔钻床，用于深孔加工'
    },

    // ==========================================
    // 管材加工 (Pipe Processing) - 新增板块
    // ==========================================
    {
        type: 'PIPE_LASER_CUTTER',
        category: 'PIPE_PROCESSING',
        name: '激光切管机',
        displayName: '激光切管机',
        dimensions: [6, 2.2, 2.5], // 长床身
        defaultColor: '#334155',
        description: '全自动光纤激光切管机'
    },
    {
        type: 'BAND_SAW',
        category: 'PIPE_PROCESSING',
        name: '金属带锯床',
        displayName: '金属带锯床',
        dimensions: [2.2, 1.6, 1.5],
        defaultColor: '#64748B',
        description: '卧式金属带锯床，用于下料'
    },
    {
        type: 'PIPE_BENDER',
        category: 'PIPE_PROCESSING',
        name: '数控弯管机',
        displayName: '数控弯管机',
        dimensions: [3, 1.5, 1.5],
        defaultColor: '#475569',
        description: '多轴伺服数控弯管机'
    },

    // ==========================================
    // 质量检测 (Quality Control)
    // ==========================================
    {
        type: 'CMM',
        category: 'QUALITY_CONTROL',
        name: '三坐标',
        displayName: '三坐标',
        dimensions: [2, 2.5, 1.5],
        defaultColor: '#E2E8F0',
        description: '三坐标测量机，用于质量检测'
    },
    {
        type: 'INSPECTION_ROOM',
        category: 'QUALITY_CONTROL',
        name: '检测房',
        displayName: '检测房',
        dimensions: [4, 3, 4],
        defaultColor: '#FFFFFF',
        description: '恒温恒湿精密检测室'
    },

    // ==========================================
    // 厂务设施 (Facility & Electrical)
    // ==========================================
    {
        type: 'ELECTRICAL_CABINET',
        category: 'FACILITY',
        name: '配电柜',
        displayName: '配电柜',
        dimensions: [0.8, 2.2, 0.6],
        defaultColor: '#E5E7EB',
        description: '车间动力控制配电柜'
    },
    {
        type: 'TRANSFORMER',
        category: 'FACILITY',
        name: '变压器',
        displayName: '变压器',
        dimensions: [1.6, 2.0, 1.4],
        defaultColor: '#64748B',
        description: '干式电力变压器'
    },
    {
        type: 'WELDING_GAS',
        category: 'FACILITY',
        name: '焊接气管',
        displayName: '焊接气管',
        dimensions: [1, 1.8, 0.5],
        defaultColor: '#EF4444',
        description: '焊接气瓶组及管路'
    },
    {
        type: 'ASSEMBLY_TABLE',
        category: 'FACILITY',
        name: '装配工作台',
        displayName: '装配工作台',
        dimensions: [2, 1, 1.5],
        defaultColor: '#9CA3AF',
        description: '钳工/装配作业台'
    },

    // ==========================================
    // 仓储物流 (Storage)
    // ==========================================
    {
        type: 'SHELF',
        category: 'STORAGE_LOGISTICS',
        name: '货架',
        displayName: '货架',
        dimensions: [2, 2.5, 0.8],
        defaultColor: '#D97706',
        description: '重型仓储货架'
    },
    {
        type: 'RAW_MATERIAL',
        category: 'STORAGE_LOGISTICS',
        name: '原材料',
        displayName: '原材料',
        dimensions: [1.2, 1, 1.2],
        defaultColor: '#64748B',
        description: '待加工原材料托盘'
    },
];

// Helper function to get equipment config by type
export function getEquipmentConfig(type: EquipmentType | string): EquipmentConfig | undefined {
    return EQUIPMENT_CONFIGS.find(config => config.type === type);
}

// 辅助函数：获取某个分类下的所有设备配置（用于生成侧边栏菜单）
export function getEquipmentByCategory(category: EquipmentCategory): EquipmentConfig[] {
    return EQUIPMENT_CONFIGS.filter(config => config.category === category);
}

// Helper function to create equipment object
export function createEquipment(
    equipmentType: EquipmentType,
    position: [number, number, number] = [0, 0, 0]
) {
    const config = getEquipmentConfig(equipmentType);
    if (!config) {
        throw new Error(`Unknown equipment type: ${equipmentType}`);
    }

    return {
        id: crypto.randomUUID(),
        type: 'MACHINE' as const, // 固定为 MACHINE 类型，区别于 WALL 等
        name: config.name,
        position,
        rotation: [0, 0, 0] as [number, number, number],
        dimensions: [...config.dimensions] as [number, number, number], // 复制一份，防止引用修改
        color: config.defaultColor,
        equipmentType: config.type,
        category: config.category // 将 Category 也存入实例，方便点击物体时显示信息
    };
}