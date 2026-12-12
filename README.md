
# JobPortal MERN

A full-stack job portal application built using the MERN stack. The platform connects candidates with recruiters and supports job posting, job searching, applications, resume management, and application tracking.

## 🌐 Live Demo

**JobPortal is deployed and accessible online!**

- **Live Website:** https://jobportal-frontend-qulr.onrender.com
- **Backend API:** https://jobportal-mern-ejkp.onrender.com
- **GitHub Repository:** https://github.com/Karthikm-10/JobPortal-MERN

Explore the application as a Candidate or Recruiter to experience the job search, job posting, and application management workflows.

## 📸 Application Screenshots

### 🏠 Home Page
![JobPortal Home Page](screenshots/home.png)

### 💼 Jobs Listing
![Jobs Listing](screenshots/jobs.png)

### 👤 Candidate Dashboard
![Candidate Dashboard](screenshots/candidate-dashboard.png)

### 🏢 Recruiter Dashboard
![Recruiter Dashboard](screenshots/recruiter-dashboard.png)

## Features

### Authentication & Security
- Candidate and recruiter registration
- Login using JWT authentication
- Password hashing with bcrypt
- Forgot password and password reset through email
- Role-based access control
- Protected frontend routes and backend APIs
- Rate limiting for authentication and password reset endpoints
- Input validation using express-validator
- Security headers using Helmet
- Restricted CORS configuration

### Candidate Features
- Candidate dashboard with application statistics
- Candidate profile management
- Profile completion percentage
- Skills, education, experience, phone, and location management
- Resume upload (PDF)
- Resume viewing and downloading
- Browse and search jobs
- Filter jobs by location and job type
- View job details
- Apply for jobs with a cover letter
- Prevent duplicate applications
- Track application statuses

### Recruiter Features
- Recruiter dashboard
- Post job listings
- View recruiter-owned jobs
- Applicant counts for posted jobs
- Manage applicants
- View applicant information and cover letters
- View and download candidate resumes
- Update application statuses

## Tech Stack

### Frontend
- React
- Vite
- React Router
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Multer
- Nodemailer
- express-validator
- express-rate-limit
- Helmet
- CORS

## Project Structure

```text
JobPortal/
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── utils/
│       └── App.jsx
│
└── backend/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── uploads/
    ├── server.js
    └── .env
```

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Karthikm-10/JobPortal-MERN.git
cd JobPortal-MERN
```

### 2. Setup the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

EMAIL_USER=your_email_address
EMAIL_APP_PASSWORD=your_email_app_password

FRONTEND_URL=http://localhost:5173
```

Replace the placeholder values with your own credentials.

Start the backend server using the script configured in `backend/package.json`.

### 3. Setup the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will typically run at:

```text
http://localhost:5173
```

The backend API will typically run at:

```text
http://localhost:5000
```

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for JWT authentication |
| `EMAIL_USER` | Email account used to send password-reset emails |
| `EMAIL_APP_PASSWORD` | Email app password |
| `FRONTEND_URL` | Frontend URL used for CORS and password-reset links |

**Never commit your actual `.env` file or credentials to GitHub.**

## Application Roles

### Candidate
Candidates can create profiles, upload resumes, browse jobs, apply for positions, and track applications.

### Recruiter
Recruiters can post jobs, view applicants, access applicant resumes, and update application statuses.

## Application Flow

1. Recruiter registers and logs in.
2. Recruiter posts a job.
3. Candidates browse available jobs.
4. Candidates complete their profiles and upload resumes.
5. Candidates apply for jobs.
6. Recruiters review applicants.
7. Recruiters update application statuses.
8. Candidates track their application progress.

## Security

- Passwords are hashed before storage.
- JWT-based authentication.
- Role-based authorization.
- Authentication rate limiting.
- Input validation.
- Helmet security headers.
- CORS restrictions.
- Protected resume access.
- Environment variables for sensitive configuration.

## Future Improvements

- Deploy frontend and backend
- Cloud storage for resume uploads
- Tighten MongoDB Atlas network access for production
- PDF content/signature validation
- Additional automated testing
- Improve UI/UX with additional features

## Author

**Karthik M**

GitHub: [Karthikm-10](https://github.com/Karthikm-10)

---

Built as a full-stack MERN portfolio project.
