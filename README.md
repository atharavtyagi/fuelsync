<div align="center">
  <img src="https://img.shields.io/badge/Status-Active-success.svg?style=for-the-badge" alt="Status Active">
  <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge" alt="License MIT">
  <img src="https://img.shields.io/badge/Version-1.1.0-orange.svg?style=for-the-badge" alt="Version 1.1.0">

  <h1>⛽ FuelSync</h1>
  <p><strong>A Premium SaaS Fuel Station Analytics, Accountability, & Customer Loyalty Management Platform</strong></p>
</div>

---

## 📖 About The Project

**FuelSync** is an enterprise-grade, full-stack application built using the MERN stack. Designed specifically for modern fuel retail networks, it connects station owners, operators, and customers. The platform couples real-time financial tracking and operator shift statistics with a rewarding customer loyalty system, allowing retail dealers to incentivize customer retention while monitoring nozzle activity and staff accountability.

---

## ✨ Key Features

### 👨‍💼 For Pump Owners & Super Admins
*   **Comprehensive Business Reports & Logs**: A multi-tab dashboard tracking Transactions, operator shifts, customer tiers, and system activity logs. Supports clean client-side CSV downloads and prints isolated sheet reports.
*   **Station Analytics Dashboard**: Comparative trends (Today vs. Yesterday) tracking revenue performance, fuel volumes sold, registered users, and fuel category breakdowns.
*   **Accountability Audit Logs**: Comprehensive logging of user registrations, price alterations, point redemptions, settings updates, and transaction edits, stamped with the client's IP address.
*   **Loyalty Parameters Engine**: Complete control over eligible loyalty fuels, points-per-liter or currency ratio multipliers, double points campaigns, and referral reward thresholds.
*   **Profile Change Request Pipeline**: Secure moderation panel to review and approve customer requests to change contact information before database updates.

### 🧑‍💼 For Staff Operators
*   **Operator Session Shifts**: Automated clock-in/out logs on login/logout, generating records tracking nozzle revenues, logged transactions, and points processed.
*   **High-Security Point-of-Sale Logging**: Direct nozzle sales logging terminal with immediate validation checking.
    *   *15-Minute Edit Restriction*: Corrections allowed only within 15 minutes of logging.
    *   *Active Shift Lock*: Staff cannot edit logs from previous shifts.
    *   *Deletion Block*: Delete privileges are reserved strictly for owners.

### 🧑‍🤝‍🧑 For Customers
*   **Personalized Loyalty Portal**: Membership status tracking (Bronze, Silver, Gold, Platinum status matching points levels).
*   **Tax-Free Monospace Invoices**: Automated Indian-style fuel receipts mapping transactions directly without separate tax/GST/VAT calculations, featuring styled modal visualizers and monospace print popups.
*   **Refer & Earn Pipeline**: Shareable customer invite links. Points are credited automatically only when the referred friend refuels past the station owner's threshold limits (e.g. ₹5,000 spent or 50L filled).

---

## 🛠️ Technology Stack

*   **Frontend**: React 18, Vite, Tailwind CSS, React Router DOM v6, Framer Motion (micro-animations), Recharts (data visualizations), Axios (HTTP requests), Vite PWA (progressive web app capacity).
*   **Backend**: Node.js, Express.js, MongoDB, Mongoose ODM (indexing, validation), Nodemailer, JWT (JSON Web Tokens), bcrypt.js (password hashing).

---

## 📂 Project Structure

```text
fuelsync/
├── backend/
│   ├── config/                 # DB connections & JWT configurations
│   ├── controllers/            # Core logical controllers
│   ├── middleware/             # Role authorization wrappers
│   ├── models/                 # Schemas (User, Pump, Transaction, AuditLog, Invoice, etc.)
│   ├── routes/                 # Express API routing tables
│   ├── utils/                  # Helper utilities (Nodemailer, IP loggers)
│   └── server.js               # Entry point of the Express API server
│
└── frontend/
    ├── src/
    │   ├── api/                # Client API requests connecting to Express
    │   ├── components/         # Reusable widgets (Sidebar, TransactionTable modal, Navbar)
    │   ├── context/            # AuthContext (state for current user & active pump)
    │   ├── pages/              # Dashboards, Configuration, Reports, Profile
    │   ├── App.jsx             # React routing setup and layout assignments
    │   └── index.css           # Premium dark-mode styling and print overrides
```

---

## 🚀 Getting Started

Follow these instructions to set up the project locally on your machine.

### Prerequisites

*   **Node.js** (v18+ recommended)
*   **MongoDB** (Local instance or MongoDB Atlas cluster)

### Installation & Run

1. **Clone the repository:**
   ```bash
   git clone https://github.com/atharavtyagi/fuelsync.git
   cd fuelsync
   ```

2. **Setup and Start the Backend Server:**
   ```bash
   cd backend
   npm install
   ```
   *Create a `.env` file in the `backend` directory and add the following variables:*
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_super_secret_jwt_key
   EMAIL_USER=your_email@example.com
   EMAIL_PASS=your_email_password
   ```
   *Start development server:*
   ```bash
   npm run dev
   ```

3. **Setup and Start the Frontend Client:**
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```
   *The client will be available at `http://localhost:5173`.*

---

## 🔒 Security & Architecture

*   **Audit Logging**: The custom IP utility logs actions to a persistent `AuditLog` collection, ensuring owner oversight.
*   **Token-Based Auth**: Security is maintained via JWT HTTP authorization tokens. Password inputs are encrypted using `bcrypt.js`.
*   **Safeguarded Divisions**: Financial math formulas default safely to prevent `NaN` or `Infinity` divisions when liters generated are zero.
*   **Print Media Styles**: Layout sheets hide sidebars and navigation menus when standard browser printing is invoked, isolating data sheets to fit on page bounds.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<div align="center">
  <p>Crafted with ❤️ for modern fuel station networks.</p>
</div>
