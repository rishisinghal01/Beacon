# Beacon / FlagForge — Current Project Audit & Complete Build Roadmap

> **Repository audited:** https://github.com/rishisinghal01/Beacon  
> **Audit date:** 9 September 2026  
> **Project goal:** Build a developer-first Feature Flag Management System inspired by LaunchDarkly / Split.io, with safe percentage rollouts, targeted releases, instant kill switches, real-time propagation, caching, auditability, and a polished developer dashboard.

---

## 1. What This Project Actually Is

**FlagForge** is the product idea. **Beacon** is the current repository name.

### One-line pitch

> **A developer-first feature flag platform that lets teams safely release, target, roll back, and monitor features in real time without redeploying applications.**

Traditional deployment tightly couples **code deployment** with **feature release**.

Example:

```text
Developer deploys version v2
            |
            v
New feature instantly reaches 100% users
```

If the feature has a bug:

```text
Bug detected
    |
    v
Developer edits code
    |
    v
Build again
    |
    v
Deploy again
```

FlagForge separates deployment from release:

```text
Deploy code once
      |
      v
Feature remains behind a flag
      |
      +---- 5% users
      +---- 20% users
      +---- beta users
      +---- premium users
      +---- internal team
      |
      v
100% rollout when safe
```

If something fails:

```text
Flag ON
  |
  v
Problem detected
  |
  v
Kill Switch
  |
  v
Flag OFF instantly

NO REDEPLOY REQUIRED
```

---

# 2. Current Repository Status

The current Beacon repository is **not empty**. A useful backend foundation and the first working feature-flag MVP already exist.

## Overall status

| Area | Current Status | Approx. Completion |
|---|---:|---:|
| Backend project structure | Good | 85% |
| User authentication | Implemented but needs hardening | 70% |
| Refresh-token sessions | Implemented | 75% |
| Feature flag CRUD | Implemented | 85% |
| Percentage rollout | Basic version implemented | 60% |
| Flag evaluation API | Basic version implemented | 55% |
| React dashboard | Basic working dashboard | 50% |
| Search / toggle / rollout UI | Implemented | 75% |
| Segment targeting | Not started | 0% |
| User targeting rules | Not started | 0% |
| Redis caching | Not started | 0% |
| Redis Pub/Sub | Not started | 0% |
| WebSocket/SSE propagation | Not started | 0% |
| SDK / client integration | Not started | 0% |
| Audit logs | Not started | 0% |
| Evaluation analytics | Not started | 0% |
| Projects & environments | Not started | 0% |
| SDK/API keys | Not started | 0% |
| Production security | Partial | 25% |
| Automated testing | Not started | 0% |
| Deployment / Docker / CI | Not started | 0% |
| Documentation | Almost empty | 5% |

## Practical completion estimate

### Current MVP foundation

**~35–40% complete**

This means the basic idea works:

```text
Create Flag
   |
Enable / Disable
   |
Set rollout %
   |
Evaluate using userId
```

But the most important **system-design depth** of the project is still remaining:

```text
Targeting
+ Redis
+ Realtime propagation
+ SDK
+ Environment isolation
+ Audit logs
+ Analytics
+ Production security
+ Deployment
```

---

# 3. What Is Already Built

## 3.1 Backend Structure

Current backend follows a clean separation:

```text
src/
├── config/
├── controllers/
│   ├── auth.controller.js
│   └── flags.controller.js
├── db/
├── middlewares/
│   └── auth.middleware.js
├── models/
│   ├── flag.model.js
│   ├── session.model.js
│   └── user.model.js
├── routes/
│   ├── auth.routes.js
│   └── flags.routes.js
├── utils/
│   └── hash.js
├── validation/
└── app.js
```

This is a good starting architecture.

---

## 3.2 Authentication

Already implemented:

- User registration
- Login
- JWT access token
- Refresh token
- HttpOnly refresh cookie
- Refresh token hashing before DB storage
- Session model
- Session IP tracking
- User-Agent tracking
- Refresh-token rotation
- Logout current device
- Logout all devices
- User details endpoint

Current auth flow is approximately:

```text
Login
  |
  v
Verify credentials
  |
  +----------------------+
  |                      |
  v                      v
Access Token         Refresh Token
15 minutes             7 days
  |                      |
  |                HttpOnly Cookie
  |                      |
  |                Hash stored in DB
  |                      |
  +----------+-----------+
             |
             v
          Session
```

This is useful backend depth and should be kept.

---

# 4. Current Feature Flag Implementation

Current `Flag` model contains approximately:

```text
Flag
├── name
├── description
├── isEnabled
├── rolloutPercentage
├── createdAt
└── updatedAt
```

Current API supports:

```http
GET    /api/flags
POST   /api/flags
PUT    /api/flags/:id
DELETE /api/flags/:id
GET    /api/flags/evaluate?userId=...
```

---

## 4.1 Percentage Rollout Already Exists

You already implemented deterministic percentage rollout using hashing.

Concept:

```text
flagName + userId
       |
       v
     MD5 Hash
       |
       v
 number from 0 to 99
       |
       v
hash < rolloutPercentage ?
       |
   YES / NO
```

Example:

```text
rolloutPercentage = 20

User A -> hash 8  -> ENABLED
User B -> hash 61 -> DISABLED
User C -> hash 14 -> ENABLED
```

The important advantage is **consistency**.

User A does not randomly switch ON/OFF on every request.

```text
same user
+ same flag
= same bucket
```

