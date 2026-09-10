# Beacon (FlagForge)

Beacon is a scalable, developer-first Feature Flagging and Rollout Management System. It allows teams to safely release, target, roll back, and monitor features in real-time without redeploying applications.

## Features

- **Feature Flag Management**: Create, update, and toggle feature flags instantly.
- **Gradual Rollouts**: Safely roll out features to a percentage of users (e.g., 5%, 20%, 100%).
- **User Segmentation**: Target specific user segments (e.g., beta testers, internal team).
- **Secure Authentication**: Built-in JWT and refresh-token-based authentication.
- **Environment Isolation**: Separate flags for Production, Staging, and Development.

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT (JSON Web Tokens), bcrypt
- **Testing**: Vitest

## Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB running locally or a MongoDB Atlas URI

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/rishisinghal01/Beacon.git
   cd Beacon
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Copy `.env.example` to `.env` and fill in your details:
   ```bash
   cp .env.example .env
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

### Docker Setup

Alternatively, you can run the application and MongoDB using Docker Compose:

```bash
docker-compose up --build
```

## API Documentation

See the [docs/api.md](./docs/api.md) file for a detailed breakdown of available API endpoints.

## License

This project is licensed under the ISC License.
