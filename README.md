# ResumeForge — Full-Stack Resume Builder

A complete resume builder web application built with PHP, MySQL, and vanilla JavaScript.

## Features
- **User Authentication** — Signup/Login/Logout with PHP sessions & bcrypt passwords
- **Resume Builder** — Form with Name, Title, Summary, Experience, Education, Skills, Projects, Contact
- **Drag & Drop** — Reorder resume sections dynamically (pure JS)
- **3 Templates** — Modern (two-column), Classic (traditional), Minimal (typographic)
- **Live Preview** — Real-time preview updates as you type
- **Export** — PDF (html2canvas + jsPDF) and Word DOCX (docx.js)
- **Save & Edit** — Resume data saved in MySQL as JSON
- **Theme Color** — Pick any accent color
- **Font Selection** — Choose from 4 professional fonts
- **Profile Photo** — Upload and display in resume

---

## Project Structure

```
resume-builder/
├── index.php              # Login/Signup landing page
├── dashboard.php          # Resume management dashboard
├── builder.php            # Main resume builder (split-screen UI)
├── config/
│   ├── db.php             # Database config & helper functions
│   └── schema.sql         # MySQL schema (run this first!)
├── api/
│   ├── auth.php           # Signup / Login / Logout
│   ├── resume.php         # Resume CRUD (list/get/save/delete)
│   └── upload.php         # Profile picture upload
├── css/
│   ├── auth.css           # Login/signup page styles
│   ├── dashboard.css      # Dashboard styles
│   ├── builder.css        # Builder UI styles
│   └── resume-templates.css # Template-specific styles
├── js/
│   ├── builder.js         # Core builder logic & state
│   ├── templates.js       # Template renderers (Modern/Classic/Minimal)
│   ├── drag.js            # Drag-and-drop section reordering
│   └── export.js          # PDF & DOCX export
└── uploads/
    └── avatars/           # Profile pictures stored here (auto-created)
```

---

## Setup Instructions (XAMPP)

### 1. Install XAMPP
Download from https://www.apachefriends.org/  
Start **Apache** and **MySQL** from the XAMPP Control Panel.

### 2. Copy Files
Copy the `resume-builder` folder to:
```
C:\xampp\htdocs\resume-builder\        (Windows)
/Applications/XAMPP/htdocs/resume-builder/  (Mac)
```

### 3. Create the Database
1. Open your browser and go to: http://localhost/phpmyadmin
2. Click **New** in the left panel → name the database `resume_builder` → Click Create
3. Click the `resume_builder` database → click the **SQL** tab
4. Paste the contents of `config/schema.sql` → click **Go**

### 4. Configure Database (if needed)
Open `config/db.php` and update if your MySQL credentials differ:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');    // your MySQL username
define('DB_PASS', '');        // your MySQL password (empty by default in XAMPP)
define('DB_NAME', 'resume_builder');
```

### 5. Run the App
Open your browser and go to:
```
http://localhost/resume-builder/
```

---

## Setup Instructions (WAMP / Laravel Herd / Other)

The process is the same — just place files in your web root and import the SQL schema.

---

## Usage

1. **Sign up** for a new account on the landing page
2. Click **New Resume** on the dashboard
3. Fill in your details in the left panel — preview updates live on the right
4. Use the **template switcher** in the top bar to change templates
5. **Drag** the ⠿ handle on each section to reorder them
6. Pick a **theme color** and **font** from the top bar
7. Click **Save** to persist your resume
8. Click **Export → Download PDF** or **Download Word** to export

---

## Technical Notes

- Passwords are hashed with bcrypt (cost factor 11)
- Resume data is stored as JSON in the `resume_data` column
- PDF export uses `html2canvas` to capture the preview div, then `jsPDF` to create the PDF
- DOCX export uses the `docx.js` library to generate a real Word document
- Drag-and-drop is pure vanilla JavaScript — no jQuery needed
- All templates are ATS-friendly (no complex CSS, plain text content)
- External CDN libraries used: jsPDF, html2canvas, docx.js, Google Fonts

---

## Browser Support
Works in all modern browsers: Chrome, Firefox, Safari, Edge.