That is exactly the right base concept for gradual rollout.

---

# 5. Current Dashboard

The React dashboard already supports:

- Fetch flags
- Create flag
- Search flags
- Enable / disable flag
- Delete flag
- Percentage rollout slider
- Active flag count
- Loading state
- Optimistic UI updates
- Basic responsive UI
- Framer Motion animations
- Lucide icons

Current UI is already good enough to build on instead of replacing.

```text
Dashboard
│
├── Search
├── Create Flag
│
└── Flag Cards
    ├── Name
    ├── Description
    ├── Status
    ├── Rollout %
    ├── Enable / Disable
    └── Delete
```

---

# 6. Important Problems in the Current Repository

These should be fixed **before adding bigger features**.

---

## P0 — `.env` Is Tracked in the Public Repository

The repository currently contains a root `.env` file while `.gitignore` only ignores `node_modules`.

This is the first thing to fix.

### Required

Add:

```gitignore
node_modules
.env
.env.*
!.env.example
.DS_Store
dist
coverage
```

Then:

```bash
git rm --cached .env
git add .gitignore
git commit -m "chore: stop tracking environment secrets"
```

If real secrets were ever committed publicly, **rotate them**.

Examples:

- MongoDB credentials
- JWT secrets
- Redis credentials
- API keys

Removing a secret from the latest commit does not make the old leaked secret safe.

---

# 7. Authentication Fixes Required

## 7.1 Password Hashing

Current password hashing uses:

```text
SHA-256(password)
```

Do not use plain SHA-256 for password storage.

Use:

```text
bcrypt
```

or:

```text
argon2
```

Recommended:

```bash
npm install bcrypt
```

Architecture:

```text
Password
   |
   v
bcrypt + random salt
   |
   v
Password Hash
   |
   v
Database
```

---

## 7.2 Add Access-Token Middleware

Current auth middleware verifies the **refresh token cookie**.

That middleware should not be the authorization mechanism for all application APIs.

Create:

```text
authAccess.middleware.js
```

Flow:

```text
Authorization: Bearer ACCESS_TOKEN
              |
              v
         jwt.verify()
              |
              v
       req.user = user
              |
              v
           next()
```

Then protect control-plane routes:

```http
POST   /api/flags
PUT    /api/flags/:id
DELETE /api/flags/:id
GET    /api/flags
```

Right now flag-management endpoints should be treated as an important security gap until protected.

---

## 7.3 Separate JWT Secrets

Prefer:

```env
ACCESS_TOKEN_SECRET=
REFRESH_TOKEN_SECRET=
```

instead of using the same secret for both.

---

## 7.4 Production Cookie Settings

Development:

```js
secure: false
```

Production:

```js
secure: true
sameSite: "none" // if frontend/backend are cross-site
```

Use environment-aware configuration.

---

## 7.5 HTTP Method Cleanup

These currently behave like state-changing actions:

```http
GET /refresh-token
GET /logout
GET /logout-all-devices
```

Prefer:

```http
POST /refresh-token
POST /logout
POST /logout-all-devices
```

---

# 8. Flag API Fixes Required

## 8.1 Do Not Directly Save `req.body`

Current style:

```js
Flag.create(req.body)
```

Better:

```js
const {
  key,
  name,
  description,
  isEnabled,
  rolloutPercentage
} = req.body;
```

Then explicitly save allowed fields.

Why?

```text
Client Request
     |
     v
Only whitelisted fields
     |
     v
Database
```

This avoids mass-assignment problems.

---

## 8.2 Add Request Validation

Validate:

- flag key
- description length
- rollout percentage 0–100
- targeting rule format
- environment
- project

Use the existing validation layer.

---

## 8.3 Run Validators During Update

When using:

```js
findByIdAndUpdate()
```

use:

```js
{
  new: true,
  runValidators: true
}
```

Otherwise update validation may not behave as expected.

---

## 8.4 Separate `key` From `name`

Current flag identifier is basically `name`.

A proper feature flag should have:

```text
name = "New Checkout Experience"
key  = "new-checkout"
```

`key` should be:

- unique
- machine-readable
- preferably immutable
- used by SDKs

Example:

```js
if (flags.isEnabled("new-checkout", user)) {
   // new flow
}
```

---

# 9. Biggest Missing Feature: Projects & Environments

This is one of the most important upgrades.

A serious feature-flag system should not treat all flags as global.

Use:

```text
Organization
   |
   └── Project
       |
       ├── Development
       ├── Staging
       └── Production
```

Example:

```text
Project: Prescripito

new-ai-assistant
├── development -> ON 100%
├── staging     -> ON 100%
└── production  -> ON 10%
```

This instantly makes FlagForge feel like a real developer tool.

---

# 10. Recommended Data Model

You do **not** need PostgreSQL just because the original idea mentioned it.

The current repository already uses MongoDB/Mongoose. MongoDB is completely workable for this project.

Migrating to PostgreSQL is optional.

## Recommendation

**Continue with MongoDB for Beacon/FlagForge.**

Spend the time on:

- real-time propagation
- Redis
- targeting
- SDK
- audit logs
- system design

Those add much more value than rewriting already-working persistence.

---

## Suggested collections

```text
User
Organization
Project
Environment
Flag
Segment
SDKKey
AuditLog
EvaluationEvent
Session
```

---

## Project

```js
{
  name,
  key,
  owner,
  members: [
    {
      userId,
      role
    }
  ]
}
```

---

