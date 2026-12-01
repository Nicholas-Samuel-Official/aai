import React, { useEffect, useState } from 'react';
import { SidebarNav } from './components/layout/SidebarNav';
import { TopHeader } from './components/layout/TopHeader';
import { DashboardPage } from './components/dashboard/DashboardPage';
import { SensorNetworkPage } from './components/network/SensorNetworkPage';
import { TestSensorsPage } from './components/testing/TestSensorsPage';
import { AlarmTestingPage } from './components/testing/AlarmTestingPage';
import { LocationViewPage } from './components/location/LocationViewPage';
import { SettingsPage } from './components/settings/SettingsPage';
import { FloorManagerModal } from './components/floors/FloorManagerModal';
import { useELVStore } from './store/useELVStore';
import { useSimulationStore } from './store/useSimulationStore';

export function App() {
  const activeViewMode = useELVStore((s) => s.activeViewMode);
  const stepSimulation = useSimulationStore((s) => s.stepSimulation);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Shared deterministic 1Hz simulation timer; pauses automatically when browser tab is hidden
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (!document.hidden) {
        stepSimulation();
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [stepSimulation]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F5F7FA] text-[#172033]">
      {/* Simple 6-Item Left Navigation Sidebar */}
      <SidebarNav
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        <TopHeader onOpenMobileNav={() => setMobileNavOpen(true)} />

        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {activeViewMode === 'dashboard' && <DashboardPage />}
          {activeViewMode === 'sensor_network' && <SensorNetworkPage />}
          {activeViewMode === 'test_sensors' && <TestSensorsPage />}
          {activeViewMode === 'alarm_testing' && <AlarmTestingPage />}
          {activeViewMode === 'location_view' && <LocationViewPage />}
          {activeViewMode === 'settings' && <SettingsPage />}
        </main>
      </div>

      <FloorManagerModal />
    </div>
  );
}

export default App;
