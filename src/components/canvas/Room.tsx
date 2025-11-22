import { useState, useMemo } from 'react';
import { useStore, FactoryObject } from '@/store/useStore';
import { Text, Edges, useCursor } from '@react-three/drei';
import * as THREE from 'three';

interface RoomProps {
    data: FactoryObject;
}

export default function Room({ data }: RoomProps) {
    const { selectedId, setSelectedId } = useStore();
    const [hovered, setHovered] = useState(false);
    const isSelected = selectedId === data.id;

    useCursor(hovered);

    const [width, height, depth] = data.dimensions;
    const wallHeight = height;

    // 样式配置：追求实体感
    const style = useMemo(() => {
        if (isSelected) return {
            floorColor: "#60A5FA", // 选中：地面变亮蓝
            glassColor: "#3B82F6", // 玻璃变深蓝
            frameColor: "#FFFFFF", // 框架变白高亮
            glassOpacity: 0.3      // 玻璃稍微不透明一点
        };
        if (hovered) return {
            floorColor: "#94A3B8", // 悬停：地面灰蓝
            glassColor: "#93C5FD",
            frameColor: "#E2E8F0",
            glassOpacity: 0.25
        };
        // 默认状态：像真实的工厂隔间
        return {
            floorColor: data.color || "#475569", // 深灰地面（耐脏）
            glassColor: "#A5F3FC", // 淡青色玻璃 (常见工业玻璃色)
            frameColor: "#334155", // 深色金属框架
            glassOpacity: 0.2      // 比较透，方便看里面
        };
    }, [isSelected, hovered, data.color]);

    return (
        <group
            position={data.position}
            rotation={data.rotation}
            onClick={(e) => {
                e.stopPropagation();
                setSelectedId(data.id);
            }}
            onPointerOver={(e) => {
                e.stopPropagation();
                setHovered(true);
            }}
            onPointerOut={() => setHovered(false)}
        >
            {/* 1. 实心地面 (Base) - 这是一眼识别的关键 */}
            <mesh position={[0, 0.05, 0]} receiveShadow>
                {/* 地面稍微厚一点，像个地台 */}
                <boxGeometry args={[width, 0.1, depth]} />
                <meshStandardMaterial
                    color={style.floorColor}
                    roughness={0.6}
                    metalness={0.2}
                />
            </mesh>

            {/* 2. 玻璃房体 (Walls) */}
            <group position={[0, wallHeight / 2, 0]}>
                <mesh>
                    <boxGeometry args={[width, wallHeight, depth]} />
                    {/* 玻璃材质：半透明，有反光 */}
                    <meshStandardMaterial
                        color={style.glassColor}
                        transparent
                        opacity={style.glassOpacity} // 关键：既要有实体感，又不能挡住机器
                        roughness={0.1}
                        metalness={0.1}
                        side={THREE.DoubleSide} // 双面渲染，更有厚度感
                        depthWrite={false} // 防止渲染排序问题
                    />
                </mesh>

                {/* 3. 金属框架 (Frame) - 让它看起来像建筑结构 */}
                {/* 使用 Edges 勾勒出结实的轮廓 */}
                <Edges
                    scale={1.001} // 稍微大一点点，避免重叠闪烁
                    threshold={15} // 只显示直角边
                    color={style.frameColor}
                    linewidth={isSelected ? 3 : 2} // 框架要有厚度
                />
            </group>

            {/* 4. 四个角落的加固柱 (Pillars) - 增加工业感 */}
            {/* 既然不要太细的线，那就加四个细长方体作为铝型材立柱 */}
            {(() => {
                const offsetW = width / 2;
                const offsetD = depth / 2;
                const pillarSize = 0.15; // 柱子粗细
                return [
                    [-offsetW, -offsetD], [offsetW, -offsetD],
                    [-offsetW, offsetD], [offsetW, offsetD]
                ].map((pos, i) => (
                    <mesh key={i} position={[pos[0], wallHeight / 2, pos[1]]}>
                        <boxGeometry args={[pillarSize, wallHeight, pillarSize]} />
                        <meshStandardMaterial color={style.frameColor} metalness={0.5} roughness={0.5} />
                    </mesh>
                ));
            })()}

            {/* 5. 顶部的标签牌 (Label) */}
            {/* 实实在在的牌子，贴在房间正上方或挂在墙上 */}
            <group position={[0, wallHeight + 0.3, 0]}>
                {/* 牌子背景 */}
                <mesh position={[0, 0, 0]}>
                    <boxGeometry args={[data.name.length * 0.3 + 0.6, 0.4, 0.05]} />
                    <meshStandardMaterial color="#1E293B" />
                </mesh>
                {/* 文字 */}
                <Text
                    position={[0, 0, 0.06]}
                    fontSize={0.2}
                    color="#FFFFFF"
                    anchorX="center"
                    anchorY="middle"
                >
                    {data.name}
                </Text>
            </group>

            {/* 6. 门 (Door) - 在前面开个口，更有生活感 */}
            {/* 简单的做法：用一个边框表示门 */}
            <group position={[0, wallHeight / 2, depth / 2]}>
                <mesh position={[0, -wallHeight / 2 + 1, 0]}>
                    <planeGeometry args={[1.2, 2]} />
                    {/* 门稍微深色一点，半透明 */}
                    <meshStandardMaterial color="#000000" transparent opacity={0.2} />
                </mesh>
                {/* 门框 */}
                <mesh position={[-0.65, -wallHeight / 2 + 1, 0]}>
                    <boxGeometry args={[0.1, 2, 0.1]} />
                    <meshStandardMaterial color={style.frameColor} />
                </mesh>
                <mesh position={[0.65, -wallHeight / 2 + 1, 0]}>
                    <boxGeometry args={[0.1, 2, 0.1]} />
                    <meshStandardMaterial color={style.frameColor} />
                </mesh>
                <mesh position={[0, -wallHeight / 2 + 2.05, 0]}>
                    <boxGeometry args={[1.4, 0.1, 0.1]} />
                    <meshStandardMaterial color={style.frameColor} />
                </mesh>
            </group>
        </group>
    );
}