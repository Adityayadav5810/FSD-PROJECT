import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import { generateNextAllocationId } from '../utils/storage';

function AllocationsPage({
  requests,
  setRequests,
  vehicles,
  setVehicles,
  drivers,
  setDrivers,
  allocations,
  setAllocations,
}) {
  const [selectedRequestId, setSelectedRequestId] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const pendingRequests = requests.filter((r) => r.status === 'Pending');
  const availableVehicles = vehicles.filter((v) => v.status === 'Available');
  const availableDrivers = drivers.filter((d) => d.status === 'Available');

  const selectedRequest = requests.find((r) => r.id === selectedRequestId);
  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);

  const handleAllocate = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedRequestId || !selectedVehicleId || !selectedDriverId) {
      setError('Please select a pending request, an available vehicle, and an available driver.');
      return;
    }

    const request = requests.find((r) => r.id === selectedRequestId);
    const vehicle = vehicles.find((v) => v.id === selectedVehicleId);
    const driver = drivers.find((d) => d.id === selectedDriverId);

    if (!request || request.status !== 'Pending') {
      setError('Invalid request selected. Only Pending requests can be allocated.');
      return;
    }

    const vehicleAlreadyAllocated = allocations.some(
      (a) => a.vehicleId === vehicle?.id && a.status === 'Allocated'
    );
    if (!vehicle || vehicle.status !== 'Available' || vehicleAlreadyAllocated) {
      setError('Selected vehicle is unavailable or already allocated to another trip.');
      return;
    }

    const driverAlreadyAllocated = allocations.some(
      (a) => a.driverId === driver?.id && a.status === 'Allocated'
    );
    if (!driver || driver.status !== 'Available' || driverAlreadyAllocated) {
      setError('Selected driver is unavailable or already allocated to another trip.');
      return;
    }

    if (Number(vehicle.capacity) < Number(request.passengers)) {
      setError(
        `Invalid allocation: ${vehicle.vehicleNumber} (${vehicle.vehicleType}) has capacity ${vehicle.capacity}, which is less than the ${request.passengers} passengers requested.`
      );
      return;
    }

    const newAllocationId = generateNextAllocationId(allocations);
    const today = new Date().toISOString().slice(0, 10);

    const newAllocation = {
      id: newAllocationId,
      requestId: request.id,
      requesterName: request.requesterName,
      pickupLocation: request.pickupLocation,
      destination: request.destination,
      travelDate: request.travelDate,
      passengers: request.passengers,
      vehicleId: vehicle.id,
      vehicleNumber: vehicle.vehicleNumber,
      vehicleType: vehicle.vehicleType,
      driverId: driver.id,
      driverName: driver.name,
      status: 'Allocated',
      allocatedAt: today,
    };

    setAllocations((prev) => [newAllocation, ...prev]);

    setVehicles((prev) =>
      prev.map((v) => (v.id === vehicle.id ? { ...v, status: 'Allocated' } : v))
    );

    setDrivers((prev) =>
      prev.map((d) => (d.id === driver.id ? { ...d, status: 'Allocated' } : d))
    );

    setRequests((prev) =>
      prev.map((r) => (r.id === request.id ? { ...r, status: 'Allocated' } : r))
    );

    setSuccess(
      `Allocation ${newAllocationId} confirmed: ${vehicle.vehicleNumber} & ${driver.name} assigned to ${request.id}.`
    );
    setSelectedRequestId('');
    setSelectedVehicleId('');
    setSelectedDriverId('');
  };

  const handleCompleteAllocation = (allocation) => {
    setError('');
    setSuccess('');

    setAllocations((prev) =>
      prev.map((a) =>
        a.id === allocation.id ? { ...a, status: 'Completed' } : a
      )
    );

    setVehicles((prev) =>
      prev.map((v) =>
        v.id === allocation.vehicleId ? { ...v, status: 'Available' } : v
      )
    );

    setDrivers((prev) =>
      prev.map((d) =>
        d.id === allocation.driverId ? { ...d, status: 'Available' } : d
      )
    );

    setRequests((prev) =>
      prev.map((r) =>
        r.id === allocation.requestId ? { ...r, status: 'Completed' } : r
      )
    );

    setSuccess(
      `Allocation ${allocation.id} marked Completed. Vehicle and driver are now available again.`
    );
  };

  return (
    <div>
      <div className="page-header">
        <h1>Transport Allocation</h1>
        <p>Assign available vehicles and drivers to pending transport requests</p>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {success && <div className="alert alert-success" role="status">{success}</div>}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Create New Allocation</h2>
        </div>

        <form onSubmit={handleAllocate}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="selectRequest">Pending Transport Request</label>
              <select
                id="selectRequest"
                className="form-control"
                value={selectedRequestId}
                onChange={(e) => setSelectedRequestId(e.target.value)}
              >
                <option value="">-- Select Pending Request --</option>
                {pendingRequests.map((req) => (
                  <option key={req.id} value={req.id}>
                    {req.id} | {req.requesterName} ({req.passengers} passengers, {req.travelDate})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="selectVehicle">Available Vehicle</label>
              <select
                id="selectVehicle"
                className="form-control"
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
              >
                <option value="">-- Select Available Vehicle --</option>
                {availableVehicles.map((veh) => (
                  <option key={veh.id} value={veh.id}>
                    {veh.vehicleNumber} — {veh.vehicleType} (Capacity: {veh.capacity})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="selectDriver">Available Driver</label>
              <select
                id="selectDriver"
                className="form-control"
                value={selectedDriverId}
                onChange={(e) => setSelectedDriverId(e.target.value)}
              >
                <option value="">-- Select Available Driver --</option>
                {availableDrivers.map((drv) => (
                  <option key={drv.id} value={drv.id}>
                    {drv.name} ({drv.phone})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedRequest && (
            <div className="allocation-preview">
              <span><strong>Route:</strong> {selectedRequest.pickupLocation} &rarr; {selectedRequest.destination}</span>
              <span><strong>Travel Date:</strong> {selectedRequest.travelDate}</span>
              <span><strong>Passengers Required:</strong> {selectedRequest.passengers}</span>
              {selectedVehicle && (
                <span>
                  <strong>Selected Capacity:</strong> {selectedVehicle.capacity} seats{' '}
                  {selectedVehicle.capacity >= selectedRequest.passengers ? '(Sufficient)' : '(Insufficient!)'}
                </span>
              )}
            </div>
          )}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Allocate Vehicle &amp; Driver
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Allocation History ({allocations.length})</h2>
        </div>

        {allocations.length === 0 ? (
          <div className="empty-state">
            No allocations have been created yet.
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
                  <th>Passengers</th>
                  <th>Vehicle</th>
                  <th>Driver</th>
                  <th>Travel Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((item) => {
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
                      <td>{item.passengers}</td>
                      <td>{vehicleLabel}</td>
                      <td>{driverLabel}</td>
                      <td>{item.travelDate}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        {item.status === 'Allocated' ? (
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => handleCompleteAllocation(item)}
                          >
                            Mark Completed
                          </button>
                        ) : (
                          <span style={{ color: '#64748b', fontSize: '0.84rem' }}>
                            Completed
                          </span>
                        )}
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

export default AllocationsPage;

