import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';

const EMPTY_FORM = {
  name: '',
  phone: '',
  licenseNumber: '',
  status: 'Available',
};

function DriversPage({ drivers, setDrivers, allocations }) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isDriverInActiveAllocation = (driverId) =>
    allocations.some((a) => a.driverId === driverId && a.status === 'Allocated');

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

    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.trim();
    const cleanLicense = formData.licenseNumber.trim().toUpperCase();

    if (!cleanName) {
      setError('Driver Name is required.');
      return;
    }

    if (!/^\d{10}$/.test(cleanPhone)) {
      setError('Phone Number must be a valid 10-digit number.');
      return;
    }

    if (!cleanLicense) {
      setError('Driving License Number is required.');
      return;
    }

    const duplicateLicense = drivers.some(
      (d) => d.licenseNumber.toUpperCase() === cleanLicense && d.id !== editingId
    );
    if (duplicateLicense) {
      setError(`Driving License "${cleanLicense}" is already registered.`);
      return;
    }

    if (editingId) {
      if (isDriverInActiveAllocation(editingId) && formData.status === 'Available') {
        setError('This driver is currently assigned to an active allocation. Complete the allocation first.');
        return;
      }

      setDrivers((prev) =>
        prev.map((d) =>
          d.id === editingId
            ? {
                ...d,
                name: cleanName,
                phone: cleanPhone,
                licenseNumber: cleanLicense,
                status: formData.status,
              }
            : d
        )
      );
      setSuccess(`Driver ${cleanName} updated successfully.`);
      resetForm();
    } else {
      const newDriver = {
        id: `drv-${Date.now()}`,
        name: cleanName,
        phone: cleanPhone,
        licenseNumber: cleanLicense,
        status: formData.status,
      };
      setDrivers((prev) => [newDriver, ...prev]);
      setSuccess(`Driver ${cleanName} added successfully.`);
      resetForm();
    }
  };

  const handleEdit = (driver) => {
    setError('');
    setSuccess('');
    setEditingId(driver.id);
    setFormData({
      name: driver.name,
      phone: driver.phone,
      licenseNumber: driver.licenseNumber,
      status: driver.status,
    });
  };

  const handleDelete = (driver) => {
    setError('');
    setSuccess('');

    if (isDriverInActiveAllocation(driver.id)) {
      setError(`Cannot delete ${driver.name} because they are currently assigned to an active allocation.`);
      return;
    }

    setDrivers((prev) => prev.filter((d) => d.id !== driver.id));
    if (editingId === driver.id) {
      resetForm();
    }
    setSuccess(`Driver ${driver.name} deleted.`);
  };

  const handleToggleAvailability = (driver) => {
    setError('');
    setSuccess('');

    if (driver.status === 'Allocated' && isDriverInActiveAllocation(driver.id)) {
      setError(`Cannot mark ${driver.name} Available while assigned to an active allocation.`);
      return;
    }

    const nextStatus = driver.status === 'Available' ? 'Allocated' : 'Available';
    setDrivers((prev) =>
      prev.map((d) => (d.id === driver.id ? { ...d, status: nextStatus } : d))
    );
    setSuccess(`Driver ${driver.name} status changed to ${nextStatus}.`);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Drivers Management</h1>
        <p>Manage driver profiles, license numbers, and availability status</p>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {success && <div className="alert alert-success" role="status">{success}</div>}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            {editingId ? 'Edit Driver' : 'Add New Driver'}
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="driverName">Driver Name</label>
              <input
                id="driverName"
                name="name"
                type="text"
                className="form-control"
                placeholder="e.g. Mahesh Yadav"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="driverPhone">Phone Number</label>
              <input
                id="driverPhone"
                name="phone"
                type="text"
                className="form-control"
                placeholder="10-digit mobile number"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="licenseNumber">Driving License Number</label>
              <input
                id="licenseNumber"
                name="licenseNumber"
                type="text"
                className="form-control"
                placeholder="e.g. DL-2022-001122"
                value={formData.licenseNumber}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="driverStatus">Availability Status</label>
              <select
                id="driverStatus"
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
              {editingId ? 'Update Driver' : 'Add Driver'}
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
          <h2 className="card-title">All Drivers ({drivers.length})</h2>
        </div>

        {drivers.length === 0 ? (
          <div className="empty-state">
            No drivers found. Add a driver using the form above.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Driver Name</th>
                  <th>Phone Number</th>
                  <th>Driving License</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map((driver) => (
                  <tr key={driver.id}>
                    <td><strong>{driver.name}</strong></td>
                    <td>{driver.phone}</td>
                    <td>{driver.licenseNumber}</td>
                    <td>
                      <StatusBadge status={driver.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => handleToggleAvailability(driver)}
                        >
                          {driver.status === 'Available' ? 'Mark Allocated' : 'Make Available'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleEdit(driver)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(driver)}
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

export default DriversPage;

