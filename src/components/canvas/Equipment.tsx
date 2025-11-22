import { useStore, FactoryObject } from '@/store/useStore';
import { Box, Cylinder, Sphere } from '@react-three/drei';

interface EquipmentProps {
    data: FactoryObject;
}

export default function Equipment({ data }: EquipmentProps) {
    const { selectedId, setSelectedId } = useStore();
    const isSelected = selectedId === data.id;

    const handleClick = (e: any) => {
        e.stopPropagation();
        setSelectedId(data.id);
    };

    // 辅助函数：渲染三色警示灯 (红/黄/绿)
    const renderStackLight = (x: number, y: number, z: number) => (
        <group position={[x, y, z]}>
            <Cylinder args={[0.02, 0.02, 0.2]} position={[0, 0.1, 0]}>
                <meshStandardMaterial color="#1F2937" />
            </Cylinder> {/* 杆 */}
            <Cylinder args={[0.035, 0.035, 0.05]} position={[0, 0.22, 0]}>
                <meshStandardMaterial color="#22C55E" emissive="#22C55E" emissiveIntensity={0.6} />
            </Cylinder> {/* 绿 */}
            <Cylinder args={[0.035, 0.035, 0.05]} position={[0, 0.27, 0]}>
                <meshStandardMaterial color="#EAB308" emissive="#EAB308" emissiveIntensity={0.6} />
            </Cylinder> {/* 黄 */}
            <Cylinder args={[0.035, 0.035, 0.05]} position={[0, 0.32, 0]}>
                <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={0.6} />
            </Cylinder> {/* 红 */}
        </group>
    );

    const renderEquipment = () => {
        const baseColor = isSelected ? '#FFFFFF' : (data.color || '#4B5563');

        switch (data.equipmentType) {
            // ==========================================
            // 机加工设备 (Machining)
            // ==========================================
            case 'CNC': {
                // CNC 加工中心
                return (
                    <group>
                        <Box
                            args={[data.dimensions[0], data.dimensions[1], data.dimensions[2]]}
                            position={[0, data.dimensions[1] / 2, 0]}
                            castShadow receiveShadow
                        >
                            <meshStandardMaterial color={baseColor} metalness={0.6} roughness={0.4} />
                        </Box>
                        {/* 控制面板 */}
                        <Box
                            args={[0.6, 1.0, 0.2]}
                            position={[data.dimensions[0] / 2 - 0.5, data.dimensions[1] - 0.8, 0.1]}
                        >
                            <meshStandardMaterial color="#1E293B" metalness={0.3} roughness={0.7} />
                        </Box>
                        <Box args={[0.5, 0.8, 0.05]} position={[data.dimensions[0] / 2 - 0.5, data.dimensions[1] - 0.8, 0.21]}>
                            <meshStandardMaterial color="#000000" />
                        </Box>
                        {/* 观察窗 */}
                        <Box
                            args={[data.dimensions[0] * 0.5, data.dimensions[1] * 0.6, 0.1]}
                            position={[-0.2, data.dimensions[1] * 0.55, data.dimensions[2] / 2 + 0.01]}
                        >
                            <meshStandardMaterial color="#60A5FA" transparent opacity={0.3} metalness={0.8} roughness={0.1} />
                        </Box>
                        {/* 警示灯 */}
                        {renderStackLight(data.dimensions[0] / 2 - 0.2, data.dimensions[1], data.dimensions[2] / 2 - 0.2)}
                    </group>
                );
            }

            case 'LATHE': {
                // 数控车床
                return (
                    <group>
                        <Box
                            args={[data.dimensions[0], data.dimensions[1], data.dimensions[2]]}
                            position={[0, data.dimensions[1] / 2, 0]}
                            castShadow receiveShadow
                        >
                            <meshStandardMaterial color={baseColor} metalness={0.6} roughness={0.4} />
                        </Box>
                        {/* 斜面视窗 */}
                        <Box
                            args={[data.dimensions[0] * 0.6, data.dimensions[1] * 0.5, 0.1]}
                            position={[0, data.dimensions[1] * 0.6, data.dimensions[2] / 2 + 0.05]}
                            rotation={[Math.PI / 6, 0, 0]}
                        >
                            <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.2} transparent opacity={0.3} />
                        </Box>
                        {/* 控制面板 */}
                        <Box
                            args={[0.5, 0.8, 0.2]}
                            position={[data.dimensions[0] / 2 - 0.4, data.dimensions[1] * 0.6, data.dimensions[2] / 2 + 0.1]}
                            rotation={[0, -Math.PI / 6, 0]}
                        >
                            <meshStandardMaterial color="#1E293B" />
                        </Box>
                        {renderStackLight(data.dimensions[0] / 2 - 0.5, data.dimensions[1], 0)}
                    </group>
                );
            }

            case 'GANTRY_MILL': {
                // 龙门铣床
                const tableHeight = 0.6;
                const columnWidth = 0.8;
                const beamHeight = 1.0;
                return (
                    <group>
                        <Box args={[data.dimensions[0], tableHeight, data.dimensions[2]]} position={[0, tableHeight / 2, 0]} castShadow receiveShadow>
                            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
                        </Box>
                        {[-1, 1].map((dir) => (
                            <Box key={dir} args={[columnWidth, data.dimensions[1], 1.5]} position={[dir * (data.dimensions[0] / 2 - columnWidth / 2), data.dimensions[1] / 2, 0]} castShadow>
                                <meshStandardMaterial color={baseColor} metalness={0.6} roughness={0.4} />
                            </Box>
                        ))}
                        <Box args={[data.dimensions[0], beamHeight, 1.5]} position={[0, data.dimensions[1] - beamHeight / 2 - 0.5, 0]} castShadow>
                            <meshStandardMaterial color={baseColor} metalness={0.6} roughness={0.4} />
                        </Box>
                        <Box args={[1.2, 1.5, 1.6]} position={[0, data.dimensions[1] - beamHeight - 0.5, 0.2]} castShadow>
                            <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.5} />
                        </Box>
                        <Cylinder args={[0.2, 0.1, 0.8, 32]} position={[0, data.dimensions[1] - beamHeight - 1.5, 0.2]} castShadow>
                            <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.1} />
                        </Cylinder>
                        {renderStackLight(data.dimensions[0] / 2 - 0.4, data.dimensions[1], 0.5)}
                    </group>
                );
            }

            case 'DEEP_HOLE_DRILL': {
                // 深孔钻
                const bedHeight = 0.8;
                const headstockWidth = data.dimensions[0] * 0.25;
                return (
                    <group>
                        <Box args={[data.dimensions[0], bedHeight, data.dimensions[2]]} position={[0, bedHeight / 2, 0]} castShadow receiveShadow>
                            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
                        </Box>
                        <Box args={[headstockWidth, data.dimensions[1] - bedHeight, data.dimensions[2]]} position={[-data.dimensions[0] / 2 + headstockWidth / 2, (data.dimensions[1] + bedHeight) / 2, 0]} castShadow>
                            <meshStandardMaterial color={baseColor} metalness={0.7} roughness={0.3} />
                        </Box>
                        <Cylinder args={[0.3, 0.3, 0.5, 32]} rotation={[0, 0, -Math.PI / 2]} position={[-data.dimensions[0] / 2 + headstockWidth + 0.25, bedHeight + 0.5, 0]} castShadow>
                            <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.2} />
                        </Cylinder>
                        <Box args={[data.dimensions[0] * 0.6, 0.1, 0.1]} position={[0.2, bedHeight + 0.5, 0]} castShadow>
                            <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.2} />
                        </Box>
                        {[0, data.dimensions[0] * 0.25].map((xOffset, i) => (
                            <Box key={i} args={[0.2, 0.6, data.dimensions[2] * 0.8]} position={[xOffset, bedHeight + 0.3, 0]} castShadow>
                                <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.5} />
                            </Box>
                        ))}
                        {renderStackLight(-data.dimensions[0] / 2 + headstockWidth / 2, data.dimensions[1], 0)}
                    </group>
                );
            }

            // ==========================================
            // 管材加工设备 (Pipe & Tube) - 新增部分
            // ==========================================
            case 'PIPE_LASER_CUTTER': {
                // 激光切管机
                const bedHeight = 0.8;
                const cabinWidth = data.dimensions[0] * 0.35;
                return (
                    <group>
                        {/* 长床身 */}
                        <Box args={[data.dimensions[0], bedHeight, data.dimensions[2] * 0.8]} position={[0, bedHeight / 2, 0]} castShadow receiveShadow>
                            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
                        </Box>
                        {/* 切割舱 (右侧) */}
                        <Box args={[cabinWidth, data.dimensions[1], data.dimensions[2]]} position={[data.dimensions[0] / 2 - cabinWidth / 2, data.dimensions[1] / 2, 0]} castShadow>
                            <meshStandardMaterial color={baseColor} metalness={0.5} roughness={0.5} />
                        </Box>
                        {/* 舱门窗 */}
                        <Box args={[cabinWidth * 0.7, data.dimensions[1] * 0.4, 0.1]} position={[data.dimensions[0] / 2 - cabinWidth / 2, data.dimensions[1] * 0.6, data.dimensions[2] / 2]} >
                            <meshStandardMaterial color="#38BDF8" transparent opacity={0.4} />
                        </Box>
                        {/* 卡盘送料机构 (左侧) */}
                        <Box args={[0.6, 1.2, 1.0]} position={[-data.dimensions[0] * 0.3, bedHeight + 0.6, 0]} castShadow>
                            <meshStandardMaterial color="#475569" />
                        </Box>
                        {/* 管材 (被加工件) */}
                        <Cylinder args={[0.1, 0.1, data.dimensions[0] * 0.8, 16]} rotation={[0, 0, Math.PI / 2]} position={[0, bedHeight + 0.6, 0]}>
                            <meshStandardMaterial color="#F59E0B" metalness={0.7} roughness={0.2} />
                        </Cylinder>
                        {renderStackLight(data.dimensions[0] / 2 - cabinWidth / 2, data.dimensions[1], data.dimensions[2] / 2 - 0.2)}
                    </group>
                );
            }

            case 'BAND_SAW': {
                // 金属带锯床
                const baseHeight = 0.6;
                return (
                    <group>
                        {/* 底座 */}
                        <Box args={[data.dimensions[0], baseHeight, data.dimensions[2]]} position={[0, baseHeight / 2, 0]} castShadow receiveShadow>
                            <meshStandardMaterial color={baseColor} metalness={0.6} roughness={0.4} />
                        </Box>
                        {/* 工作台/虎钳 */}
                        <Box args={[data.dimensions[0] * 0.7, 0.15, data.dimensions[2] * 0.8]} position={[0, baseHeight + 0.075, 0]} castShadow>
                            <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.2} />
                        </Box>
                        {/* 锯弓 (倾斜结构) */}
                        <group position={[-0.2, baseHeight + 0.5, 0]} rotation={[0, 0, Math.PI / 10]}>
                            {/* 锯框 */}
                            <Box args={[1.0, 0.5, 1.0]} position={[0, 0, 0]} castShadow>
                                <meshStandardMaterial color="#FBBF24" metalness={0.5} roughness={0.5} /> {/* 黄色警示色 */}
                            </Box>
                            {/* 电机 */}
                            <Cylinder args={[0.2, 0.2, 0.5]} rotation={[0, 0, Math.PI / 2]} position={[0.3, 0.3, 0]}>
                                <meshStandardMaterial color="#1F2937" />
                            </Cylinder>
                            {/* 轮罩 */}
                            <Cylinder args={[0.3, 0.3, 0.2]} rotation={[Math.PI / 2, 0, 0]} position={[-0.3, 0, 0.5]}>
                                <meshStandardMaterial color="#FBBF24" />
                            </Cylinder>
                        </group>
                        {/* 液压缸 */}
                        <Cylinder args={[0.04, 0.04, 0.6]} position={[0.4, baseHeight + 0.4, 0.3]} rotation={[0, 0, -Math.PI / 5]}>
                            <meshStandardMaterial color="#1F2937" />
                        </Cylinder>
                    </group>
                );
            }

            case 'PIPE_BENDER': {
                // 弯管机
                const bedHeight = 0.7;
                return (
                    <group>
                        {/* 机器主体 */}
                        <Box args={[data.dimensions[0], bedHeight, data.dimensions[2] * 0.6]} position={[0, bedHeight / 2, 0]} castShadow receiveShadow>
                            <meshStandardMaterial color={baseColor} metalness={0.6} roughness={0.4} />
                        </Box>
                        {/* 弯管机头 (圆盘) */}
                        <Cylinder args={[0.3, 0.3, 0.2]} position={[data.dimensions[0] / 2 - 0.3, bedHeight + 0.1, 0]} castShadow>
                            <meshStandardMaterial color="#1F2937" />
                        </Cylinder>
                        {/* 弯管臂 */}
                        <Box args={[0.8, 0.15, 0.15]} position={[data.dimensions[0] / 2, bedHeight + 0.1, 0.3]} rotation={[0, Math.PI / 4, 0]}>
                            <meshStandardMaterial color="#94A3B8" />
                        </Box>
                        {/* 待加工管材 */}
                        <Cylinder args={[0.05, 0.05, data.dimensions[0] * 1.2]} rotation={[0, 0, Math.PI / 2]} position={[0, bedHeight + 0.3, 0]}>
                            <meshStandardMaterial color="#F59E0B" />
                        </Cylinder>
                        {/* 控制屏 */}
                        <Box args={[0.4, 0.3, 0.1]} position={[-data.dimensions[0] / 2 + 0.5, bedHeight + 0.5, 0.2]} rotation={[-Math.PI / 4, 0, 0]}>
                            <meshStandardMaterial color="#1E293B" />
                        </Box>
                    </group>
                );
            }


            // ==========================================
            // 电气与辅助设施 (Electrical & Support) - 优化与新增
            // ==========================================
            case 'ELECTRICAL_CABINET': {
                // 工业控制柜 (优化版)
                const plinthHeight = 0.15; // 底部踢脚线高度
                const cabinetHeight = data.dimensions[1] - plinthHeight;

                return (
                    <group>
                        {/* 黑色底座 (踢脚线) */}
                        <Box args={[data.dimensions[0], plinthHeight, data.dimensions[2] - 0.05]} position={[0, plinthHeight / 2, -0.025]}>
                            <meshStandardMaterial color="#111827" />
                        </Box>
                        {/* 柜体 */}
                        <Box args={[data.dimensions[0], cabinetHeight, data.dimensions[2]]} position={[0, plinthHeight + cabinetHeight / 2, 0]} castShadow receiveShadow>
                            <meshStandardMaterial color={baseColor} metalness={0.3} roughness={0.5} />
                        </Box>
                        {/* 门缝轮廓 */}
                        <Box args={[data.dimensions[0] * 0.96, cabinetHeight * 0.96, 0.02]} position={[0, plinthHeight + cabinetHeight / 2, data.dimensions[2] / 2 + 0.01]}>
                            <meshStandardMaterial color="#E5E7EB" metalness={0.3} roughness={0.5} />
                        </Box>
                        {/* 散热孔 (下部) */}
                        {[0, 0.06, 0.12].map((y, i) => (
                            <Box key={i} args={[data.dimensions[0] * 0.6, 0.02, 0.01]} position={[0, plinthHeight + 0.3 + y, data.dimensions[2] / 2 + 0.02]}>
                                <meshStandardMaterial color="#374151" />
                            </Box>
                        ))}
                        {/* 门锁/把手 */}
                        <Box args={[0.03, 0.12, 0.04]} position={[data.dimensions[0] * 0.35, data.dimensions[1] * 0.6, data.dimensions[2] / 2 + 0.03]}>
                            <meshStandardMaterial color="#1F2937" />
                        </Box>
                        {/* 状态指示灯 (顶部) */}
                        {renderStackLight(data.dimensions[0] * 0.3, data.dimensions[1], 0)}
                    </group>
                );
            }

            case 'TRANSFORMER': {
                // 变压器/高压配电柜 (新增)
                const coreWidth = data.dimensions[0] * 0.7;
                const coreDepth = data.dimensions[2] * 0.7;

                return (
                    <group>
                        {/* 主体 */}
                        <Box args={[coreWidth, data.dimensions[1], coreDepth]} position={[0, data.dimensions[1] / 2, 0]} castShadow receiveShadow>
                            <meshStandardMaterial color="#64748B" metalness={0.4} roughness={0.5} />
                        </Box>

                        {/* 散热鳍片 (两侧) */}
                        {[-1, 1].map((side) => (
                            <group key={side} position={[side * (coreWidth / 2 + 0.1), data.dimensions[1] / 2, 0]}>
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <Box key={i} args={[0.2, data.dimensions[1] * 0.8, 0.05]} position={[0, 0, (i - 1.5) * 0.15]}>
                                        <meshStandardMaterial color="#475569" />
                                    </Box>
                                ))}
                            </group>
                        ))}

                        {/* 顶部绝缘套管 (Bushings) */}
                        {[-0.15, 0, 0.15].map((x, i) => (
                            <group key={i} position={[x, data.dimensions[1], 0]}>
                                <Cylinder args={[0.04, 0.06, 0.3]} position={[0, 0.15, 0]}>
                                    <meshStandardMaterial color="#78350F" /> {/* 棕色陶瓷 */}
                                </Cylinder>
                            </group>
                        ))}

                        {/* 黄色高压警示牌 */}
                        <Box args={[0.15, 0.15, 0.01]} position={[0, data.dimensions[1] * 0.6, coreDepth / 2 + 0.01]}>
                            <meshStandardMaterial color="#FCD34D" />
                        </Box>
                    </group>
                );
            }

            // ==========================================
            // 其他设施 (Others)
            // ==========================================
            case 'ASSEMBLY_TABLE': {
                // 装配台
                return (
                    <group>
                        <Box args={[data.dimensions[0], 0.1, data.dimensions[2]]} position={[0, data.dimensions[1] - 0.05, 0]} castShadow receiveShadow>
                            <meshStandardMaterial color={baseColor} metalness={0.2} roughness={0.8} />
                        </Box>
                        {[
                            [-data.dimensions[0] / 2 + 0.1, data.dimensions[1] / 2 - 0.05, -data.dimensions[2] / 2 + 0.1],
                            [data.dimensions[0] / 2 - 0.1, data.dimensions[1] / 2 - 0.05, -data.dimensions[2] / 2 + 0.1],
                            [-data.dimensions[0] / 2 + 0.1, data.dimensions[1] / 2 - 0.05, data.dimensions[2] / 2 - 0.1],
                            [data.dimensions[0] / 2 - 0.1, data.dimensions[1] / 2 - 0.05, data.dimensions[2] / 2 - 0.1],
                        ].map((pos, i) => (
                            <Box key={i} args={[0.1, data.dimensions[1] - 0.1, 0.1]} position={pos as [number, number, number]} castShadow>
                                <meshStandardMaterial color="#64748B" metalness={0.5} roughness={0.5} />
                            </Box>
                        ))}
                        <Box args={[data.dimensions[0] * 0.3, 0.5, 0.2]} position={[0, data.dimensions[1] + 0.25, -data.dimensions[2] / 2 + 0.1]} castShadow>
                            <meshStandardMaterial color="#475569" />
                        </Box>
                    </group>
                );
            }

            case 'SHELF': {
                // 货架
                const postSize = 0.1;
                const shelfThickness = 0.05;
                const levels = 4;
                const levelHeight = (data.dimensions[1] - 0.2) / (levels - 1);
                return (
                    <group>
                        {[
                            [-data.dimensions[0] / 2 + postSize / 2, -data.dimensions[2] / 2 + postSize / 2],
                            [data.dimensions[0] / 2 - postSize / 2, -data.dimensions[2] / 2 + postSize / 2],
                            [-data.dimensions[0] / 2 + postSize / 2, data.dimensions[2] / 2 - postSize / 2],
                            [data.dimensions[0] / 2 - postSize / 2, data.dimensions[2] / 2 - postSize / 2],
                        ].map((pos, i) => (
                            <Box key={`post-${i}`} args={[postSize, data.dimensions[1], postSize]} position={[pos[0], data.dimensions[1] / 2, pos[1]]} castShadow>
                                <meshStandardMaterial color="#1E3A8A" metalness={0.6} roughness={0.5} />
                            </Box>
                        ))}
                        {Array.from({ length: levels }).map((_, i) => (
                            <group key={`shelf-${i}`}>
                                <Box args={[data.dimensions[0], shelfThickness, data.dimensions[2]]} position={[0, 0.2 + i * levelHeight, 0]} castShadow receiveShadow>
                                    <meshStandardMaterial color={baseColor} metalness={0.3} roughness={0.6} />
                                </Box>
                                {i < levels && i !== 0 && (
                                    <Box args={[0.4, 0.3, 0.4]} position={[-0.5, 0.2 + i * levelHeight + 0.15, 0]} castShadow>
                                        <meshStandardMaterial color="#B45309" />
                                    </Box>
                                )}
                            </group>
                        ))}
                    </group>
                );
            }

            case 'CMM': {
                // 三坐标测量机
                const tableHeight = 0.8;
                const bridgeHeight = data.dimensions[1] - tableHeight;
                return (
                    <group>
                        <Box args={[data.dimensions[0], tableHeight, data.dimensions[2]]} position={[0, tableHeight / 2, 0]} castShadow receiveShadow>
                            <meshStandardMaterial color="#1E1E1E" metalness={0.1} roughness={0.1} />
                        </Box>
                        {[-1, 1].map((dir) => (
                            <Box key={dir} args={[0.15, bridgeHeight, 0.3]} position={[dir * (data.dimensions[0] / 2 - 0.2), tableHeight + bridgeHeight / 2, 0]} castShadow>
                                <meshStandardMaterial color="#E2E8F0" metalness={0.5} roughness={0.2} />
                            </Box>
                        ))}
                        <Box args={[data.dimensions[0], 0.3, 0.3]} position={[0, data.dimensions[1] - 0.15, 0]} castShadow>
                            <meshStandardMaterial color="#E2E8F0" metalness={0.5} roughness={0.2} />
                        </Box>
                        <Box args={[0.15, bridgeHeight * 0.8, 0.15]} position={[0, tableHeight + bridgeHeight / 2, 0]} castShadow>
                            <meshStandardMaterial color="#94A3B8" />
                        </Box>
                        <Cylinder args={[0.02, 0.02, 0.2]} position={[0, tableHeight + 0.2, 0]}>
                            <meshStandardMaterial color="#EF4444" />
                        </Cylinder>
                    </group>
                );
            }

            case 'WELDING_GAS': {
                // 焊接气瓶站
                return (
                    <group>
                        <Box args={[data.dimensions[0], data.dimensions[1], 0.1]} position={[0, data.dimensions[1] / 2, -0.1]} castShadow>
                            <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.5} />
                        </Box>
                        {[-0.25, 0.25].map((x, i) => (
                            <group key={i} position={[x, 0, 0.1]}>
                                <Cylinder args={[0.15, 0.15, 1.4, 16]} position={[0, 0.7, 0]} castShadow>
                                    <meshStandardMaterial color={i === 0 ? "#16A34A" : "#DC2626"} metalness={0.4} roughness={0.3} />
                                </Cylinder>
                                <Cylinder args={[0.05, 0.15, 0.2, 16]} position={[0, 1.5, 0]}>
                                    <meshStandardMaterial color="#94A3B8" />
                                </Cylinder>
                                <Box args={[0.1, 0.1, 0.1]} position={[0, 1.65, 0]}>
                                    <meshStandardMaterial color="#B45309" />
                                </Box>
                            </group>
                        ))}
                    </group>
                );
            }

            case 'INSPECTION_ROOM': {
                // 玻璃检测房
                const wallThickness = 0.1;
                const doorWidth = 1.2;
                return (
                    <group>
                        <Box args={[data.dimensions[0], 0.1, data.dimensions[2]]} position={[0, 0.05, 0]} receiveShadow>
                            <meshStandardMaterial color="#F1F5F9" />
                        </Box>
                        <Box args={[data.dimensions[0], data.dimensions[1], wallThickness]} position={[0, data.dimensions[1] / 2, -data.dimensions[2] / 2 + wallThickness / 2]}>
                            <meshStandardMaterial color="#94A3B8" transparent opacity={0.3} metalness={0.1} roughness={0.1} />
                        </Box>
                        <Box args={[wallThickness, data.dimensions[1], data.dimensions[2]]} position={[-data.dimensions[0] / 2 + wallThickness / 2, data.dimensions[1] / 2, 0]}>
                            <meshStandardMaterial color="#94A3B8" transparent opacity={0.3} metalness={0.1} roughness={0.1} />
                        </Box>
                        <Box args={[wallThickness, data.dimensions[1], data.dimensions[2]]} position={[data.dimensions[0] / 2 - wallThickness / 2, data.dimensions[1] / 2, 0]}>
                            <meshStandardMaterial color="#94A3B8" transparent opacity={0.3} metalness={0.1} roughness={0.1} />
                        </Box>
                        <Box args={[(data.dimensions[0] - doorWidth) / 2, data.dimensions[1], wallThickness]} position={[-(data.dimensions[0] / 2) + (data.dimensions[0] - doorWidth) / 4, data.dimensions[1] / 2, data.dimensions[2] / 2 - wallThickness / 2]}>
                            <meshStandardMaterial color="#94A3B8" transparent opacity={0.3} metalness={0.1} roughness={0.1} />
                        </Box>
                        <Box args={[(data.dimensions[0] - doorWidth) / 2, data.dimensions[1], wallThickness]} position={[(data.dimensions[0] / 2) - (data.dimensions[0] - doorWidth) / 4, data.dimensions[1] / 2, data.dimensions[2] / 2 - wallThickness / 2]}>
                            <meshStandardMaterial color="#94A3B8" transparent opacity={0.3} metalness={0.1} roughness={0.1} />
                        </Box>
                        <Box args={[data.dimensions[0], wallThickness, data.dimensions[2]]} position={[0, data.dimensions[1], 0]}>
                            <meshStandardMaterial color="#E2E8F0" />
                        </Box>
                    </group>
                );
            }

            case 'RAW_MATERIAL': {
                // 原材料托盘
                return (
                    <group>
                        <Box args={[data.dimensions[0], 0.15, data.dimensions[2]]} position={[0, 0.075, 0]} castShadow receiveShadow>
                            <meshStandardMaterial color="#D97706" />
                        </Box>
                        <Box args={[data.dimensions[0] * 0.9, data.dimensions[1] - 0.15, data.dimensions[2] * 0.9]} position={[0, (data.dimensions[1] - 0.15) / 2 + 0.15, 0]} castShadow>
                            <meshStandardMaterial color="#64748B" metalness={0.7} roughness={0.3} />
                        </Box>
                        {[-0.3, 0.3].map((x, i) => (
                            <Box key={i} args={[0.05, data.dimensions[1], data.dimensions[2] + 0.02]} position={[x, data.dimensions[1] / 2, 0]}>
                                <meshStandardMaterial color="#000000" />
                            </Box>
                        ))}
                    </group>
                );
            }

            default:
                return (
                    <Box args={[1, 1, 1]} position={[0, 0.5, 0]}>
                        <meshStandardMaterial color="red" wireframe />
                    </Box>
                );
        }
    };

    return (
        <group position={data.position} rotation={data.rotation} onClick={handleClick}>
            {renderEquipment()}
        </group>
    );
}