## Environment

```js
{
  projectId,
  name,
  key, // development / staging / production
  sdkKeys
}
```

---

## Flag

Recommended final shape:

```js
{
  projectId,
  key,
  name,
  description,

  environments: {
    production: {
      enabled: true,
      defaultValue: false,
      rolloutPercentage: 25,
      rules: []
    }
  },

  createdBy,
  createdAt,
  updatedAt
}
```

Another cleaner option is a separate `FlagConfig` collection per environment.

---

# 11. User & Segment Targeting — Major Remaining Feature

Percentage rollout alone is not enough.

You need an evaluation context.

Example:

```json
{
  "key": "user-123",
  "email": "rishi@example.com",
  "country": "IN",
  "plan": "premium",
  "device": "mobile",
  "betaUser": true
}
```

Then support rules like:

```text
IF country == IN
AND plan == premium
THEN enable
```

or:

```text
IF email endsWith "@company.com"
THEN enable
```

---

# 12. Segment System

Example segment:

```text
Segment: beta-testers

Rules:
- betaUser == true
- country IN ["IN", "US"]
- plan == "premium"
```

Then flag rule:

```text
IF user IN segment "beta-testers"
THEN true
```

Suggested operators:

```text
equals
not_equals
contains
starts_with
ends_with
in
not_in
greater_than
less_than
```

Do not build 20 operators initially.

Start with:

```text
equals
contains
in
```

---

# 13. Correct Evaluation Order

Build one central function:

```js
evaluateFlag(flag, context, environment)
```

Recommended precedence:

```text
1. Does flag exist?
        |
        NO -> fallback/default

2. Is flag enabled?
        |
        NO -> OFF

3. Explicit user target?
        |
        YES -> targeted value

4. Segment / attribute rules match?
        |
        YES -> rule value

5. Percentage rollout configured?
        |
        YES -> consistent hashing

6. Default variation
```

Visual:

```text
                    Evaluate Flag
                         |
                         v
                  Flag globally ON?
                    /           \
                  NO             YES
                  |               |
                 OFF              v
                           Explicit Target?
                              /       \
                            YES        NO
                             |          |
                           VALUE        v
                                Segment/Rule Match?
                                   /         \
                                 YES          NO
                                  |            |
                                VALUE          v
                                      Percentage Rollout?
                                         /          \
                                       YES           NO
                                        |             |
                                      BUCKET       DEFAULT
```

---

# 14. Improve Percentage Rollout

Current hashing concept is good.

Upgrade hash input from:

```text
flagName-userId
```

to something similar to:

```text
projectId:environmentKey:flagKey:userKey
```

This prevents accidental bucket collisions across projects/environments.

Recommended range:

```text
0 - 9999
```

instead of:

```text
0 - 99
```

Then:

```text
25.50% rollout
=> bucket < 2550
```

This gives finer control.

---

# 15. Redis Caching — Essential System Design Feature

Current evaluation loads flags from MongoDB.

At scale:

```text
SDK request
   |
   v
Node API
   |
   v
MongoDB
```

Doing this for every evaluation is expensive.

Use Redis:

```text
SDK request
   |
   v
Evaluation API
   |
   v
Redis
   |
 Cache Hit?
 /       \
YES       NO
 |         |
Evaluate  MongoDB
           |
           v
        Redis SET
```

Suggested cache:

```text
flag:{projectId}:{environment}:{flagKey}
```

Example:

```text
flag:prescripito:production:new-checkout
```

---

# 16. Redis Pub/Sub — Real-Time Change Propagation

This is one of the highest-value parts of the entire project.

Suppose there are multiple backend instances:

```text
API Server 1
API Server 2
API Server 3
```

Admin changes a flag through Server 1.

Without Pub/Sub:

```text
Server 1 knows
Server 2 may have stale cache
Server 3 may have stale cache
```

With Redis Pub/Sub:

```text
Dashboard
   |
   v
API Server 1
   |
   +--> MongoDB
   |
   +--> Redis Cache Update
   |
   +--> PUBLISH flag.updated
             |
      +------+------+
      |             |
      v             v
 Server 2        Server 3
 invalidate     invalidate
 cache          cache
```

Channel:

```text
flag-updates
```

Message example:

```json
{
  "type": "FLAG_UPDATED",
  "projectId": "...",
  "environment": "production",
  "flagKey": "new-checkout",
  "version": 12
}
```

---

# 17. WebSockets / SSE

Redis Pub/Sub solves **server-to-server** propagation.

You still need a mechanism for the server to notify connected clients.

Architecture:

```text
Admin changes flag
       |
       v
Backend
       |
       v
Redis Pub/Sub
       |
       v
Backend instances
       |
       v
WebSocket / SSE
       |
       v
Connected SDK / Dashboard
```

You can use:

```text
Socket.IO
```

because you already have experience with it.

Alternative:

```text
Server-Sent Events
```

For one-way server → SDK flag updates, SSE is actually enough.

For portfolio depth, either is valid.

---

# 18. Build a Real SDK

This feature will make FlagForge much more impressive.

Instead of developers manually calling:

```http
GET /api/flags/evaluate
```

give them:

```js
import { FlagForge } from "@flagforge/node";

const flags = new FlagForge({
  sdkKey: process.env.FLAGFORGE_SDK_KEY
});

const enabled = await flags.isEnabled(
  "new-checkout",
  {
    key: user.id,
    country: user.country,
    plan: user.plan
  },
  false
);
```

