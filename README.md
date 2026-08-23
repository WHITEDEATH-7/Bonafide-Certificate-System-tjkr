# Bonafide Certificate Management System

A multi-level approval system for university bonafide certificate requests built with the MERN stack.

## Features

- **Student Portal**: Submit bonafide requests with document upload
- **HOD Panel**: Review and recommend student applications
- **Registrar Panel**: Final approval and certificate generation
- **PDF Generation**: Automated certificate creation with verification QR codes
- **Status Tracking**: Real-time application progress monitoring

## Tech Stack

- **Backend**: Node.js, Express.js, MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **File Storage**: Cloudinary
- **Frontend**: React, Tailwind CSS (coming in Phase 2)

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)
- Cloudinary account (for file uploads)

### Backend Setup

1. Clone the repository
```bash
git clone <repository-url>
cd "Bonofide Project"
```

2. Install dependencies
```bash
npm install
```

3. Configure environment variables
```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env with your credentials:
# - MongoDB connection string
# - JWT secret key
# - Cloudinary credentials
```

4. Start the server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login (all roles)
- `POST /api/auth/register` - Register new user

### Student Routes
- `POST /api/requests/create` - Submit bonafide request
- `GET /api/requests/my-requests` - View own requests

### HOD Routes
- `GET /api/admin/hod/pending` - View pending requests
- `PATCH /api/admin/hod/approve/:id` - Recommend to Registrar
- `PATCH /api/admin/hod/reject/:id` - Reject request

### Registrar Routes
- `GET /api/admin/reg/pending` - View HOD-approved requests
- `PATCH /api/admin/reg/approve/:id` - Final approval
- `PATCH /api/admin/reg/reject/:id` - Reject request

### Admin
- `GET /api/admin/stats` - Dashboard statistics

## Approval Workflow

```
Student Submits → HOD Reviews → Registrar Approves → PDF Generated
   (SUBMITTED)   (PENDING_REGISTRAR)   (APPROVED)
```

## Project Structure

```
Bonofide Project/
├── config/
│   ├── db.js              # MongoDB connection
│   └── cloudinary.js      # File upload configuration
├── models/
│   ├── User.js            # User model (student/hod/registrar)
│   └── Request.js         # Bonafide request model
├── routes/
│   ├── auth.js            # Authentication routes
│   ├── requests.js        # Student request routes
│   └── admin.js           # HOD/Registrar routes
├── middleware/
│   └── auth.js            # JWT verification
├── server.js              # Express app entry point
├── package.json
└── .env                   # Environment variables
```

## Default User Roles

- **student**: Can submit and view own requests
- **hod**: Can review and recommend requests
- **registrar**: Can give final approval


## License

MIT
