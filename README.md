# 🎓 CampusReserve

A full-stack **Smart Campus Resource Management and Booking Platform** built to streamline booking and managing campus facilities such as classrooms, laboratories, seminar halls, study cabins, and conference rooms.

**Live Demo:** [https://campusreserve-2xmm.onrender.com/](https://campusreserve-2xmm.onrender.com/)

---

##  Key Features

- **Role-Based Authentication & Access Control (RBAC)**
  - Secure signup and login with **JWT** (Access & Refresh tokens) and **bcrypt** password hashing.
  - Dedicated dashboards and permissions for **Students**, **Faculty**, and **Administrators**.
    
- **Smart Resource & Availability Management**
  - Browse, search, and filter rooms by category, capacity, and real-time availability (`Available`, `Booked`, `Maintenance`).
  - Dynamic availability calculation based on active/pending bookings and maintenance schedules.
  - Full Admin CRUD for managing campus resources.

- **Booking Workflow & Double-Booking Prevention**
  - Conflict detection to prevent overlapping reservations.
  - Slot locking to protect against concurrent double-booking requests.
  - Validation against campus operating hours, minimum/maximum booking durations, and advance booking windows.
  - Admin approval/rejection workflow, user cancellation policies, and automated completion tracking for past bookings.

---

##  Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database & ODM:** MongoDB (Atlas), Mongoose
- **Authentication & Security:** JSON Web Tokens (JWT), bcrypt, cookie-parser, CORS

---


## Run Locally

### 1. Clone the repository
```bash
git clone https://github.com/kalolaTej/CampusReserve.git
cd CampusReserve/backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create `backend/.env` using `backend/.env.example`:

### 4. Create an Admin account
```bash
npm run seed:admin admin@campusreserve.edu Admin@123 "System Admin"
```

### 5. Start the application
```bash
npm run dev
```

Open **`http://localhost:8000`** in your browser.

---

## 👨‍💻 Author

**Tej Kalola**

- GitHub: [https://github.com/kalolaTej](https://github.com/kalolaTej)
- LinkedIn: [https://www.linkedin.com/in/tej-kalola-1b58bb31a/](https://www.linkedin.com/in/tej-kalola-1b58bb31a/)

⭐ If you found this project helpful, consider giving it a star!