Then application code becomes:

```js
if (
  await flags.isEnabled(
    "new-checkout",
    currentUser,
    false
  )
) {
  showNewCheckout();
} else {
  showOldCheckout();
}
```

---

## SDK responsibilities

```text
SDK
├── authenticate using SDK key
├── download environment flags
├── maintain local in-memory cache
├── evaluate flags
├── receive realtime changes
├── reconnect on disconnect
├── fallback safely
└── optionally send analytics events
```

This is much stronger than only exposing a REST API.

---

# 19. SDK Keys

Do not use user JWT tokens inside production applications.

Create environment-specific SDK keys.

Example:

```text
Development:
sdk_dev_xxxxxxxxx

Production:
sdk_prod_xxxxxxxxx
```

Store only hashes in database where possible.

Model:

```js
{
  environmentId,
  name,
  keyHash,
  prefix,
  createdBy,
  lastUsedAt,
  revokedAt
}
```

---

# 20. Control Plane vs Data Plane

This distinction will make your project explanation much stronger in interviews.

## Control Plane

Used by developers/admins.

```text
Dashboard
   |
   v
REST API
   |
   v
Create / Update / Delete Flags
   |
   v
Database
```

Handles:

- users
- projects
- environments
- flags
- segments
- SDK keys
- audit logs

---

## Data Plane

Used by applications evaluating flags.

```text
Application / SDK
       |
       v
Evaluation Engine
       |
       v
Redis / Local Cache
       |
       v
Return flag value
```

Primary goal:

```text
LOW LATENCY
HIGH AVAILABILITY
SAFE FALLBACKS
```

---

# 21. Full Recommended Architecture

```mermaid
flowchart LR
    A[Developer Dashboard] -->|JWT / REST| B[Control Plane API]

    B --> C[(MongoDB)]
    B --> D[(Redis Cache)]
    B -->|Publish flag change| E[Redis Pub/Sub]

    E --> F[Realtime Gateway]
    E --> G[Evaluation Service]

    F -->|WebSocket / SSE| H[Node SDK]
    F -->|WebSocket / SSE| I[React Dashboard]

    J[Client Application] --> H

    H -->|Bootstrap / Fallback| G
    G --> D

    D -->|Cache Miss| C

    G --> K[Evaluation Engine]
    K --> L[Target Rules]
    K --> M[Segments]
    K --> N[Consistent Hash Rollout]

    K --> O[Evaluation Events]
    O --> P[(Analytics Store)]

    B --> Q[Audit Log]
```

---

# 22. DFD — Level 0

```mermaid
flowchart LR
    Developer[Developer / Admin] --> FlagForge[FlagForge Platform]
    Application[Client Application] --> FlagForge

    FlagForge --> Developer
    FlagForge --> Application

    FlagForge --> DB[(Database)]
    FlagForge --> Redis[(Redis)]
```

---

# 23. DFD — Level 1

```mermaid
flowchart TB
    Admin[Developer / Admin]

    Auth[1. Authentication]
    FlagManagement[2. Flag Management]
    Evaluation[3. Flag Evaluation]
    Realtime[4. Realtime Distribution]
    Analytics[5. Analytics & Audit]

    Users[(Users / Sessions)]
    Flags[(Projects / Flags / Segments)]
    Redis[(Redis Cache + PubSub)]
    Logs[(Audit / Evaluation Events)]

    SDK[Client SDK]

    Admin --> Auth
    Auth --> Users

    Admin --> FlagManagement
    FlagManagement --> Flags
    FlagManagement --> Redis

    Redis --> Realtime
    Realtime --> SDK

    SDK --> Evaluation
    Evaluation --> Redis
    Evaluation --> Flags
    Evaluation --> SDK

    FlagManagement --> Analytics
    Evaluation --> Analytics
    Analytics --> Logs
```

---

# 24. Audit Log

Every important action should become an audit event.

Example:

```json
{
  "actor": "user-id",
  "action": "FLAG_ROLLOUT_CHANGED",
  "projectId": "project-id",
  "environment": "production",
  "flagKey": "new-checkout",
  "oldValue": 10,
  "newValue": 25,
  "timestamp": "..."
}
```

Track:

```text
FLAG_CREATED
FLAG_ENABLED
FLAG_DISABLED
FLAG_UPDATED
FLAG_DELETED
ROLLOUT_CHANGED
RULE_CREATED
RULE_DELETED
SDK_KEY_CREATED
SDK_KEY_REVOKED
```

Dashboard:

```text
Activity

21:10  Rishi changed new-checkout rollout 10% -> 25%
20:42  Rishi enabled ai-search in production
19:15  Rishi created segment beta-testers
```

This makes the product feel much more real.

---

# 25. Evaluation Analytics

You already installed **Recharts**, so use it.

Track aggregated evaluation counts:

```text
new-checkout

ON  : 24,103
OFF : 75,897
```

Possible charts:

```text
Flag Evaluations / Hour
Rollout Distribution
Most Evaluated Flags
Active vs Disabled Flags
Recent Changes
```

Do not synchronously write one MongoDB document on every evaluation.

Better:

```text
Evaluation
   |
   v
Redis counter / queue
   |
   v
Periodic aggregation
   |
   v
Analytics database
```

For your project version, even Redis counters + periodic flush are enough.

---

# 26. Dashboard Pages To Build

Current dashboard should evolve into:

