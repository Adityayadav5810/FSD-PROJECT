import React from 'react';
import StatusBadge from '../components/StatusBadge';
import {
  VehicleIcon,
  DriverIcon,
  ClockIcon,
  CheckCircleIcon,
  AllocationIcon,
} from '../components/Icons';

function DashboardPage({ vehicles, drivers, requests, allocations, onNavigate }) {
  const totalVehicles = vehicles.length;
  const availableVehicles = vehicles.filter((v) => v.status === 'Available').length;
  const totalDrivers = drivers.length;
  const pendingRequests = requests.filter((r) => r.status === 'Pending').length;
  const completedAllocations = allocations.filter((a) => a.status === 'Completed').length;

  // Show the 5 most recent allocations
  const recentAllocations = allocations.slice(0, 5);

  const summaryCards = [
    {
      label: 'Total Vehicles',
      value: totalVehicles,
      icon: VehicleIcon,
      iconClass: '',
    },
    {
      label: 'Available Vehicles',
      value: availableVehicles,
      icon: CheckCircleIcon,
      iconClass: 'stat-icon-success',
    },
    {
      label: 'Total Drivers',
      value: totalDrivers,
      icon: DriverIcon,
      iconClass: '',
    },
    {
      label: 'Pending Requests',
      value: pendingRequests,
      icon: ClockIcon,
      iconClass: 'stat-icon-warning',
    },
    {
      label: 'Completed Allocations',
      value: completedAllocations,
      icon: AllocationIcon,
      iconClass: 'stat-icon-success',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard Overview</h1>
        <p>Quick summary of vehicles, drivers, transport requests, and allocations</p>
      </div>

      <div className="stats-grid">
        {summaryCards.map((card) => {
          const IconComponent = card.icon;
          return (
            <div key={card.label} className="stat-card">
              <div>
                <div className="stat-label">{card.label}</div>
                <div className="stat-value">{card.value}</div>
              </div>
              <div className={`stat-icon ${card.iconClass}`}>
                <IconComponent size={22} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Allocations</h2>
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={() => onNavigate('allocations')}
          >
            Manage Allocations
          </button>
        </div>

        {recentAllocations.length === 0 ? (
          <div className="empty-state">
            No allocations recorded yet. Go to Allocations to assign a vehicle and driver to a pending request.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Allocation ID</th>
                  <th>Request ID</th>
                  <th>Requester</th>
                  <th>Route</th>
                  <th>Vehicle</th>
                  <th>Driver</th>
                  <th>Travel Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAllocations.map((item) => {
                  const vehicleObj = vehicles.find((v) => v.id === item.vehicleId);
                  const driverObj = drivers.find((d) => d.id === item.driverId);
                  const vehicleLabel = vehicleObj
                    ? `${vehicleObj.vehicleNumber} (${vehicleObj.vehicleType})`
                    : `${item.vehicleNumber} (${item.vehicleType})`;
                  const driverLabel = driverObj ? driverObj.name : item.driverName;

                  return (
                    <tr key={item.id}>
                      <td><strong>{item.id}</strong></td>
                      <td>{item.requestId}</td>
                      <td>{item.requesterName}</td>
                      <td>{item.pickupLocation} &rarr; {item.destination}</td>
                      <td>{vehicleLabel}</td>
                      <td>{driverLabel}</td>
                      <td>{item.travelDate}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardPage;

