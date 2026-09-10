<div align="center">
  <h1>🚀 Beacon (FlagForge)</h1>
  <p><b>A modern, highly scalable Feature Flagging & Rollout Management System</b></p>
  
  ![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
  ![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge)
  ![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
  ![Redis](https://img.shields.io/badge/redis-%23DD0031.svg?style=for-the-badge&logo=redis&logoColor=white)
  ![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
</div>

<br/>

## 📖 Overview

**Beacon** is a developer-first platform designed to decouple deployment from release. It enables engineering teams to push code to production safely and turn features on/off instantly without ever needing to redeploy or restart the servers.

Instead of relying on rigid config files, Beacon provides a dynamic evaluation engine that allows you to target specific user segments, perform A/B testing, and conduct gradual percentage rollouts (e.g., releasing a feature to only 5% of traffic).

## ✨ Key Features

- 🚩 **Real-time Feature Toggling**: Instantly enable or kill features across your application.
- 🎯 **Advanced User Targeting**: Serve features to specific segments (e.g., Internal Beta Testers, Premium Users).
- 🎲 **Gradual Rollouts**: Safely ramp up feature releases using deterministic percentage hashing.
- 🔐 **Robust Authentication**: Secure JWT & Refresh Token rotation mechanism built-in.
- 📝 **Audit Logging**: Comprehensive tracking of all configuration changes.
- ⚡ **Redis Integration**: High-performance caching layer for rapid flag evaluation.
- 📦 **Containerized**: Fully Dockerized for seamless deployment.

---

## 🏗️ Architecture

```mermaid
graph TD
    A[Client App / SDK] -->|Requests Flags| B(Beacon API)
    B --> C{Evaluation Engine}
    C -->|Reads from Cache| D[(Redis Cache)]
    C -->|Fallback to DB| E[(MongoDB)]
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB
- Redis (Optional, falls back to DB if unavailable)
- Docker (Optional)

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/rishisinghal01/Beacon.git
   cd Beacon
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Copy `.env.example` to `.env` and fill in your details:
   ```bash
   cp .env.example .env
   ```

4. **Start the server**
   ```bash
   npm run dev
   ```

### 🐳 Docker Setup (Recommended)

To run the entire stack (Node API, MongoDB, Redis) effortlessly:

```bash
docker-compose up --build
```
The server will be available at `http://localhost:3000`.

---

## 📡 API Documentation

For a detailed breakdown of available REST endpoints, please refer to the [API Documentation](./docs/api.md).

## 🧪 Testing

We use Vitest for unit testing to ensure the integrity of core functionalities (Auth, Flag Evaluation).

```bash
npm run test
```

## 📄 License
This project is licensed under the ISC License.