```text
FlagForge
│
├── Overview
├── Projects
│   └── Project
│       ├── Flags
│       ├── Segments
│       ├── Environments
│       ├── SDK Keys
│       ├── Analytics
│       └── Audit Log
│
├── Team
└── Settings
```

---

## Overview Page

Cards:

```text
Total Flags
Active Flags
Production Flags
Evaluations Today
```

Charts:

```text
Evaluations over time
Rollout distribution
Recently changed flags
```

---

## Flag Detail Page

This is much better than editing everything from one card.

```text
new-checkout
──────────────────────────

Status       ON

Environment  Production

Rollout      25%
[██████------------------]

Default
OFF

Targeting Rules

1. plan equals premium -> ON
2. segment beta-testers -> ON

Remaining users
25% -> ON
75% -> OFF

Recent Activity
...
```

---

# 27. Dashboard Fixes To Existing Code

## Hardcoded API URL

Current:

```js
const API_URL = "http://localhost:3000/api/flags";
```

Use:

```js
const API_URL =
  `${import.meta.env.VITE_API_URL}/api/flags`;
```

---

## Slider Writes Too Frequently

Current rollout slider performs an API request during `onChange`.

Dragging:

```text
10
11
12
13
14
15
...
```

can create many requests.

Better:

```text
Update local UI during drag
        |
        v
Debounce 300–500 ms
        |
        v
Send final API update
```

or update on pointer release.

---

## Fake Health Indicator

The dashboard currently says:

```text
System Healthy
Connected to MongoDB
```

as static UI.

Add:

```http
GET /api/health
```

Return real status:

```json
{
  "api": "healthy",
  "database": "healthy",
  "redis": "healthy"
}
```

Then display actual health.

---

# 28. API Design — Final Suggested Version

## Authentication

```http
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
POST /api/auth/logout-all
GET  /api/auth/me
```

---

## Projects

```http
GET    /api/projects
POST   /api/projects
GET    /api/projects/:projectId
PATCH  /api/projects/:projectId
DELETE /api/projects/:projectId
```

---

## Environments

```http
GET  /api/projects/:projectId/environments
POST /api/projects/:projectId/environments
```

---

## Flags

```http
GET    /api/projects/:projectId/flags
POST   /api/projects/:projectId/flags
GET    /api/projects/:projectId/flags/:flagKey
PATCH  /api/projects/:projectId/flags/:flagKey
DELETE /api/projects/:projectId/flags/:flagKey
```

---

## Targeting

```http
PUT /api/projects/:projectId/flags/:flagKey/rules
```

---

## Segments

```http
GET    /api/projects/:projectId/segments
POST   /api/projects/:projectId/segments
PATCH  /api/projects/:projectId/segments/:segmentId
DELETE /api/projects/:projectId/segments/:segmentId
```

---

## SDK

```http
POST /sdk/v1/evaluate
GET  /sdk/v1/bootstrap
GET  /sdk/v1/stream
```

---

## Audit

```http
GET /api/projects/:projectId/audit
```

---

## Analytics

```http
GET /api/projects/:projectId/analytics
```

---

# 29. Multi-Tenant Authorization

Once projects exist, do not allow users to access every project's flags.

Add roles:

```text
OWNER
ADMIN
DEVELOPER
VIEWER
```

Example permissions:

| Action | Owner | Admin | Developer | Viewer |
|---|---:|---:|---:|---:|
| View flags | ✅ | ✅ | ✅ | ✅ |
| Create flag | ✅ | ✅ | ✅ | ❌ |
| Change rollout | ✅ | ✅ | ✅ | ❌ |
| Delete flag | ✅ | ✅ | ❌ | ❌ |
| Manage team | ✅ | ✅ | ❌ | ❌ |
| Delete project | ✅ | ❌ | ❌ | ❌ |

---

# 30. Kill Switch

You already have the basic toggle.

Upgrade its behavior.

When OFF is pressed:

```text
Dashboard
   |
   v
PATCH Flag -> enabled=false
   |
   +--> Persist DB
   |
   +--> Redis cache update
   |
   +--> Publish FLAG_UPDATED
   |
   +--> WebSocket/SSE
   |
   v
All connected SDKs update immediately
```

This is the feature you should demo live.

### Demo

```text
1. Open demo app.
2. "New Checkout" visible.
3. Open FlagForge dashboard.
4. Turn flag OFF.
5. Demo app changes instantly.
6. No refresh.
7. No deployment.
```

That is a very strong project demo.

---

# 31. Demo Application

Build one tiny separate application.

Example:

```text
demo-store/
```

Features:

```text
Old Checkout
New Checkout
AI Search
New Pricing Banner
```

Connect it using your own SDK.

This proves FlagForge is not only a dashboard.

Architecture:

```text
FlagForge
    |
    v
@flagforge/node SDK
    |
    v
Demo Store
```

---

# 32. Reliability Behaviour

Feature flag systems must fail safely.

SDK method:

```js
isEnabled(
  "new-checkout",
  user,
  false
)
```

The last argument is fallback.

If FlagForge is unavailable:

```text
FlagForge unavailable
        |
        v
Use locally cached config
        |
        v
If no cache
        |
        v
Use fallback value
```

A feature flag service should never take the customer's entire app down.

---

# 33. Rate Limiting

Add rate limits to:

```text
Authentication endpoints
Control-plane APIs
SDK bootstrap
Evaluation API
```

Redis-backed rate limiting is a good choice once Redis exists.

---

# 34. Testing Plan

Currently automated testing is effectively missing.

