# Modern POS Application

A full-stack Point of Sale system built with the MERN stack (MongoDB, Express, React, Node.js).

## Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** (Local instance or Atlas connection)

## Getting Started

### 1. Backend Setup (Server)

Navigate to the server directory and install dependencies:

```bash
cd server
npm install
```

**Environment Variables:**
Ensure you have a `.env` file in the `server` directory with the following keys (example):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/pos-app
JWT_SECRET=your_jwt_secret
```

**Run the Server:**
You can run the server in development mode (with hot-reloading) or standard mode:

```bash
# Development (recommended)
npm run dev

# Production start
npm start
```
*The server typically runs on http://localhost:5000*

**Seeding Data (Optional):**
To populate the database with initial dummy data:
```bash
npm run seed
```

### 2. Frontend Setup (Client)

Navigate to the client directory and install dependencies:

```bash
cd client
npm install
```

**Run the Client:**
The client uses Vite. Use the following command to start the development server:

```bash
npm run dev
```
*The client typically runs on http://localhost:5173*

## Accessing the App
Open your browser and navigate to the link shown in the client terminal (usually `http://localhost:5173`).

## Troubleshooting

- **Client `npm start` fails:** The client uses Vite, so `npm start` is not defined by default. Use `npm run dev`.
- **Database Connection Error:** Ensure your MongoDB service is running or your `MONGO_URI` is correct.
