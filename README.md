

# SolvMed
### Healthcare Appointment & Telehealth Management Platform
SolvMed is a full-stack, role-based healthcare platform designed to simplify access to medical specialists and healthcare services. It aims to connect patients, doctors, and clinics through a centralized digital ecosystem for appointment management, consultation scheduling, and healthcare administration.
The platform is being developed with a focus on accessibility, secure authentication, efficient appointment management, and a user-friendly healthcare experience.
## Live Application
- **Frontend:** https://solvmed-client.vercel.app
- **Backend API:** https://solvmed-server.onrender.com
## Source Code
- **Client Repository:** https://github.com/tarekhasan-dev/solvmed-client
- **Server Repository:** https://github.com/tarekhasan-dev/solvmed-server
---
## Project Overview
SolvMed addresses common healthcare accessibility challenges by providing a digital platform where patients can discover healthcare providers and manage appointments.
The system follows a role-based architecture with three primary roles:
1. Patient (User)
2. Operator (Doctor / Clinic)
3. Admin
Each role has different permissions and responsibilities. The backend handles authentication, authorization, database operations, and API communication, while the frontend provides the user interface and role-specific dashboards.
## User Roles & Responsibilities
### 1. Patient (User)
Patients are the primary users of the platform. They can access healthcare services through their personal accounts.
Planned and platform-level capabilities include:
- Register and log in securely.
- Explore medical specialists and healthcare providers.
- Browse departments and medical specialties.
- Search doctors by specialty, location, and consultation fee.
- View doctor profiles and consultation availability.
- Request and manage appointments.
- Track appointment statuses.
- Review payment history.
- Manage personal profile information.
- Access AI-assisted initial healthcare guidance.
### 2. Operator (Doctor / Clinic)
Operators represent healthcare professionals and clinic providers who manage their services through a dedicated dashboard.
Planned and platform-level capabilities include:
- Create and manage professional profiles.
- Provide qualifications and medical registration information.
- Set consultation fees.
- Create and manage available appointment slots.
- View upcoming appointments and patient queues.
- Update appointment progress.
- Manage consultation schedules.
- Review appointment and revenue statistics.
- Manage clinic-related information.
### 3. Admin
Administrators manage the overall platform and maintain access control.
The administrative dashboard includes navigation for:
- Admin Dashboard
- Reports & Analytics
- User Management
- Doctor Management
- Clinic Management
- Appointments
- Departments
- Payments & Transactions
- Reviews & Moderation
- Support Tickets
- Roles & Permissions
- Activity Logs
- System Settings
The admin account is provisioned separately and public registration does not grant administrator privileges.
---
## How SolvMed Works
The intended healthcare workflow consists of the following stages:
1. **Account Registration:** Patients and healthcare providers create accounts.
2. **Authentication:** Users log in and access features according to their roles.
3. **Doctor Discovery:** Patients explore available specialists and departments.
4. **Appointment Scheduling:** Patients select a suitable consultation slot.
5. **Booking Management:** The backend validates appointment availability.
6. **Payment Processing:** Patients complete payments through a supported payment gateway.
7. **Consultation:** Doctors manage scheduled appointments.
8. **Administration:** Admins monitor users, doctors, appointments, and platform activities.
---
## Current Implementation Status
The following items have been implemented and verified during development:
- Next.js frontend application.
- Express and TypeScript backend application.
- MongoDB Atlas database connection.
- User, Doctor, Appointment, Availability, Payment, and Review data models.
- JWT-based authentication.
- Password hashing with bcryptjs.
- Patient account registration and login.
- Protected authentication endpoints.
- Role-based authorization middleware.
- Separate admin and doctor authorization checks.
- Admin account provisioning.
- Successful live admin authentication.
- Admin authorization verification.
- Admin dashboard access.
- Frontend and backend deployment.
Some advanced dashboard operations and platform features remain under development and should not be considered fully implemented unless verified.
## Planned Features & Development Roadmap
### Patient Features
- Specialist discovery and filtering.
- Doctor profile details.
- Appointment booking and cancellation.
- Appointment status tracking.
- Payment history and receipts.
- Patient profile management.
### Operator Features
- Doctor and clinic profile management.
- Availability and time-slot management.
- Appointment queue management.
- Consultation progress updates.
- Patient management.
- Earnings and performance analytics.
### Admin Features
- Doctor verification and approval.
- User and role management.
- Department management.
- Appointment monitoring.
- Payment transaction monitoring.
- Reviews and support moderation.
- Platform analytics.
### Additional Platform Capabilities
- AI Health Assistant for initial guidance.
- Google OAuth authentication.
- SSLCommerz or Stripe payment integration.
- Consultation invoices.
- Advanced reporting and analytics.
---
## Technical Stack
### Frontend
- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Framer Motion
- Lucide React
- Sonner
### Backend
- Node.js
- Express.js 5
- TypeScript
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- dotenv
- CORS
### Deployment
- Vercel for the frontend.
- Render for the backend.
- MongoDB Atlas for database hosting.
---
## Getting Started
### Prerequisites
Install the following tools:
- Node.js
- npm
- Git
- MongoDB Atlas account (for local backend development)
### 1. Clone the Repository
```bash
git clone https://github.com/tarekhasan-dev/solvmed-client.git
```
### 2. Navigate to the Project
```bash
cd solvmed-client
```
### 3. Install Dependencies
```bash
npm install
```
### 4. Configure Environment Variables
Create a `.env.local` file in the client project root.
```env
NEXT_PUBLIC_API_URL=https://solvmed-server.onrender.com
```
For local backend development, use the appropriate local API URL.
### 5. Start the Development Server
```bash
npm run dev
```
Open the following URL in your browser:
http://localhost:3000
### 6. Create a Production Build
```bash
npm run build
```
### 7. Run the Production Server
```bash
npm run start
```
---
## Available Scripts
| Command | Description |
|---|---|
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Builds the application for production |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint |
---
## Backend API
The backend is maintained in a separate repository.
**Repository:**  
https://github.com/tarekhasan-dev/solvmed-server
**Production API:**  
https://solvmed-server.onrender.com
**Health Check:**  
https://solvmed-server.onrender.com/api/health
The backend is responsible for authentication, authorization, database communication, and healthcare-related API operations.
---
## Environment Variables & Security
The client uses the following environment variable:
| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |
Sensitive configuration must never be committed to GitHub.
- Keep `.env.local` private.
- Never expose database connection strings.
- Never expose JWT secrets.
- Never commit payment gateway credentials or AI API keys.
- Never publish private administrator passwords.
---
## Security & Access Control
SolvMed uses JWT-based authentication and role-based authorization.
- Passwords are hashed using bcryptjs.
- Protected API routes require authentication.
- Role-specific endpoints validate user permissions.
- Public registration does not allow users to register directly as administrators.
- Sensitive environment configuration is kept outside version control.
---
## Project Purpose
SolvMed is developed as an academic full-stack web development project focused on healthcare accessibility, role-based system architecture, secure authentication, and digital appointment management.
The project will continue to evolve as additional healthcare features and integrations are implemented.

## License
Developed for academic assignment and educational purposes.

## Author

**Tarek Hasan**

## Test accounts

| Role | Email | Password |
|---|---|---|
| Patient | PATIENT_EMAIL | PATIENT_PASSWORD |
| Doctor | DOCTOR_EMAIL | DOCTOR_PASSWORD |
| Admin | ADMIN_EMAIL | ADMIN_PASSWORD |