You should add:

## Unit tests

```text
hash()
evaluateFlag()
rule matcher
segment matcher
fallback logic
```

Most important tests:

```text
same user always stays in same rollout bucket
disabled flag always returns false/default
explicit targeting overrides percentage rollout
segment rule overrides rollout
invalid percentage rejected
```

---

## API tests

Use:

```text
Vitest / Jest
+ Supertest
```

Test:

```text
auth
project permissions
flag CRUD
targeting
evaluation
SDK authentication
audit logs
```

---

## Integration tests

Use:

```text
MongoDB
Redis
API
```

Verify:

```text
Update flag
   |
   v
Redis cache changed
   |
   v
Pub/Sub event emitted
   |
   v
subscriber receives new flag
```

---

# 35. Deployment

Recommended simple setup:

```text
Frontend -> Vercel
Backend  -> Railway / Render / Fly.io
MongoDB  -> MongoDB Atlas
Redis    -> Upstash / Redis Cloud
```

Or Dockerize everything.

---

# 36. Docker Setup

Eventually create:

```text
Dockerfile
docker-compose.yml
```

Local architecture:

```text
docker compose up

├── backend
├── frontend
├── mongodb
└── redis
```

This is useful system-design/devops depth.

---

# 37. GitHub Actions

Add CI:

```text
Push / Pull Request
      |
      v
Install dependencies
      |
      v
Lint
      |
      v
Run tests
      |
      v
Build frontend
      |
      v
Success / Failure
```

---

# 38. Observability

Add:

```text
Request ID
Structured logging
Latency metrics
Error counts
Cache hit ratio
Evaluation throughput
WebSocket connection count
```

For your version you do not need Prometheus immediately.

At minimum log:

```json
{
  "requestId": "...",
  "method": "POST",
  "route": "/sdk/v1/evaluate",
  "latencyMs": 8,
  "status": 200
}
```

---

# 39. Feature Priority — What You Should Build Next

This is the recommended exact order.

---

## Phase 0 — Security & Repository Cleanup

### Time: 3–4 hours

- [ ] Remove `.env` from Git tracking
- [ ] Rotate exposed credentials if necessary
- [ ] Expand `.gitignore`
- [ ] Replace SHA-256 passwords with bcrypt/argon2
- [ ] Add access-token middleware
- [ ] Protect flag mutation APIs
- [ ] Configure CORS properly
- [ ] Move API URL to frontend env
- [ ] Add centralized error handler
- [ ] Add health endpoint

### Result

Current MVP becomes safe enough to continue building.

---

# 40. Phase 1 — Proper Flag Domain Model

### Time: 4–6 hours

- [ ] Introduce immutable `flagKey`
- [ ] Add project model
- [ ] Add environment model
- [ ] Make flags environment-specific
- [ ] Add `createdBy`
- [ ] Add validation
- [ ] Add `runValidators`
- [ ] Update dashboard APIs

### Result

```text
Project
  -> Environment
      -> Flags
```

Now it starts looking like a real feature-management platform.

---

# 41. Phase 2 — Targeting Engine

### Time: 5–7 hours

- [ ] Define evaluation context
- [ ] Explicit user targeting
- [ ] Attribute rules
- [ ] Rule operators
- [ ] Segment model
- [ ] Segment matcher
- [ ] Define evaluation precedence
- [ ] Add unit tests
- [ ] Upgrade consistent-hash bucketing

### Result

Example:

```text
premium Indian users -> ON
beta-testers -> ON
everyone else -> 20% rollout
```

---

# 42. Phase 3 — Redis Cache

### Time: 3–5 hours

- [ ] Add Redis client
- [ ] Cache environment configuration
- [ ] Cache individual flags if needed
- [ ] Cache invalidation
- [ ] TTL strategy
- [ ] Cache hit/miss logging

### Result

Evaluation no longer depends on MongoDB for every request.

---

# 43. Phase 4 — Redis Pub/Sub + Realtime

### Time: 4–6 hours

- [ ] Redis publisher
- [ ] Redis subscriber
- [ ] Publish flag changes
- [ ] Sync caches across server instances
- [ ] Add Socket.IO or SSE
- [ ] Dashboard live updates
- [ ] SDK streaming updates
- [ ] Reconnect handling

### Result

```text
Toggle flag
   |
< 1 second
   |
all connected clients updated
```

This is the key "wow" system feature.

---

# 44. Phase 5 — SDK

### Time: 5–7 hours

- [ ] SDK key model
- [ ] SDK authentication
- [ ] `/bootstrap` endpoint
- [ ] Node SDK package
- [ ] local in-memory cache
- [ ] `isEnabled()`
- [ ] fallback values
- [ ] realtime config subscription
- [ ] demo app integration

### Result

Developer experience becomes:

```js
flags.isEnabled("new-checkout", user, false)
```

This is one of the strongest resume/interview pieces.

---

# 45. Phase 6 — Audit Logs + Analytics

### Time: 5–7 hours

- [ ] Audit model
- [ ] Record every flag mutation
- [ ] Activity page
- [ ] Evaluation counters
- [ ] Redis aggregation
- [ ] Analytics API
- [ ] Recharts graphs

### Result

You can answer:

```text
Who changed this flag?
When?
From what value?
How many users received ON?
How many received OFF?
```

---

# 46. Phase 7 — Dashboard Upgrade

### Time: 5–7 hours

