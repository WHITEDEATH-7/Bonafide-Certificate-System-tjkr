# Bonafide Certificate System

A web-based application for managing bonafide certificate requests in a college. Students can submit requests online, which are reviewed through a two-step approval workflow (HOD → Registrar) before the final certificate becomes available for download.

## Features

- Role-based access for Students, HODs, and Registrars
- Online bonafide certificate request submission with document upload
- Two-step approval workflow (HOD review → Registrar final approval)
- Department-based request filtering for HODs
- Auto-generated PDF certificates with college branding
- Configurable per-semester application limits
- Document/receipt preview support (images and PDFs)
- Secure authentication with role-separated login

## Tech Stack

**Backend**
- Node.js + Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing
- Cloudinary for file storage

**Frontend**
- React.js
- Tailwind CSS
- React Router

## Project Structure

```
├── server.js                  # Backend entry point
├── config/                    # Database & Cloudinary configuration
├── middleware/                # Authentication middleware
├── models/                    # MongoDB schemas (User, Request, Settings)
├── routes/                    # API routes (auth, requests, admin)
└── client/                    # React frontend
    └── src/
        ├── pages/              # Application pages
        ├── components/         # Reusable UI components
        ├── context/             # Auth context provider
        └── utils/                # Helper functions (axios, PDF generator)
```

## Getting Started

### Prerequisites

- Node.js v18 or higher
- MongoDB (local installation or a MongoDB Atlas account)
- A Cloudinary account (free tier works) for file uploads

### Installation

1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/bonafide-certificate-system.git
cd bonafide-certificate-system
```

2. Install backend dependencies

```bash
npm install
```

3. Install frontend dependencies

```bash
cd client
npm install
cd ..
```

4. Create a `.env` file in the project root (use `.env.example` as a reference)

```env
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
FRONTEND_URL=http://localhost:3000
```

> Never commit your real `.env` file. It is excluded via `.gitignore`.

5. Run the backend server

```bash
node server.js
```

6. Run the frontend (in a separate terminal)

```bash
cd client
npm start
```

The app will be available at `http://localhost:3000`, with the backend API running on `http://localhost:5000`.

## User Roles

| Role | Capabilities |
|---|---|
| Student | Submit bonafide requests, track status, download approved certificate |
| HOD | Review and forward department requests to the Registrar |
| Registrar | Final approval, certificate generation, system settings management |

## Approval Workflow

```
Student submits request
        ↓
HOD reviews → Approves (forwards) or Rejects
        ↓
Registrar reviews → Approves (final) or Rejects
        ↓
Certificate becomes available for download
```

## Environment Variables

See `.env.example` for the full list of required environment variables. None of the values in that file are real — replace them with your own credentials before running the project.

## License

This project was built as an academic project for educational purposes.

## Contributing

This is a college project and not actively maintained for external contributions, but feel free to fork it for your own learning or institution's use.
