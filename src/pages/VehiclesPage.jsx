import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';

const VEHICLE_TYPES = ['Bus', 'Mini Bus', 'Van', 'Car'];

const EMPTY_FORM = {
  vehicleNumber: '',
  vehicleType: 'Bus',
  capacity: '',
  status: 'Available',
};

function VehiclesPage({ vehicles, setVehicles, allocations }) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isVehicleInActiveAllocation = (vehicleId) =>
    allocations.some((a) => a.vehicleId === vehicleId && a.status === 'Allocated');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const cleanNumber = formData.vehicleNumber.trim().toUpperCase();
    const numericCapacity = Number(formData.capacity);

    if (!cleanNumber) {
      setError('Vehicle Number is required.');
      return;
    }

    if (!Number.isInteger(numericCapacity) || numericCapacity <= 0) {
      setError('Capacity must be a valid positive whole number.');
      return;
    }

    const duplicate = vehicles.some(
      (v) => v.vehicleNumber.toUpperCase() === cleanNumber && v.id !== editingId
    );
    if (duplicate) {
      setError(`Vehicle number "${cleanNumber}" already exists.`);
      return;
    }

    if (editingId) {
      if (isVehicleInActiveAllocation(editingId) && formData.status === 'Available') {
        setError('This vehicle is currently assigned to an active allocation. Complete the allocation first.');
        return;
      }

      setVehicles((prev) =>
        prev.map((v) =>
          v.id === editingId
            ? {
                ...v,
                vehicleNumber: cleanNumber,
                vehicleType: formData.vehicleType,
                capacity: numericCapacity,
                status: formData.status,
              }
            : v
        )
      );
      setSuccess(`Vehicle ${cleanNumber} updated successfully.`);
      resetForm();
    } else {
      const newVehicle = {
        id: `veh-${Date.now()}`,
        vehicleNumber: cleanNumber,
        vehicleType: formData.vehicleType,
        capacity: numericCapacity,
        status: formData.status,
      };
      setVehicles((prev) => [newVehicle, ...prev]);
      setSuccess(`Vehicle ${cleanNumber} added successfully.`);
      resetForm();
    }
  };

  const handleEdit = (vehicle) => {
    setError('');
    setSuccess('');
    setEditingId(vehicle.id);
    setFormData({
      vehicleNumber: vehicle.vehicleNumber,
      vehicleType: vehicle.vehicleType,
      capacity: String(vehicle.capacity),
      status: vehicle.status,
    });
  };

  const handleDelete = (vehicle) => {
    setError('');
    setSuccess('');

    if (isVehicleInActiveAllocation(vehicle.id)) {
      setError(`Cannot delete ${vehicle.vehicleNumber} because it is currently assigned to an active allocation.`);
      return;
    }

    setVehicles((prev) => prev.filter((v) => v.id !== vehicle.id));
    if (editingId === vehicle.id) {
      resetForm();
    }
    setSuccess(`Vehicle ${vehicle.vehicleNumber} deleted.`);
  };

  const handleToggleAvailability = (vehicle) => {
    setError('');
    setSuccess('');

    if (vehicle.status === 'Allocated' && isVehicleInActiveAllocation(vehicle.id)) {
      setError(`Cannot mark ${vehicle.vehicleNumber} Available while it is assigned to an active allocation.`);
      return;
    }

    const nextStatus = vehicle.status === 'Available' ? 'Allocated' : 'Available';
    setVehicles((prev) =>
      prev.map((v) => (v.id === vehicle.id ? { ...v, status: nextStatus } : v))
    );
    setSuccess(`Vehicle ${vehicle.vehicleNumber} status changed to ${nextStatus}.`);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Vehicles Management</h1>
        <p>Add, edit, remove, and update availability status of fleet vehicles</p>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {success && <div className="alert alert-success" role="status">{success}</div>}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            {editingId ? 'Edit Vehicle' : 'Add New Vehicle'}
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="vehicleNumber">Vehicle Number</label>
              <input
                id="vehicleNumber"
                name="vehicleNumber"
                type="text"
                className="form-control"
                placeholder="e.g. DL-01-BS-1025"
                value={formData.vehicleNumber}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="vehicleType">Vehicle Type</label>
              <select
                id="vehicleType"
                name="vehicleType"
                className="form-control"
                value={formData.vehicleType}
                onChange={handleChange}
              >
                {VEHICLE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="capacity">Seating Capacity</label>
              <input
                id="capacity"
                name="capacity"
                type="number"
                min="1"
                className="form-control"
                placeholder="e.g. 20"
                value={formData.capacity}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="vehicleStatus">Availability Status</label>
              <select
                id="vehicleStatus"
                name="status"
                className="form-control"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Available">Available</option>
                <option value="Allocated">Allocated</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Vehicle' : 'Add Vehicle'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">All Vehicles ({vehicles.length})</h2>
        </div>

        {vehicles.length === 0 ? (
          <div className="empty-state">
            No vehicles available in the system. Add a vehicle using the form above.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle Number</th>
                  <th>Vehicle Type</th>
                  <th>Capacity</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((vehicle) => (
                  <tr key={vehicle.id}>
                    <td><strong>{vehicle.vehicleNumber}</strong></td>
                    <td>{vehicle.vehicleType}</td>
                    <td>{vehicle.capacity} seats</td>
                    <td>
                      <StatusBadge status={vehicle.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => handleToggleAvailability(vehicle)}
                        >
                          {vehicle.status === 'Available' ? 'Mark Allocated' : 'Make Available'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleEdit(vehicle)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(vehicle)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default VehiclesPage;