- [ ] Auth screens
- [ ] Project selector
- [ ] Environment selector
- [ ] Flag detail page
- [ ] Rule builder
- [ ] Segment page
- [ ] SDK key page
- [ ] Audit log page
- [ ] Analytics charts
- [ ] Toasts / proper errors
- [ ] Debounced rollout slider
- [ ] Real health indicator

---

# 47. Phase 8 — Testing, Docker, Deployment & Documentation

### Time: 5–7 hours

- [ ] Unit tests
- [ ] API tests
- [ ] Redis integration tests
- [ ] Dockerfile
- [ ] docker-compose
- [ ] GitHub Actions
- [ ] Production deployment
- [ ] `.env.example`
- [ ] Complete README
- [ ] Architecture diagram
- [ ] API documentation
- [ ] Demo GIF/video
- [ ] Postman collection

---

# 48. Total Remaining Work

## To make it decent / portfolio-ready

Build:

```text
P0 cleanup
+ project/environment
+ targeting
+ Redis caching
+ Pub/Sub
+ basic SDK
+ deployment
```

### Approximate remaining time

**25–32 focused hours**

At that point the project is already strong enough to show.

---

## To make it a flagship project

Build everything:

```text
Security
Projects
Environments
Targeting
Segments
Redis cache
Redis Pub/Sub
Realtime streaming
SDK
Audit logs
Analytics
Dashboard
Tests
Docker
CI
Deployment
Documentation
```

### Approximate remaining time

**40–50 focused hours**

Depending on UI polish and testing:

**~45 ± 8 hours**

---

# 49. Recommended 7-Day Build Plan

Assuming ~5–7 project hours/day.

## Day 1

```text
Security cleanup
Access-token middleware
bcrypt
env cleanup
validation
flag model cleanup
```

## Day 2

```text
Projects
Environments
Flag configs
RBAC basics
```

## Day 3

```text
Targeting engine
Segments
Consistent hashing
Unit tests
```

## Day 4

```text
Redis cache
Pub/Sub
Cache invalidation
Realtime stream
```

## Day 5

```text
SDK keys
Node SDK
Local cache
Realtime SDK updates
Demo app
```

## Day 6

```text
Audit logs
Analytics
Recharts
Dashboard pages
```

## Day 7

```text
Tests
Docker
CI
Deployment
README
Architecture diagrams
Demo recording
```

---

# 50. Minimum Version vs Flagship Version

## Minimum version

If you are short on time:

```text
Auth
Flag CRUD
Percentage rollout
Projects/environments
Target rules
Redis cache
Pub/Sub
Node SDK
Audit log
Deploy
```

Skip initially:

```text
Complex RBAC
Multivariate flags
Advanced analytics
Experiment statistics
Multiple SDK languages
Webhook integrations
```

---

## Flagship version

Add:

```text
Segments
Multiple environments
RBAC
SDK keys
WebSocket/SSE streaming
Analytics
Audit trail
Demo application
CI/CD
Docker
Load tests
Observability
```

---

# 51. Stretch Features — Only After Core Is Complete

Do not build these first.

## Multivariate flags

Instead of:

```text
true / false
```

support:

```text
control
variant-a
variant-b
```

Example:

```text
50% control
25% new-red-button
25% new-blue-button
```

---

## Scheduled rollouts

```text
10% now
25% tomorrow
50% Friday
100% Monday
```

---

## Approval workflow

Production flag changes require:

```text
Developer
   |
Request Change
   |
   v
Admin Approval
   |
   v
Production
```

---

## Webhooks

Events:

```text
flag.created
flag.updated
flag.deleted
flag.enabled
flag.disabled
```

Use cases:

```text
Slack
Discord
CI/CD
Internal monitoring
```

---

## OpenFeature-compatible provider

Very good advanced stretch goal.

Expose FlagForge through an **OpenFeature provider** so applications can use a vendor-neutral feature flag API.

Do this only after your own Node SDK works.

---

# 52. What NOT To Waste Time On

Do not spend your next week on:

```text
Huge landing page
AI chatbot inside dashboard
Blockchain
Microservices from day one
Kubernetes
Kafka
10 SDK languages
Perfect design system
```

None of these fix the core feature-flag problem.

The important engineering depth is:

```text
Evaluation correctness
+
Fast reads
+
Realtime updates
+
Safe fallbacks
+
Targeting
+
Auditability
```

---

# 53. Recommended Architecture For Your Current Skill Level

Keep it as a **modular monolith first**.

```text
Node.js / Express
       |
       ├── Auth Module
       ├── Project Module
       ├── Flag Module
       ├── Targeting Module
       ├── SDK Module
       ├── Audit Module
       └── Analytics Module
              |
      +-------+-------+
      |               |
   MongoDB          Redis
```

Then run multiple API instances during testing to demonstrate Pub/Sub.

You do not need actual microservices to prove distributed cache invalidation.

---

# 54. Why This Project Is Valuable

This project can demonstrate several things at once:

### Backend

- REST API design
- authentication
- authorization
- session handling
- data modelling
- validation

### Distributed systems

- Redis caching
- cache invalidation
- Pub/Sub
- consistency
- multi-instance synchronization

### Algorithms

- deterministic hashing
- percentage bucketing
- rule evaluation
- precedence systems

### Realtime systems

- WebSockets / SSE
- live configuration updates
- reconnect handling

### Developer tooling

- SDK design
- API keys
- fallback behaviour
- configuration management

### Production engineering

- audit logging
- monitoring
- rate limiting
- CI/CD
- Docker
- testing

