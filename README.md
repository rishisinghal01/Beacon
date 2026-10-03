<div align="center">
  <h1>🚀 Beacon (FlagForge)</h1>
  <p><b>A modern, highly scalable Feature Flagging & Rollout Management System with Real-Time Propagation.</b></p>
  
  <p>
    <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express.js-404D59?style=for-the-badge" alt="Express.js" />
    <img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Redux-593D88?style=for-the-badge&logo=redux&logoColor=white" alt="Redux Toolkit" />
  </p>
</div>

<br/>

## 📖 Overview

**Beacon** is a developer-first platform designed to decouple code deployment from feature release. It enables engineering teams to push code to production safely and turn features on/off instantly without ever needing to redeploy or restart the servers.

Instead of relying on rigid configuration files, Beacon provides a dynamic evaluation engine with **real-time Server-Sent Events (SSE)**. You can target specific user segments, perform A/B testing, and conduct gradual percentage rollouts seamlessly.

This repository serves as a mono-repo that contains **both** the Beacon Platform (API & Admin Dashboard) and a fully functional Demo Application (Drivio) to showcase the power of feature flags.

---

## 🏗️ Project Structure

The repository is structured to provide an end-to-end demonstration of the Beacon platform:

1. **Backend (`/backend`)**: The core Feature Flag Management API built with Express and MongoDB. It handles flag evaluation, user authentication, environments, projects, and the real-time SSE stream.
2. **Frontend (`/frontend`)**: A unified Next.js 16 App Router application serving two main purposes:
   - **Beacon Admin Panel:** (`/admin-panel`) The control center for developers to create, toggle, and manage flags.
   - **Drivio Demo App:** (`/user`, `/partner`) A comprehensive ride-sharing application (similar to Uber/Ola) that consumes Beacon's API to demonstrate real-time feature flag capabilities (pricing changes, UI updates, etc.).

---

## ✨ Key Features

- 🚩 **Real-time Feature Toggling**: Instantly enable or kill features across your application without reloading the page, powered by SSE.
- 🎯 **Advanced User Targeting & Segments**: Serve features to specific segments (e.g., Internal Beta Testers, Premium Users).
- 🎲 **Gradual Rollouts**: Safely ramp up feature releases using deterministic percentage hashing (e.g., release to 5% of traffic).
- 🔐 **Robust Authentication**: Secure JWT & Refresh Token rotation mechanism built-in.
- 🎨 **Beautiful Developer Dashboard**: A modern, premium UI for managing your flags, built with Next.js and Tailwind CSS.
- 📝 **Audit Logging**: Comprehensive tracking of all configuration changes (coming soon).
- ⚡ **High Performance**: Designed to minimize latency in flag evaluation.

---

## 🛠️ Technology Stack

**Frontend**
- Next.js 16 (App Router)
- React 19
- Tailwind CSS v4
- Framer Motion (Animations)
- Redux Toolkit (State Management)
- Socket.io Client & ZegoCloud (For the ride-sharing demo mechanics)
- React-Leaflet (Maps)

**Backend**
- Node.js (v18+)
- Express.js
- MongoDB (Mongoose ODM)
- JWT Authentication
- Server-Sent Events (SSE) Engine
- Vitest (Unit Testing)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB running locally or a MongoDB Atlas URI

### 1. Clone the repository
```bash
git clone https://github.com/rishisinghal01/Beacon.git
cd Beacon
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Configure environment variables by copying the example file:
```bash
cp ../.env.example .env
```
*(Make sure to update `.env` with your MongoDB URI if not running locally).*

Start the backend API server:
```bash
npm run dev
```
*The backend server runs on `http://localhost:3000` by default.*

### 3. Frontend Setup
In a new terminal window:
```bash
cd frontend
npm install
```
Start the Next.js frontend development server:
```bash
npm run dev
```
*The frontend server runs on `http://localhost:3001`.*

---

## 🎮 Interactive Feature Flags Demo (Drivio)

The included **Drivio** demo application contains predefined hooks for feature flags. You can test these by creating the following flag keys in the **Beacon Admin Dashboard** (`/admin-panel`):

| Flag Key | Location | What happens when toggled ON |
| :--- | :--- | :--- |
| `surge-pricing` | User Booking Page | Automatically increases estimated fare by 1.5x and shows a "⚡ Surge" badge. |
| `ai-matchmaking` | Driver Recommendation | Adds a premium "✦ AI PREDICTIVE MATCH" badge to the top driver option. |
| `new-partner-ui` | Partner Dashboard | Instantly switches the driver's bottom control sheet to a sleek Dark Mode theme. |
| `enable-bike-rides` | Vehicle Selection | Dynamically shows/hides the "Bike" option globally without code deployment. |
| `enable-cargo-rides`| Vehicle Selection | Dynamically shows/hides the "Truck/Loading" options. |

*(To see the real-time effect, keep the Drivio booking page open in one window and toggle the flag in the Admin Dashboard in another!)*

---

## 📡 Architecture Overview

```mermaid
graph TD
    A[Client App / Next.js Demo] -->|SSE Connection| B(Beacon API / Node.js)
    B --> C{Evaluation Engine}
    B <--> D[(MongoDB)]
    
    E[Admin Dashboard] -->|Updates Flags via REST| B
    B -->|Broadcasts Real-time Updates| A
```

## 🧪 Testing

We use Vitest for backend unit testing to ensure the integrity of core functionalities like Authentication and Flag Evaluation.

```bash
cd backend
npm run test
```

## 📄 License
This project is licensed under the ISC License.
