# 🏥 Pediatric Physical Therapy Center Management System

A full-stack clinic management web application built to streamline operations for pediatric physical therapy centers. It manages doctor records, patient intake, recurring session scheduling, and provides real-time financial reporting for center administration.

---

## ✨ Features

- **🔐 Authentication & Role Management:** Secure JWT authentication separating Admin and Doctor/Staff controls.
- **👨‍⚕️ Doctor Management:** Full CRUD operations to onboard therapists, manage specialties, and set hourly/session payouts.
- **👶 Patient Directory:** Detailed tracking of pediatric patients, diagnosis notes, guardian details, and primary therapist assignments.
- **📅 Session & Recurring Scheduling:** Flexible appointment engine supporting single-date visits and fixed weekly recurring slots.
- **📊 Real-time Financial Dashboard:** Dynamic report calculating gross session earnings, therapist payouts, operational expenses, and net profit/loss.
- **💸 Expense Tracker:** Internal logging of daily petty cash and center operational costs.

---

## 🛠️ Tech Stack & Tools

### **Backend**
- **Framework:** Python 3 / Django & Django REST Framework (DRF)
- **Database:** SQLite (Development) / PostgreSQL-ready
- **Authentication:** SimpleJWT (JSON Web Tokens)
- **CORS:** Django-CORS-Headers

### **Frontend**
- **Library:** React.js (Vite)
- **HTTP Client:** Axios
- **Routing & Navigation:** React State-driven UI tabs
- **Styling:** Custom Modular CSS / Inline Dynamic Styles

---

## 🚀 Getting Started

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ & npm

### 2. Backend Setup
```bash
# Clone repository
git clone [https://github.com/YOUR_USERNAME/pediatric-clinic-management-system.git](https://github.com/YOUR_USERNAME/pediatric-clinic-management-system.git)
cd pediatric-clinic-management-system

# Set up Virtual Environment
python3 -m venv venv
source venv/bin/activate   # On Windows use: venv\Scripts\activate

# Install dependencies
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers

# Run Migrations
python manage.py makemigrations
python manage.py migrate

# Create Superuser (Admin)
python manage.py createsuperuser

# Start Server
python manage.py runserver
