import Factory from './components/canvas/Factory'
import Panel from './components/ui/Panel'
import PropertiesPanel from './components/ui/PropertiesPanel'
import FactorySettings from './components/ui/FactorySettings'
import KeyboardControls from './components/canvas/KeyboardControls'

function App() {
    return (
        <main className="relative w-full h-screen overflow-hidden bg-gray-900">
            <Factory />
            <FactorySettings />
            <Panel />
            <PropertiesPanel />
            <KeyboardControls />
        </main>
    )
}

export default App