This is exactly why FlagForge can become stronger than a normal CRUD MERN project.

---

# 55. Interview Explanation

A concise answer:

> FlagForge is a developer-first feature flag management platform. Applications integrate through an SDK and can check whether a feature is enabled for a particular user. Flag configurations are persisted in the main database and cached in Redis for low-latency evaluation. The targeting engine supports explicit users, segments, attribute rules, and deterministic percentage rollouts. When a developer changes a flag, the control plane persists the change, updates the cache, and publishes an invalidation event through Redis Pub/Sub. Backend instances receive the event and propagate the new configuration to connected SDKs through a realtime stream, allowing features to be enabled, gradually rolled out, or killed without redeploying the application. Audit logs record configuration changes and evaluation metrics power the dashboard.

---

# 56. Best Live Demo Flow

Demo these exact steps:

```text
1. Login to FlagForge.
2. Open production environment.
3. Create "new-checkout".
4. Keep it disabled.
5. Demo store shows old checkout.
6. Turn flag ON for 10%.
7. Show deterministic user bucketing.
8. Target one specific premium user.
9. That user immediately receives new checkout.
10. Increase rollout to 50%.
11. Change another browser/session user and show consistent buckets.
12. Press kill switch.
13. Demo app switches back instantly without reload/redeploy.
14. Open Audit Log.
15. Show every rollout/toggle change.
16. Open analytics and show ON/OFF evaluation counts.
```

This demonstrates almost the entire architecture in a few minutes.

---

# 57. Final Priority Board

## P0 — Do immediately

- [ ] Remove `.env` from Git
- [ ] Rotate secrets if exposed
- [ ] bcrypt/argon2 password hashing
- [ ] access-token middleware
- [ ] protect flag write routes
- [ ] CORS/env cleanup
- [ ] validation

## P1 — Core product

- [ ] project model
- [ ] environments
- [ ] flag key
- [ ] targeting engine
- [ ] segments
- [ ] consistent percentage rollout

## P1 — System design

- [ ] Redis cache
- [ ] Redis Pub/Sub
- [ ] cache invalidation
- [ ] realtime streaming
- [ ] safe fallback

## P1 — Developer experience

- [ ] SDK keys
- [ ] Node SDK
- [ ] demo application

## P2 — Product depth

- [ ] audit logs
- [ ] evaluation analytics
- [ ] Recharts dashboard
- [ ] activity feed

## P2 — Engineering quality

- [ ] testing
- [ ] Docker
- [ ] GitHub Actions
- [ ] production deployment
- [ ] detailed README

## P3 — Stretch

- [ ] multivariate flags
- [ ] scheduled rollouts
- [ ] approval workflow
- [ ] webhooks
- [ ] OpenFeature provider

---

# 58. Final Assessment

## Current version

**Rating: ~6/10 as a working project foundation**

Why?

The repository already proves:

```text
Auth
Sessions
Flag CRUD
Percentage rollout
Evaluation
Frontend dashboard
```

But right now it is still closer to:

> **"A feature-flag CRUD dashboard with percentage evaluation"**

than:

> **"A production-style feature management platform."**

---

## After P0 + P1

Expected quality:

**8/10**

You will have:

```text
real targeting
environments
Redis
Pub/Sub
realtime updates
SDK
```

That is already a strong internship/placement project.

---

## After full roadmap

Expected quality:

**9+/10 portfolio project**

At that point you can confidently explain:

```text
Control Plane vs Data Plane
Cache invalidation
Pub/Sub
Consistent hashing
Realtime distribution
Targeting engine
Fallback strategies
SDK architecture
Auditability
Multi-tenant authorization
```

That is the real value of FlagForge.

---

# 59. The Exact Next Step

Do **not** start Redis immediately.

First finish this sequence:

```text
1. Security cleanup
2. Access-token middleware
3. Protect flag APIs
4. Add project + environment
5. Change `name` into display name + immutable flag `key`
6. Build targeting engine
7. THEN add Redis
```

Reason:

Redis should cache your **final flag configuration shape**.

If you add Redis before redesigning flags/projects/environments, you will end up rewriting the cache layer.

---

# 60. Final Target Stack

Based on your current repository, I recommend this final stack:

```text
Frontend
React
Vite
Tailwind CSS
Framer Motion
Recharts
Axios

Backend
Node.js
Express

Primary Database
MongoDB + Mongoose

Cache / Messaging
Redis
Redis Pub/Sub

Realtime
Socket.IO or SSE

Authentication
JWT Access Token
Rotating Refresh Token
HttpOnly Cookies
bcrypt / argon2

Developer Integration
Node.js SDK
Environment SDK Keys

Testing
Vitest/Jest
Supertest

DevOps
Docker
GitHub Actions
Vercel
Railway / Render / Fly.io
MongoDB Atlas
Upstash / Redis Cloud
```

---

# Conclusion

Beacon already has the correct first layer: authentication, sessions, flag CRUD, deterministic rollout evaluation, and a usable React dashboard.

The next stage should **not** be adding random features. The project should now be turned into a proper feature-management system around five core engineering ideas:

```text
1. Targeting Engine
2. Redis Cache
3. Realtime Propagation
4. Developer SDK
5. Audit + Analytics
```

If those five pieces are implemented properly, FlagForge becomes a project that demonstrates much more than MERN CRUD—it becomes a solid **backend + system design + distributed systems + developer tooling** portfolio project.
