# 如何添加新设备

## 快速添加新设备

只需在 `src/config/equipmentConfig.ts` 中添加配置即可：

```typescript
{
    type: '新设备类型',  // 英文标识符
    name: '新设备名称',
    displayName: '显示名称',
    dimensions: [宽, 高, 深],  // 单位：米
    defaultColor: '#颜色代码',
    description: '设备描述'
}
```

### 示例：添加"激光切割机"

```typescript
{
    type: 'LASER_CUTTER',
    name: '激光切割机',
    displayName: '激光切割机',
    dimensions: [4, 2, 3],
    defaultColor: '#DC2626',
    description: '高精度激光切割设备'
}
```

添加后，设备会自动出现在左侧面板的"机加工设备"列表中！

## 自定义设备3D模型

如需自定义设备外观，编辑 `src/components/canvas/Equipment.tsx`：

```typescript
case 'LASER_CUTTER': {
    return (
        <group>
            {/* 主体 */}
            <Box args={[...]} />
            {/* 其他部件 */}
        </group>
    );
}
```

## 地面标记系统（已实现）

地面标记系统已完整实现，包括：

✅ **绘制功能**
- 直线、矩形、圆形标记
- 区域模式（填充+标签）

✅ **标记配置**
- 颜色选择（5种预设颜色）
- 线宽调节（1-20px）
- 填充透明度（0-100%）

✅ **标记管理**
- 选中编辑
- 拖动移动（鼠标悬停时自动禁用相机左键）
- 复制标记
- 删除标记（Delete键）

✅ **区域预设**
- 焊接区、装配区、机加工区、深孔钻区
- 机床区、检验区、仓储区、通道

所有功能都在左侧控制面板中！
