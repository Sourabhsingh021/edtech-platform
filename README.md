# SkillBridge – Online Learning Platform

### Learn. Build. Grow.

SkillBridge is a full-stack EdTech platform built using the MERN stack. It provides a platform where students can explore and enroll in courses, instructors can create and manage courses, and administrators can oversee platform activities.

🔗 **Live Demo:** https://edtech-platform-blush.vercel.app

---

## 📸 Application Preview

### 🏠 Home Page

![SkillBridge Home Page](https://github.com/user-attachments/assets/2e3fff06-d5fa-4401-ab61-a22c23b9735f)

### 🔐 Authentication

Users can create an account and securely log in to access the platform.

| Login Page | Signup Page |
|---|---|
| ![Login Page](https://github.com/user-attachments/assets/5f9f2d1b-56b5-4f3d-9a88-2ed0b32644d2) | ![Signup Page](https://github.com/user-attachments/assets/e49a3514-666d-4d12-b7ae-2e20f1b77cb0) |

### 🎓 Student Experience

Students can explore courses, manage their learning experience, and access their enrolled courses.

| Student Dashboard | My Courses |
|---|---|
| ![Student Dashboard](https://github.com/user-attachments/assets/67364b86-10ac-4d08-9186-017f92fb45c1) | ![My Courses](https://github.com/user-attachments/assets/1c8826ba-a7fe-4021-811a-fc627cdedecc) |

### 👨‍🏫 Instructor Experience

Instructors can access their dashboard and manage their courses.

![Instructor Dashboard](https://github.com/user-attachments/assets/9b1feed5-0f50-48e2-adbc-62a58648a7ce)

### 🛠️ Admin Experience

Administrators have access to dedicated management interfaces for overseeing the platform.

| Admin Dashboard | Admin Management |
|---|---|
| ![Admin Dashboard](https://github.com/user-attachments/assets/81fc04eb-18f3-4d1d-be1b-c988e8f10496) | ![Admin Management](https://github.com/user-attachments/assets/a1d44ae4-5554-45ab-b05d-d5273fe0da13) |

---

## ✨ Key Features

### Authentication & Authorization
- User registration and login.
- OTP-based email verification.
- JWT-based authentication.
- HTTP-only cookie-based session management.
- Role-based access control for Students, Instructors, and Admins.
- Protected routes.

### Student Features
- Browse and explore available courses.
- View course details and curriculum.
- Enroll in courses.
- Access student dashboard.

### Instructor Features
- Dedicated instructor dashboard.
- Create and manage courses.
- Organize course content and curriculum.
- Manage course information.

### Admin Features
- Dedicated admin interface.
- Platform management functionality.

### Additional Features
- Razorpay payment gateway integration.
- Cloudinary integration for media uploads.
- Nodemailer for email communication.
- Responsive user interface.

---

## 🧰 Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| State Management | Redux Toolkit |
| Routing | React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, HTTP-only Cookies |
| Payments | Razorpay |
| Media Storage | Cloudinary |
| Email Service | Nodemailer |
| Deployment | Vercel, Render |

---

## 🏗️ Project Architecture

```text
SkillBridge/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── slices/
│       ├── hooks/
│       ├── utils/
│       └── App.jsx
│
└── backend/
    ├── src/
    │   ├── config/
    │   ├── controllers/
    │   ├── middleware/
    │   ├── models/
    │   ├── routes/
    │   ├── utils/
    │   └── server.js
    └── package.json
```

---

## ⚙️ Getting Started

Follow these instructions to run SkillBridge locally.

### Prerequisites

- Node.js
- npm
- MongoDB database
- Cloudinary account
- Razorpay account (for payment integration)

### 1. Clone the Repository

```bash
git clone https://github.com/Sourabhsingh021/edtech-platform.git

cd edtech-platform
```

### 2. Backend Setup

```bash
cd backend

npm install
```

Create a `.env` file inside the `backend` directory:

```env
PORT=5000
NODE_ENV=development

MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

MAIL_HOST=your_mail_host
MAIL_PORT=your_mail_port
MAIL_USER=your_mail_user
MAIL_PASS=your_mail_password

CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
FOLDER_NAME=your_folder_name

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Start the frontend:

```bash
npm run dev
```

The application should now be available at:

```text
http://localhost:5173
```

---

## 🔐 Security

- Password hashing.
- JWT-based authentication.
- HTTP-only cookies.
- Role-based authorization.
- Protected backend routes.
- Environment variables for sensitive credentials.

---

## 🚀 Deployment

SkillBridge is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

The frontend uses Vercel rewrites to proxy API requests to the backend, helping maintain same-origin cookie behavior.

---

## 👨‍💻 Author

**Sourabh Singh**

Master of Computer Applications (MCA) – Computer Science

- GitHub: https://github.com/Sourabhsingh021
- LinkedIn: https://www.linkedin.com/in/sourabh-singh-13aa85184/

---

⭐ If you find this project interesting, consider giving the repository a star!
