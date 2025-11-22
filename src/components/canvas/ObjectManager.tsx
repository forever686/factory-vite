import { useStore } from '@/store/useStore';
import Wall from './Wall';
import Room from './Room';
import Equipment from './Equipment';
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
                    default:
                        return null;
                }
            })}
            <TransformController />
        </group>
    );
}
