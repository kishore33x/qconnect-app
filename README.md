# 🏥 QConnect – Digital Queue Management System

QConnect is a full-stack hospital queue management platform designed to reduce physical waiting lines and streamline appointment handling through digital queue tracking and token management.

Built using React.js, Tailwind CSS, Node.js, Express.js, MongoDB, and JWT Authentication, the platform provides separate dashboards for patients and doctors, enabling efficient appointment scheduling and queue management.

---

## 📌 Problem Statement

In many Tier-2 and Tier-3 cities, hospitals still rely on manual queues and paper-based appointment systems. Patients often spend hours waiting without visibility into their queue status, while doctors struggle with managing appointments efficiently.

QConnect provides a lightweight digital solution that enables patients to book appointments online and track their queue position while allowing doctors to manage appointments and tokens through a modern dashboard.

---

## 🚀 Features

### 👨‍⚕️ Doctor Features

- Doctor Registration & Login
- Secure JWT Authentication
- Doctor Dashboard
- View Today's Appointments
- Approve Appointments
- Reject Appointments
- Mark Consultation as Completed
- Manage Availability Status
- Queue Monitoring
- Token Management

### 🧑‍🤝‍🧑 Patient Features

- Patient Registration & Login
- Secure Authentication
- Book Appointments
- Select Preferred Doctor
- View Token Number
- Track Queue Position
- Cancel Appointments
- Appointment History
- Profile Management

### 📊 Dashboard Features

- Total Appointments
- Pending Appointments
- Completed Appointments
- Today's Queue Count
- Queue Snapshot
- Active Token Tracking

### 🔒 Security Features

- JWT Authentication
- Password Hashing with bcrypt
- Protected Routes
- Role-Based Authorization
- Secure API Access

---

## 🛠️ Tech Stack

### Frontend

- React.js
- Tailwind CSS
- React Router DOM
- Axios
- React Icons

### Backend

- Node.js
- Express.js
- JWT Authentication
- bcryptjs
- Mongoose

### Database

- MongoDB Atlas

### Development Tools

- VS Code
- Git
- GitHub
- Postman / Bruno

---

## 🏗️ System Architecture

```text
Frontend (React + Tailwind CSS)
            │
            ▼
      REST APIs
            │
            ▼
Backend (Node.js + Express.js)
            │
            ▼
 Authentication (JWT)
            │
            ▼
      MongoDB Atlas
```

---

## 📂 Project Structure

```bash
QConnect/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── doctor/
│   │   │   └── patient/
│   │   ├── services/
│   │   ├── context/
│   │   ├── routes/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── config/
│   ├── server.js
│   └── package.json
│
├── screenshots/
├── README.md
└── .gitignore
```

---

## 📋 Database Models

### Patient

```javascript
{
  name: String,
  email: String,
  password: String,
  phone: String
}
```

### Doctor

```javascript
{
  name: String,
  specialization: String,
  email: String,
  password: String
}
```

### Appointment

```javascript
{
  patientId: ObjectId,
  doctorId: ObjectId,
  appointmentDate: Date,
  tokenNumber: Number,
  queuePosition: Number,
  status: String
}
```

### Appointment Status

```text
pending
approved
rejected
completed
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/QConnect.git

cd QConnect
```

---

### 2️⃣ Backend Setup

```bash
cd backend

npm install
```

Create a `.env` file:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key
```

Start Backend Server:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

---

### 3️⃣ Frontend Setup

```bash
cd frontend

npm install
```

Start Frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 🔌 API Endpoints

### Authentication

#### Patient

```http
POST /api/auth/patient/register
POST /api/auth/patient/login
```

#### Doctor

```http
POST /api/auth/doctor/register
POST /api/auth/doctor/login
```

---

### Appointment APIs

```http
POST   /api/appointments
GET    /api/appointments
GET    /api/appointments/:id
PUT    /api/appointments/:id
DELETE /api/appointments/:id
```

---

### Queue APIs

```http
GET /api/queue
PUT /api/queue/next
PUT /api/queue/complete
```

---

## 🎯 Workflow

### Patient Flow

```text
Register
   ↓
Login
   ↓
Book Appointment
   ↓
Receive Token
   ↓
Track Queue Position
   ↓
Visit Doctor
```

### Doctor Flow

```text
Register/Login
      ↓
View Appointments
      ↓
Approve Patient
      ↓
Manage Queue
      ↓
Call Next Token
      ↓
Mark Completed
```

---

## 📸 Screenshots

### Doctor Dashboard

Add your screenshot:

```markdown
![Doctor Dashboard](./screenshots/doctor-dashboard.png)
```

### Patient Dashboard

```markdown
![Patient Dashboard](./screenshots/patient-dashboard.png)
```

### Queue Management

```markdown
![Queue Management](./screenshots/queue-management.png)
```

---

## 🌟 Future Enhancements

- Real-Time Queue Updates using Socket.IO
- SMS Notifications
- Email Notifications
- Online Payments
- Hospital Admin Dashboard
- Multi-Hospital Support
- Mobile Application
- Video Consultations

---

## 📚 Learning Outcomes

- MERN Stack Development
- REST API Design
- JWT Authentication
- MongoDB Data Modeling
- Role-Based Authorization
- React State Management
- Responsive UI Development
- Healthcare Workflow Digitization