# Beacon Feature Flags Demo Guide

This document outlines the feature flags implemented in the **Drivio** application to demonstrate the capabilities of the **Beacon/Vestauth** Feature Flag SaaS. 
These flags are connected via real-time SSE (Server-Sent Events) so toggling them in the admin dashboard will instantly update the Drivio UI without page reloads.

## Implemented Feature Flags

To demonstrate the platform to your professor, create the following flags in your Beacon Admin Dashboard. **Ensure the flag keys exactly match the ones below.**

### 1. Surge Pricing
*   **Flag Key:** `surge-pricing`
*   **Location in App:** User Booking Page (`/user/book`)
*   **What it does:** When enabled, the estimated fare automatically increases by 1.5x. A red blinking "⚡ Surge" badge appears next to the "Book a Ride" header.
*   **Demo Value:** Shows how e-commerce/ride-sharing companies can instantly manipulate business logic and pricing without deploying code.

### 2. AI Matchmaking
*   **Flag Key:** `ai-matchmaking`
*   **Location in App:** Available Rides List (`/user/book` -> Step 2)
*   **What it does:** When enabled, the top driver recommendation gets a shiny "✦ AI PREDICTIVE MATCH" badge, and the header shows an "AI MATCHED" indicator.
*   **Demo Value:** Shows how algorithmic logic (e.g., standard vs AI matching) can be A/B tested or rolled out dynamically.

### 3. New Partner UI (Dark Mode)
*   **Flag Key:** `new-partner-ui`
*   **Location in App:** Partner Dashboard (`/partner/rides`)
*   **What it does:** When enabled, the bottom control sheet of the Partner (Driver) dashboard instantly switches from a light theme to a sleek, premium Dark Mode.
*   **Demo Value:** Demonstrates how cosmetic UI changes, theme updates, and component redesigns can be deployed safely behind a flag.

### 4. Enable Bike Rides
*   **Flag Key:** `enable-bike-rides`
*   **Location in App:** Vehicle Selection (`/user/book`)
*   **What it does:** When enabled, the "Bike" option appears in the vehicle list. If disabled, it disappears.
*   **Demo Value:** A classic feature flag use-case showing how entire features/services can be disabled globally during emergencies (e.g., stopping bike rides during heavy rain).

### 5. Enable Cargo Rides
*   **Flag Key:** `enable-cargo-rides`
*   **Location in App:** Vehicle Selection (`/user/book`)
*   **What it does:** Shows or hides the "Loading" and "Truck" options.

---

## How to add a new flag in the future

If you want to add a completely new flag to impress the professor further, you can do it easily in 2 steps:

1. **In the Next.js Component:**
   Import the `useFlags` hook and evaluate your flag key.

   ```javascript
   import { useFlags } from "@/components/FlagProvider";

   export default function MyComponent() {
     const { isFlagEnabled } = useFlags();

     return (
       <div>
         {isFlagEnabled("my-new-flag") && (
           <div className="bg-red-500 text-white">This is a new feature!</div>
         )}
       </div>
     );
   }
   ```

2. **In the Admin Panel:**
   Create a flag with the exact key (`my-new-flag`) and toggle it! The UI will update instantly via the SSE stream.
