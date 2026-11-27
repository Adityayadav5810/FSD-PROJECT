// LocalStorage keys used across the application
export const STORAGE_KEYS = {
  AUTH: 'tas_is_logged_in',
  VEHICLES: 'tas_vehicles',
  DRIVERS: 'tas_drivers',
  REQUESTS: 'tas_requests',
  ALLOCATIONS: 'tas_allocations',
};

// Initial sample data loaded only on first visit (when LocalStorage has no saved key)
export const INITIAL_VEHICLES = [
  {
    id: 'veh-1',
    vehicleNumber: 'DL-01-BS-1001',
    vehicleType: 'Bus',
    capacity: 40,
    status: 'Available',
  },
  {
    id: 'veh-2',
    vehicleNumber: 'DL-01-MB-2045',
    vehicleType: 'Mini Bus',
    capacity: 20,
    status: 'Available',
  },
  {
    id: 'veh-3',
    vehicleNumber: 'DL-01-VN-3092',
    vehicleType: 'Van',
    capacity: 12,
    status: 'Available',
  },
  {
    id: 'veh-4',
    vehicleNumber: 'DL-01-CR-4110',
    vehicleType: 'Car',
    capacity: 4,
    status: 'Available',
  },
  {
    id: 'veh-5',
    vehicleNumber: 'DL-01-CR-4188',
    vehicleType: 'Car',
    capacity: 4,
    status: 'Allocated',
  },
];

export const INITIAL_DRIVERS = [
  {
    id: 'drv-1',
    name: 'Rajesh Kumar',
    phone: '9876543210',
    licenseNumber: 'DL-2019-004512',
    status: 'Available',
  },
  {
    id: 'drv-2',
    name: 'Suresh Verma',
    phone: '9811223344',
    licenseNumber: 'DL-2020-008831',
    status: 'Available',
  },
  {
    id: 'drv-3',
    name: 'Amit Sharma',
    phone: '9822334455',
    licenseNumber: 'DL-2018-003219',
    status: 'Available',
  },
  {
    id: 'drv-4',
    name: 'Vikram Singh',
    phone: '9833445566',
    licenseNumber: 'DL-2021-009145',
    status: 'Allocated',
  },
];

export const INITIAL_REQUESTS = [
  {
    id: 'REQ-1001',
    requesterName: 'Dr. Anita Nair (CSE Dept)',
    pickupLocation: 'Main Campus Gate 1',
    destination: 'Tech Park Auditorium',
    travelDate: '2026-12-02',
    passengers: 28,
    status: 'Pending',
  },
  {
    id: 'REQ-1002',
    requesterName: 'Placement Cell',
    pickupLocation: 'Admin Block',
    destination: 'IGI Airport Terminal 3',
    travelDate: '2026-12-03',
    passengers: 3,
    status: 'Allocated',
  },
  {
    id: 'REQ-1003',
    requesterName: 'Sports Committee',
    pickupLocation: 'University Hostel',
    destination: 'National Stadium',
    travelDate: '2026-12-05',
    passengers: 10,
    status: 'Pending',
  },
  {
    id: 'REQ-1004',
    requesterName: 'Prof. R. K. Gupta',
    pickupLocation: 'Faculty Residence',
    destination: 'Convention Center',
    travelDate: '2026-11-24',
    passengers: 4,
    status: 'Completed',
  },
];

export const INITIAL_ALLOCATIONS = [
  {
    id: 'ALC-101',
    requestId: 'REQ-1002',
    requesterName: 'Placement Cell',
    pickupLocation: 'Admin Block',
    destination: 'IGI Airport Terminal 3',
    travelDate: '2026-12-03',
    passengers: 3,
    vehicleId: 'veh-5',
    vehicleNumber: 'DL-01-CR-4188',
    vehicleType: 'Car',
    driverId: 'drv-4',
    driverName: 'Vikram Singh',
    status: 'Allocated',
    allocatedAt: '2026-11-27',
  },
  {
    id: 'ALC-100',
    requestId: 'REQ-1004',
    requesterName: 'Prof. R. K. Gupta',
    pickupLocation: 'Faculty Residence',
    destination: 'Convention Center',
    travelDate: '2026-11-24',
    passengers: 4,
    vehicleId: 'veh-4',
    vehicleNumber: 'DL-01-CR-4110',
    vehicleType: 'Car',
    driverId: 'drv-3',
    driverName: 'Amit Sharma',
    status: 'Completed',
    allocatedAt: '2026-11-23',
  },
];

/**
 * Loads array/object data from LocalStorage.
 * Seeds initial sample data only if the key does not exist yet.
 */
export function loadFromStorage(key, initialValue) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      localStorage.setItem(key, JSON.stringify(initialValue));
      return initialValue;
    }
    const parsed = JSON.parse(raw);
    return parsed ?? initialValue;
  } catch {
    return initialValue;
  }
}

/**
 * Saves data safely to LocalStorage.
 */
export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

/**
 * Generates the next sequential Request ID (e.g., REQ-1005).
 */
export function generateNextRequestId(requests) {
  let maxNumber = 1000;
  requests.forEach((req) => {
    const match = String(req.id).match(/^REQ-(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  });
  return `REQ-${maxNumber + 1}`;
}

/**
 * Generates the next sequential Allocation ID (e.g., ALC-102).
 */
export function generateNextAllocationId(allocations) {
  let maxNumber = 100;
  allocations.forEach((alloc) => {
    const match = String(alloc.id).match(/^ALC-(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  });
  return `ALC-${maxNumber + 1}`;
}

