import React from 'react';
import {
  DashboardIcon,
  VehicleIcon,
  DriverIcon,
  RequestIcon,
  AllocationIcon,
  LogoutIcon,
} from './Icons';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
  { id: 'vehicles', label: 'Vehicles', icon: VehicleIcon },
  { id: 'drivers', label: 'Drivers', icon: DriverIcon },
  { id: 'requests', label: 'Transport Requests', icon: RequestIcon },
  { id: 'allocations', label: 'Allocations', icon: AllocationIcon },
];

function Sidebar({ activePage, onNavigate, onLogout, isOpen, onClose }) {
  const handleItemClick = (pageId) => {
    onNavigate(pageId);
    onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">
            <VehicleIcon size={24} />
          </div>
          <div>
            <h2 className="brand-title">TransportSys</h2>
            <p className="brand-subtitle">Admin Portal</p>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const IconComponent = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                onClick={() => handleItemClick(item.id)}
              >
                <IconComponent size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="nav-link nav-logout"
            onClick={onLogout}
          >
            <LogoutIcon size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

