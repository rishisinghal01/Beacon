# API Documentation

## Authentication
- `POST /api/auth/register`: Register a new user
- `POST /api/auth/login`: Login user
- `GET /api/auth/me`: Get current user details
- `POST /api/auth/refresh`: Refresh access token
- `POST /api/auth/logout`: Logout current session

## Feature Flags
- `GET /api/flags`: List all feature flags
- `POST /api/flags`: Create a new feature flag
- `PUT /api/flags/:id`: Update a feature flag
- `DELETE /api/flags/:id`: Delete a feature flag
- `POST /api/flags/evaluate`: Evaluate flag for a user
