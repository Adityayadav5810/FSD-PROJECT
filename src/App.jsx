import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import { MenuIcon } from './components/Icons';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import VehiclesPage from './pages/VehiclesPage';
import DriversPage from './pages/DriversPage';
import RequestsPage from './pages/RequestsPage';
import AllocationsPage from './pages/AllocationsPage';
import {
  STORAGE_KEYS,
  INITIAL_VEHICLES,
  INITIAL_DRIVERS,
  INITIAL_REQUESTS,
  INITIAL_ALLOCATIONS,
  loadFromStorage,
  saveToStorage,
} from './utils/storage';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  vehicles: 'Vehicles Management',
  drivers: 'Drivers Management',
  requests: 'Transport Requests',
  allocations: 'Transport Allocation',
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => localStorage.getItem(STORAGE_KEYS.AUTH) === 'true'
  );
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [vehicles, setVehicles] = useState(() =>
    loadFromStorage(STORAGE_KEYS.VEHICLES, INITIAL_VEHICLES)
  );
  const [drivers, setDrivers] = useState(() =>
    loadFromStorage(STORAGE_KEYS.DRIVERS, INITIAL_DRIVERS)
  );
  const [requests, setRequests] = useState(() =>
    loadFromStorage(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS)
  );
  const [allocations, setAllocations] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ALLOCATIONS, INITIAL_ALLOCATIONS)
  );

  // Persist all application data to LocalStorage whenever it changes
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.VEHICLES, vehicles);
  }, [vehicles]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.DRIVERS, drivers);
  }, [drivers]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.REQUESTS, requests);
  }, [requests]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ALLOCATIONS, allocations);
  }, [allocations]);

  const handleLogin = () => {
    localStorage.setItem(STORAGE_KEYS.AUTH, 'true');
    setIsLoggedIn(true);
    setActivePage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
    setIsLoggedIn(false);
    setSidebarOpen(false);
    setActivePage('dashboard');
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'vehicles':
        return (
          <VehiclesPage
            vehicles={vehicles}
            setVehicles={setVehicles}
            allocations={allocations}
          />
        );
      case 'drivers':
        return (
          <DriversPage
            drivers={drivers}
            setDrivers={setDrivers}
            allocations={allocations}
          />
        );
      case 'requests':
        return (
          <RequestsPage
            requests={requests}
            setRequests={setRequests}
            allocations={allocations}
            setAllocations={setAllocations}
            setVehicles={setVehicles}
            setDrivers={setDrivers}
          />
        );
      case 'allocations':
        return (
          <AllocationsPage
            requests={requests}
            setRequests={setRequests}
            vehicles={vehicles}
            setVehicles={setVehicles}
            drivers={drivers}
            setDrivers={setDrivers}
            allocations={allocations}
            setAllocations={setAllocations}
          />
        );
      case 'dashboard':
      default:
        return (
          <DashboardPage
            vehicles={vehicles}
            drivers={drivers}
            requests={requests}
            allocations={allocations}
            onNavigate={setActivePage}
          />
        );
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <MenuIcon size={20} />
            </button>
            <span className="topbar-title">
              {PAGE_TITLES[activePage] || 'Dashboard'}
            </span>
          </div>
          <span className="topbar-user">Admin: admin</span>
        </header>

        <main className="main-content">{renderPage()}</main>
      </div>
    </div>
  );
}

export default App;

