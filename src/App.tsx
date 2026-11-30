import React from 'react';
import { TopBar } from './components/ui/TopBar';
import { LeftSidebar } from './components/ui/LeftSidebar';
import { RightSidebar } from './components/ui/RightSidebar';
import { BottomDashboard } from './components/ui/BottomDashboard';
import { BuildingScene } from './components/3d/BuildingScene';
import { ControlsOverlay } from './components/ui/ControlsOverlay';
import { FirstPersonHUD } from './components/firstperson/FirstPersonHUD';
import { DeviceRegister } from './pages/DeviceRegister';
import { ControlRoomDashboard } from './components/controlroom/ControlRoomDashboard';
import { LoopManagerView } from './components/loops/LoopManagerView';
import { VesdaNetworkView } from './components/vesda/VesdaNetworkView';
import { SystemArchitectureView } from './components/architecture_view/SystemArchitectureView';
import { SimulationDrawer } from './components/simulation/SimulationDrawer';
import { useELVStore } from './store/useELVStore';
import { useSimulationStore } from './store/useSimulationStore';

export function App() {
  const activeViewMode = useELVStore((s) => s.activeViewMode);
  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);

  const isDrawerOpen = useSimulationStore((s) => s.isDrawerOpen);
  const setDrawerOpen = useSimulationStore((s) => s.setDrawerOpen);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#080c14] font-sans text-slate-100">
      {/* Top Navigation & Status Bar */}
      <TopBar />

      {/* Main Engineering Workspace */}
      {activeViewMode === 'walkthrough' && (
        <main className="flex-1 flex overflow-hidden relative">
          <section className="flex-1 h-full relative overflow-hidden">
            <BuildingScene />
            <FirstPersonHUD />
          </section>
          {selectedDeviceId && <RightSidebar />}
        </main>
      )}

      {activeViewMode === '3d_viewer' && (
        <main className="flex-1 flex overflow-hidden relative">
          {/* Left Systems & Level Browser */}
          <LeftSidebar />

          {/* Center 3D Interactive Viewport */}
          <section className="flex-1 h-full relative overflow-hidden">
            <BuildingScene />
            <ControlsOverlay />
          </section>

          {/* Right Engineering Property Inspector */}
          <RightSidebar />
        </main>
      )}

      {activeViewMode === 'control_room' && <ControlRoomDashboard />}

      {activeViewMode === 'device_register' && <DeviceRegister />}

      {activeViewMode === 'fa_loops' && <LoopManagerView />}

      {activeViewMode === 'vesda_network' && <VesdaNetworkView />}

      {activeViewMode === 'system_architecture' && <SystemArchitectureView />}

      {/* Bottom KPI & Telemetry Dashboard */}
      <BottomDashboard />

      {/* Global Alarm & Fault Simulation Engine Drawer */}
      <SimulationDrawer isOpen={isDrawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}

export default App;
