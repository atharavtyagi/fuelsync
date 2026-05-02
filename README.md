<div align="center">
  <img src="https://img.shields.io/badge/Status-Active-success.svg" alt="Status Active">
  <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License MIT">
  <img src="https://img.shields.io/badge/Version-1.0.0-orange.svg" alt="Version 1.0.0">

  <h1>⛽ FuelSync</h1>
  <p><strong>A Modern, Comprehensive Fuel Station & Customer Loyalty Management Platform</strong></p>
</div>

---

## 📖 About The Project

**FuelSync** is a full-stack MERN application engineered to bridge the gap between fuel station administrators and their customers. By integrating a sophisticated analytics dashboard with a rewarding customer loyalty system, FuelSync empowers station owners to make data-driven decisions while keeping customers engaged and returning.

This platform offers dedicated, role-based dashboards to ensure both administrators and end-users have access to exactly what they need, wrapped in a beautiful, responsive, and intuitive interface.

---

## ✨ Key Features

### 👨‍💼 For Administrators
*   **Comprehensive Analytics Dashboard**: Visualize station performance, transaction volume, and user growth using interactive Recharts-powered graphs.
*   **Dynamic Price Management**: Real-time updates to fuel prices (`Configuration` page).
*   **Promotion & Loyalty Management**: Create targeted promotional campaigns, adjust tier multipliers, and oversee point redemptions.
*   **Customer Insights**: View the entire customer base, monitor user feedback, and manage station operations seamlessly.
*   **Secure Role-Based Access**: Specialized routing and data access exclusive to administrators.

### 🧑‍🤝‍🧑 For Customers
*   **Personalized Dashboard**: Track current points, membership tier, and recent fueling activities.
*   **Loyalty & Rewards**: Earn points with every transaction and redeem them for attractive rewards seamlessly.
*   **Transaction History**: Maintain complete transparency with an easily accessible, filterable transaction ledger.
*   **Station Feedback**: Provide direct feedback regarding station services, ensuring owners hear their customers.

---

## 🛠️ Technology Stack

FuelSync leverages the **MERN** stack alongside modern tooling to ensure high performance, security, and a beautiful UI.

**Frontend (Client)**
*   **Core**: React 18
*   **Build Tool**: Vite (Lightning fast HMR & optimized builds)
*   **Styling**: Tailwind CSS, `clsx`, `tailwind-merge`
*   **Routing**: React Router DOM (v6)
*   **State Management**: React Context API
*   **Visuals & Animations**: Framer Motion, Recharts, Lucide React
*   **HTTP Client**: Axios
*   **PWA**: Vite PWA Plugin for progressive web app capabilities

**Backend (Server)**
*   **Runtime**: Node.js
*   **Framework**: Express.js
*   **Database**: MongoDB & Mongoose ODM
*   **Authentication**: JSON Web Tokens (JWT) & bcrypt.js
*   **Communications**: Nodemailer
*   **Middleware**: CORS, dotenv

---

## 📂 Project Structure

```text
FuelSync/
├── backend/                  # Server-side code (Node.js/Express)
│   ├── controllers/          # Business logic for all routes
│   ├── middleware/           # Auth and error handling middleware
│   ├── models/               # Mongoose schemas (User, Transaction, etc.)
│   ├── routes/               # API route definitions
│   ├── utils/                # Helper functions (Emails, tokens)
│   └── server.js             # Main server entry point
│
└── frontend/                 # Client-side code (React/Vite)
    ├── src/
    │   ├── components/       # Reusable UI widgets and layout elements
    │   ├── context/          # Global state (AuthContext, SearchContext)
    │   ├── pages/            # Page-level components (Dashboards, Auth)
    │   ├── App.jsx           # Core application router
    │   └── main.jsx          # React DOM mounting
    ├── package.json          # Frontend dependencies
    └── vite.config.js        # Vite configuration
```

---

## 🚀 Getting Started

Follow these instructions to set up the project locally on your machine.

### Prerequisites

*   **Node.js** (v18+ recommended)
*   **MongoDB** (Local instance or MongoDB Atlas cluster)
*   **Git**

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/fuelsync.git
   cd fuelsync
   ```

2. **Setup the Backend:**
   ```bash
   cd backend
   npm install
   ```
   *Create a `.env` file in the `backend` directory and add the following variables:*
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_super_secret_jwt_key
   # Add your email configuration for Nodemailer if required
   EMAIL_USER=your_email@example.com
   EMAIL_PASS=your_email_password
   ```

3. **Setup the Frontend:**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start the Backend Server:**
   ```bash
   # From the backend directory
   npm run dev
   ```
   *The server will typically start on `http://localhost:5000`*

2. **Start the Frontend Development Server:**
   ```bash
   # From the frontend directory
   npm run dev
   ```
   *The client will be available at `http://localhost:5173` (or port specified by Vite)*

---

## 🔒 Security & Architecture

*   **Authentication**: Implemented via secure HTTP headers carrying JWTs. Passwords are salted and hashed using `bcryptjs` before database insertion.
*   **Authorization**: `ProtectedRoute.jsx` wraps sensitive frontend routes, validating both the presence of a token and the user's role (`admin` vs `customer`).
*   **RESTful API**: Clean, standard-compliant API routes grouped rationally (`/api/auth`, `/api/transactions`, `/api/admin`, etc.).

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! 
Feel free to check the [issues page](https://github.com/your-username/fuelsync/issues) if you want to contribute.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<div align="center">
  <p>Crafted with ❤️ for modern fuel station management.</p>
</div>
