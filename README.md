# BillWave — POS & Billing App

A production-ready **MERN Stack** Point of Sale & Billing web application with **WhatsApp invoice integration** and a secure **Admin Dashboard**.

---

## 🚀 Features

| Feature | Details |
|---|---|
| **Secure Admin Login** | JWT-based auth with bcrypt password hashing |
| **Product Inventory** | Add, edit, delete products with name, price, quantity |
| **Live POS Interface** | Fast cart management with real-time grand total |
| **WhatsApp Invoice** | One-click invoice sent via WhatsApp Click-to-Chat |
| **Admin Dashboard** | Stats cards, grid/list view toggle, stock badges |
| **Auto Stock Deduction** | Quantity auto-decrements after each sale |

---

## 🏗️ Project Structure

```
billing-app/
├── client/          # React + Vite + Tailwind CSS
│   └── src/
│       ├── components/  (Navbar, ProtectedRoute, AdminProductModal)
│       ├── context/     (AuthContext)
│       ├── pages/       (BillingPOS, AdminLogin, AdminDashboard)
│       └── services/    (api.js - Axios with interceptors)
└── server/          # Node.js + Express + MongoDB
    ├── models/      (Admin, Product, Bill)
    ├── routes/      (authRoutes, productRoutes, billRoutes)
    ├── middleware/  (authMiddleware - JWT protect)
    └── server.js
```

---

## ⚙️ Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) (local) **or** [MongoDB Atlas](https://www.mongodb.com/atlas) (cloud)

### 1. Configure Environment
Edit `server/.env`:
```env
MONGO_URI=mongodb://localhost:27017/billing-app
JWT_SECRET=change-this-to-a-long-random-string
PORT=5000
CLIENT_URL=http://localhost:5173
```

### 2. Install Dependencies
```bash
# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 3. Start Development Servers

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```

### 4. Access the App
| URL | Description |
|---|---|
| `http://localhost:5173` | POS Billing Screen |
| `http://localhost:5173/admin/login` | Admin Login |
| `http://localhost:5173/admin/dashboard` | Admin Dashboard |
| `http://localhost:5000/api/health` | API Health Check |

---

## 🔐 Default Admin Credentials

> The default admin is **auto-seeded** on first server start.

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `admin123` |

> ⚠️ **Change this password immediately in production!**

---

## 📱 WhatsApp Invoice Flow

1. Add products to cart in POS screen
2. Click **Proceed to Checkout**
3. Enter customer name & WhatsApp number (10 digits)
4. Click **Complete & Send Bill**
5. Browser opens WhatsApp with a pre-formatted invoice

---

## 🌐 API Endpoints

### Auth
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | — | Admin login |
| GET | `/api/auth/me` | ✅ | Get current admin |

### Products
| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/products` | — | Get all products |
| POST | `/api/products` | ✅ Admin | Add product |
| PUT | `/api/products/:id` | ✅ Admin | Update product |
| DELETE | `/api/products/:id` | ✅ Admin | Delete product |

### Bills
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/bills` | — | Create bill / complete sale |
| GET | `/api/bills` | ✅ Admin | Get all bills |

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS v4, React Router v6, Axios, Lucide React, React Hot Toast
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, bcryptjs, jsonwebtoken, cors, dotenv
