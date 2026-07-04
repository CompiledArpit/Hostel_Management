# 🌌 AURA (Artificial Universal Roommate & Administration)
### Smart AI Hostel Management System

AURA is a professional, resume-worthy, full-stack smart hostel management system featuring a high-end futuristic glassmorphic UI/UX. Built with a modern Node.js/Express.js backend, MongoDB, and React.js/Tailwind CSS, AURA handles everything from role-based workflows to real-time WebSockets and custom AI models.

---

## 🚀 Key Modules & Capabilities

### 🔐 1. Authentication & Role-Based Access Control (RBAC)
* **Dual Gateways**: Separate secure login interfaces for Students, Wardens, and Admins.
* **JWT Cryptography**: Signed stateless cookies/local storage authentication with robust middleware path protection.
* **Futuristic Registration**: Dynamic student profiles where they define their circadian patterns, study habits, diet, and interest tags for downstream neural roommate matching.

### 🎓 2. Student Dashboard
* **AI Roommate Compatibility Matching**: Vector compatibility scoring analyzing sleep schedule, study habits, diet, and shared interests.
* **Real-time Complaint Handling & NLP Classification**: Instant ticket submissions automatically labeled for category and priority by an AI Classifier.
* **Mess Menu Planner**: Interactive schedule showcasing breakfast, lunch, and dinner menus.
* **QR ID & Passes**: Personal secure QR profile identifiers for contactless check-ins.
* **AURA Cognitive Core AI Chatbot**: A floating glassmorphic chat drawer backed by Google's Gemini LLM (with offline mock fallbacks).
* **Leaves Management**: Direct outbound leave requests tracked live.

### 👮 3. Warden Dashboard
* **Daily Attendance Registry**: Interactive lists to log daily student attendance statuses (Present, Absent, Late).
* **Outbound Leaves Reviewer**: Responsive interface to approve or reject student leaves with warden notes.
* **Emergency Broadcast Siren**: System-wide WebSocket broadcast that overrides student dashboards instantly during drills or alarms.

### 📊 4. Admin Dashboard
* **Analytics Center**: Rich telemetry metrics rendered in realtime via **Recharts** (room occupancy distributions, monthly billing trends, check-in ratios).
* **User & Warden Registry Manager**: Comprehensive tables to create, read, update, and delete accounts.
* **Room Matrix Allocator**: Vector grids visualizing roommate compatibility scores before final physical room mapping.
* **Fees & Billing Ledger**: Comprehensive logs to view, edit, or mark hostel fee payments as Paid or Pending.

---

## 🛠️ Technology Stack

* **Backend**: Node.js, Express.js, Socket.io, Mongoose (MongoDB ODM), JWT, PDFKit, QRCode, Google Gemini AI SDK.
* **Frontend**: React (Vite-based), Tailwind CSS v3, Recharts, Framer Motion, Lucide-React.
* **Database**: MongoDB Server Community Edition (running locally on port `27017`).

---

## 🔑 Demo Login Credentials
Seed script generates realistic profiles for immediate sign-in:

| Role | Email | Password | Wing / Special Access |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@aura.com` | `admin123` | Master Dashboard Controls |
| **Warden (Wing A)** | `wardena@aura.com` | `warden123` | Wing A Student Monitoring |
| **Warden (Wing B)** | `wardenb@aura.com` | `warden123` | Wing B Student Monitoring |
| **Student (Wing A)** | `arpit@aura.com` | `student123` | Room A-101 (Fully Paid) |
| **Student (Wing A)** | `jane@aura.com` | `student123` | Room A-102 (Billing Pending) |
| **Student (Wing B)** | `alex@aura.com` | `student123` | Room B-101 (Fully Paid) |

---

## ⚙️ Running Locally

### Prerequisites
* **Node.js** (LTS v24.15.0 has been installed on this system)
* **MongoDB Server** (Running locally as a Windows Service on port `27017`)

### Step 1. Clone & Setup
The project structure is pre-configured and ready:
```
Project/
├── backend/
│   ├── config/       # DB & WebSocket connections
│   ├── controllers/  # Auth, Student, Warden, Admin, and AI logic
│   ├── models/       # 9 Mongoose schemas
│   ├── routes/       # Protected REST endpoints
│   └── server.js     # Express App & Server Listener
└── frontend/
    ├── src/
    │   ├── components/ # Sidebar, Header, ChatBot, ProtectedRoute
    │   ├── context/    # JWT Auth & WebSockets State Provider
    │   ├── pages/      # Dashboards & Gateway pages
    │   └── App.jsx     # Route mappings & Shell
```

### Step 2. Run Database Seeding
To populate realistic interactive data, run the seeder:
```bash
cd backend
npm run seed
```

### Step 3. Start Backend Server
```bash
cd backend
npm run dev
```
*Backend operates at: `http://localhost:5000`*

### Step 4. Start Frontend Dev Server
In a new terminal window:
```bash
cd frontend
npm run dev
```
*Frontend operates at: `http://localhost:5173`*

---

## 🌌 AURA Design Aesthetics & Micro-animations
AURA is designed to feel high-end, futuristic, and premium:
* **Cyber Gradients**: Radial gradient background meshes shifting with the dark-theme palette.
* **Glassmorphic Panels**: Glass panes using backdrop-filter blur, thin translucent borders, and subtle glowing cyan shadows.
* **Smooth Micro-animations**: Framer Motion tab transitions, hovering grid card translations, and bouncing active chatbot buttons.
* **Emergency Override Overlay**: Blinking alarms and broadcast alerts with custom audio/siren cues for critical notifications.
