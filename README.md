# Project: "Echo" - A PoC Email Tracker (Supabase Edition)

This project is a proof-of-concept email tracking tool. It uses a website-based composer to embed a tracking pixel into an email body. The backend is powered entirely by Supabase (Postgres Database and Edge Functions).

<!--
IMPORTANT:
- This tool cannot track 'deleted' or 'spam' actions.
- The 'forwarded' action is an inference based on a new IP/User-Agent.
- We will use the Supabase CLI for local development and deployment.
- Supabase project keys (URL and anon key) must be stored as environment variables in the frontend.
- The `track` function MUST be deployed with the `--no-verify-jwt` flag to be publicly accessible by email clients.
-->
<!--
This completes the core functionality of the proof-of-concept. The final optional step is to add automated tests with Cypress to ensure everything works together seamlessly.
-->

<!-- 
## Key Findings & Limitations
This proof-of-concept successfully demonstrates the core mechanics of email tracking via a pixel, but also reveals critical limitations imposed by modern email clients (like Gmail) for user privacy:

1.  **IP Address Masking:** The recipient's true IP address is hidden. The IP we record is that of the email provider's **Image Proxy** (e.g., a Google data center). This prevents accurate geolocation of the user.
2.  **User Agent Obfuscation:** The user's device, OS, and browser information is also hidden. The Image Proxy sends a generic, often fake, User Agent string. This prevents device fingerprinting.
3.  **Reliable Data:** The only data we can be 100% confident in is:
    *   That an **open event occurred**.
    *   The **timestamp** of that event.
    *   The **IP of the proxy** that fetched the image.

## Development Plan
... (all the plan content remains) ... -->


## Development Plan

### Phase 1: Supabase Backend Setup (In Progress)
- [X] Create a new project on Supabase.
- [X] Create the `tracking_events` table using the SQL Editor.
- [X] Initialize a local Supabase project using the CLI.
- [X] Create the `track` Edge Function to log events and serve a pixel.
- [X] Create the `status` Edge Function to retrieve tracking data.
- [X] Deploy the Edge Functions to the Supabase project.

### Phase 2: Frontend Composer
- [X] Set up a basic React application using Vite.
- [X] Build the main UI: Recipient, Subject, and Body fields.
- [X] Integrate a rich text editor (e.g., React-Quill).
- [X] Add the "Track this email" checkbox.
- [X] Create a "Prepare Email" button and "Copy to Clipboard" functionality.

### Phase 3: Integration
- [X] Create a new Supabase Edge Function `prepare-email` to handle pixel injection logic.
- [X] Connect the frontend "Prepare Email" button to the `prepare-email` function.
- [X] Display the final HTML from the function to the user.

### Phase 4: Tracking Dashboard
- [X] Create a new page/component in the React app for the dashboard.
- [X] Add a form to input an `email_id` to check its status.
- [X] Fetch data from the `status` Edge Function and display the actions.

### Phase 5: Automated End-to-End Testing
- [ ] Install and configure Cypress.
- [ ] Write a test script to simulate calling the deployed Supabase Functions and verifying the database state.