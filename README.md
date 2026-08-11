# ⚔️ CodeForge

CodeForge is a comprehensive, full-stack competitive programming platform designed for hosting and participating in algorithmic coding contests. It features an interactive code editor, dynamic problem sets, and robust administrative controls, allowing users to battle in real-time or practice data structures and algorithms independently.

## 🚀 Features

* **Interactive Code Editor Workspace:** Built-in environment for reading problem statements, writing logic, and testing solutions.
* **Custom Contest Hosting:** Create public or private contests with precise start and end times.
* **Private Battles:** Secure private contests with a generated 6-digit invite code.
* **Admin Controls:** Dedicated admin access for creating, categorizing, and managing the algorithmic problem library.
* **Algorithmic Problem Sets:** Dynamic rendering of DSA problems sorted by difficulty and points.
* **User Authentication:** Secure login, registration, and session management using JWT and Redis.

## 📸 Screenshots

*(Edit this file on GitHub and drag-and-drop your images under each heading)*

### 🏆 Contests & Hosting
**Contest Arena (Public & Hosted Contests)**
<img width="1314" height="806" alt="image" src="https://github.com/user-attachments/assets/7991d51d-8271-4c5e-9b10-87c9809b503c" />


**Host a New Contest**
<img width="1300" height="802" alt="image" src="https://github.com/user-attachments/assets/60288352-cf4a-41ef-9e3f-73db60bf5dc7" />


**Contest Details & Problems**
<img width="805" height="745" alt="image" src="https://github.com/user-attachments/assets/f0425f1d-d352-4088-92f3-f68232044814" />


### 💻 Problem Solving & Editor
**Problem Library**
<img width="1039" height="774" alt="image" src="https://github.com/user-attachments/assets/a30680c7-ca1b-4f17-9f4d-f0c0c3b632b0" />


**Interactive Code Editor Workspace**
<img width="1347" height="793" alt="image" src="https://github.com/user-attachments/assets/cd4c0ce3-2823-4443-97fb-ae27a028120e" />
<img width="1349" height="798" alt="image" src="https://github.com/user-attachments/assets/1f913dbb-6f47-4eca-a9b9-70252562b6a4" />
<img width="1345" height="814" alt="image" src="https://github.com/user-attachments/assets/bbe00c2c-31cb-4c0c-bf65-0e0a7bf58ad9" />
<img width="1344" height="808" alt="image" src="https://github.com/user-attachments/assets/51394f90-a89e-4a8a-b035-0d4acf560085" />


### ⚙️ Administration
**Admin Panel: Create a New Problem**
<img width="825" height="745" alt="image" src="https://github.com/user-attachments/assets/6d0a6a45-cf7c-4597-a2fc-bde0f760ad1c" />


## 🛠️ Tech Stack

**Frontend:**
* React.js (Vite)
* React Router
* Tailwind CSS / Custom CSS

**Backend:**
* Node.js & Express.js
* MySQL (Hosted on Aiven Cloud)
* Redis (Caching & Session management)
* JWT (Authentication)

---

## 💻 Local Setup & Installation

Follow these steps to run CodeForge on your local machine.

### 1. Clone the Repository

git clone [https://github.com/YOUR_GITHUB_USERNAME/codeforge.git](https://github.com/YOUR_GITHUB_USERNAME/codeforge.git)
cd codeforge

### 2. Database Setup (MySQL)
CodeForge uses MySQL. You can use a local instance or a cloud provider like Aiven.

Create a database named defaultdb (or your preferred name).

Locate your schema setup file.

Run the SQL script against your database to generate the required tables (users, contests, problems, contest_problems, etc.).

### 3. Backend Setup
Navigate to your backend directory (e.g., backend or sqa-backend):

Bash
cd backend
npm install
Create a .env file using the provided .env.example template.
Note for Aiven Cloud Users: Ensure you specify your DB_PORT (e.g., 19678) and enable SSL in your database connection pool configuration.

Code snippet
PORT=5000
DB_HOST=your_db_host
DB_PORT=your_db_port
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=defaultdb
JWT_SECRET=your_secret_key
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
Start the backend server:

Bash
npm run dev
### 4. Frontend Setup
Open a new terminal window and navigate to the frontend directory:

Bash
cd frontend
npm install
Start the Vite development server:

Bash
npm run dev
The application should now be running locally on http://localhost:5173.

## 🗺️ Roadmap & Future Improvements
Contest State Management: Restrict registration for contests where the end_time has already passed.

Past Contests Archive: Dedicated tab to move and review completed contests.

Live Timers: Real-time countdown clocks on active contest pages.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome!
