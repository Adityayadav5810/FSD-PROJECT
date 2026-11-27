import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import { generateNextRequestId } from '../utils/storage';

const EMPTY_FORM = {
  requesterName: '',
  pickupLocation: '',
  destination: '',
  travelDate: '',
  passengers: '',
  status: 'Pending',
};

function RequestsPage({
  requests,
  setRequests,
  allocations,
  setAllocations,
  setVehicles,
  setDrivers,
}) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
  };

  const completeLinkedAllocation = (requestId) => {
    const activeAllocation = allocations.find(
      (a) => a.requestId === requestId && a.status === 'Allocated'
    );
    if (!activeAllocation) return;

    setAllocations((prev) =>
      prev.map((a) =>
        a.id === activeAllocation.id ? { ...a, status: 'Completed' } : a
      )
    );
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === activeAllocation.vehicleId ? { ...v, status: 'Available' } : v
      )
    );
    setDrivers((prev) =>
      prev.map((d) =>
        d.id === activeAllocation.driverId ? { ...d, status: 'Available' } : d
      )
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const requesterName = formData.requesterName.trim();
    const pickupLocation = formData.pickupLocation.trim();
    const destination = formData.destination.trim();
    const travelDate = formData.travelDate;
    const passengerCount = Number(formData.passengers);

    if (!requesterName || !pickupLocation || !destination || !travelDate) {
      setError('Please fill in all required request fields.');
      return;
    }

    if (!Number.isInteger(passengerCount) || passengerCount <= 0) {
      setError('Number of Passengers must be a positive whole number.');
      return;
    }

    if (editingId) {
      const existingReq = requests.find((r) => r.id === editingId);
      if (
        existingReq &&
        existingReq.status !== 'Allocated' &&
        formData.status === 'Allocated'
      ) {
        setError('To set a request to Allocated, please assign a vehicle and driver on the Allocations page.');
        return;
      }

      if (
        existingReq &&
        existingReq.status === 'Allocated' &&
        formData.status === 'Pending'
      ) {
        setError('This request has an active allocation. Complete it on the Allocations page instead of reverting to Pending.');
        return;
      }

      if (
        existingReq &&
        existingReq.status === 'Allocated' &&
        formData.status === 'Completed'
      ) {
        completeLinkedAllocation(editingId);
      }

      setRequests((prev) =>
        prev.map((r) =>
          r.id === editingId
            ? {
                ...r,
                requesterName,
                pickupLocation,
                destination,
                travelDate,
                passengers: passengerCount,
                status: formData.status,
              }
            : r
        )
      );
      setSuccess(`Request ${editingId} updated successfully.`);
      resetForm();
    } else {
      const nextId = generateNextRequestId(requests);
      const newRequest = {
        id: nextId,
        requesterName,
        pickupLocation,
        destination,
        travelDate,
        passengers: passengerCount,
        status: 'Pending',
      };
      setRequests((prev) => [newRequest, ...prev]);
      setSuccess(`Request ${nextId} created successfully.`);
      resetForm();
    }
  };

  const handleEdit = (req) => {
    setError('');
    setSuccess('');
    setEditingId(req.id);
    setFormData({
      requesterName: req.requesterName,
      pickupLocation: req.pickupLocation,
      destination: req.destination,
      travelDate: req.travelDate,
      passengers: String(req.passengers),
      status: req.status,
    });
  };

  const handleDelete = (req) => {
    setError('');
    setSuccess('');

    const hasActiveAlloc = allocations.some(
      (a) => a.requestId === req.id && a.status === 'Allocated'
    );
    if (hasActiveAlloc) {
      setError(`Cannot delete ${req.id} while it has an active allocation. Complete the allocation first.`);
      return;
    }

    setRequests((prev) => prev.filter((r) => r.id !== req.id));
    if (editingId === req.id) {
      resetForm();
    }
    setSuccess(`Request ${req.id} deleted.`);
  };

  const handleMarkCompleted = (req) => {
    setError('');
    setSuccess('');
    completeLinkedAllocation(req.id);
    setRequests((prev) =>
      prev.map((r) => (r.id === req.id ? { ...r, status: 'Completed' } : r))
    );
    setSuccess(`Request ${req.id} marked as Completed.`);
  };

  const filteredRequests =
    statusFilter === 'All'
      ? requests
      : requests.filter((r) => r.status === statusFilter);

  return (
    <div>
      <div className="page-header">
        <h1>Transport Requests</h1>
        <p>Create and manage departmental or student transport requests</p>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {success && <div className="alert alert-success" role="status">{success}</div>}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            {editingId ? `Edit Request (${editingId})` : 'Add Transport Request'}
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="requesterName">Requester Name</label>
              <input
                id="requesterName"
                name="requesterName"
                type="text"
                className="form-control"
                placeholder="e.g. CSE Department"
                value={formData.requesterName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="pickupLocation">Pickup Location</label>
              <input
                id="pickupLocation"
                name="pickupLocation"
                type="text"
                className="form-control"
                placeholder="e.g. Main Campus Gate"
                value={formData.pickupLocation}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="destination">Destination</label>
              <input
                id="destination"
                name="destination"
                type="text"
                className="form-control"
                placeholder="e.g. Railway Station"
                value={formData.destination}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="travelDate">Travel Date</label>
              <input
                id="travelDate"
                name="travelDate"
                type="date"
                className="form-control"
                value={formData.travelDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="passengers">Number of Passengers</label>
              <input
                id="passengers"
                name="passengers"
                type="number"
                min="1"
                className="form-control"
                placeholder="e.g. 15"
                value={formData.passengers}
                onChange={handleChange}
              />
            </div>

            {editingId && (
              <div className="form-group">
                <label htmlFor="requestStatus">Request Status</label>
                <select
                  id="requestStatus"
                  name="status"
                  className="form-control"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Pending">Pending</option>
                  <option value="Allocated">Allocated</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Request' : 'Submit Request'}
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
          <h2 className="card-title">All Requests ({filteredRequests.length})</h2>
          <div className="filter-tabs">
            {['All', 'Pending', 'Allocated', 'Completed'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`filter-tab ${statusFilter === tab ? 'filter-tab-active' : ''}`}
                onClick={() => setStatusFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {filteredRequests.length === 0 ? (
          <div className="empty-state">
            No transport requests found for this filter.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Requester</th>
                  <th>Pickup</th>
                  <th>Destination</th>
                  <th>Travel Date</th>
                  <th>Passengers</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((req) => (
                  <tr key={req.id}>
                    <td><strong>{req.id}</strong></td>
                    <td>{req.requesterName}</td>
                    <td>{req.pickupLocation}</td>
                    <td>{req.destination}</td>
                    <td>{req.travelDate}</td>
                    <td>{req.passengers}</td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        {req.status !== 'Completed' && (
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => handleMarkCompleted(req)}
                          >
                            Complete
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleEdit(req)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(req)}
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

export default RequestsPage;

