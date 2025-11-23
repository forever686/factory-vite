import { useStore } from '@/store/useStore';
import Wall from './Wall';
import Room from './Room';
import Equipment from './Equipment';
import OverheadCrane from './OverheadCrane';
import WallObject from './WallObject';
import TransformController from './TransformController';

export default function ObjectManager() {
    const { objects } = useStore();

    return (
        <group>
            {objects.map((obj) => {
                switch (obj.type) {
                    case 'WALL':
                        return <Wall key={obj.id} data={obj} />;
                    case 'ROOM':
                        return <Room key={obj.id} data={obj} />;
                    case 'MACHINE':
                        return <Equipment key={obj.id} data={obj} />;
                    case 'CRANE':
                        return <OverheadCrane key={obj.id} data={obj} />;
                    case 'DOOR':
                    case 'WINDOW':
                        return <WallObject key={obj.id} data={obj} />;
                    default:
                        return null;
                }
            })}
            <TransformController />
        </group>
    );
}
