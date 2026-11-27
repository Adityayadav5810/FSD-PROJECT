# Transport Allocation System

A clean, beginner-friendly frontend web application built with **React.js (JSX)**, **Vite**, and **standard CSS** for managing campus or organizational transport operations. All records and login sessions are persisted locally in the browser using **LocalStorage**.

## Features

- **Authentication**: Simple admin login/logout with session persistence in `localStorage`.
- **Dashboard Overview**: Displays summary cards (Total Vehicles, Available Vehicles, Total Drivers, Pending Requests, Completed Allocations) and a Recent Allocations table.
- **Vehicles Management**: Add, edit, delete, and toggle availability status for vehicles (`Bus`, `Mini Bus`, `Van`, `Car`) with validation.
- **Drivers Management**: Add, edit, delete, and update availability status for drivers with phone and license validation.
- **Transport Requests**: Create, edit, filter, complete, and delete transport requests with auto-generated Request IDs (`REQ-1001`, etc.).
- **Transport Allocation**:
  - Match pending transport requests with available vehicles and available drivers.
  - Validates vehicle seating capacity against passenger count (`capacity >= passengers`).
  - Prevents double-booking of already allocated vehicles or drivers.
  - Automatically marks assigned vehicles, drivers, and requests as `Allocated`.
  - Marking an allocation as `Completed` releases the vehicle and driver back to `Available`.

## Demo Login Credentials

- **Username:** `admin`
- **Password:** `admin123`

## Tech Stack

- React 19 (JavaScript & JSX)
- Vite
- Plain CSS (`src/index.css`)
- Browser `localStorage` for persistence

## Folder Structure

```text
├── index.html                 # HTML entry point
├── package.json               # Project metadata and scripts
├── vite.config.js             # Vite configuration
├── README.md                  # Project documentation
└── src/
    ├── main.jsx               # React root render
    ├── App.jsx                # Root component, auth gate, state & LocalStorage sync
    ├── index.css              # Application styles (blue & white dashboard theme)
    ├── utils/
    │   └── storage.js         # LocalStorage helpers, initial sample data, ID generators
    ├── components/
    │   ├── Icons.jsx          # Reusable SVG icons
    │   ├── Sidebar.jsx        # Responsive sidebar navigation
    │   └── StatusBadge.jsx    # Color-coded status pills
    └── pages/
        ├── LoginPage.jsx      # Admin login page
        ├── DashboardPage.jsx  # Summary cards and recent allocations
        ├── VehiclesPage.jsx   # Vehicles CRUD & availability
        ├── DriversPage.jsx    # Drivers CRUD & availability
        ├── RequestsPage.jsx   # Transport requests CRUD & status
        └── AllocationsPage.jsx# Vehicle/driver allocation & trip completion
```

## Setup & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the local URL shown in the terminal (usually `http://localhost:5173`) and log in with `admin` / `admin123`.
4. To create a production build:
   ```bash
   npm run build
   ```

