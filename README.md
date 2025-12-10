# Patient Portal - Medical Document Management System

A full-stack web application that allows patients to upload, view, download, and manage their medical documents (PDFs).

## Features

- Upload PDF documents
- View all uploaded documents
- Download documents
- Delete documents
- Real-time feedback on operations

## Tech Stack

### Frontend
- React 18 with Vite
- Modern ES6+ JavaScript
- CSS for styling
- Fetch API for HTTP requests

### Backend
- Node.js with Express
- SQLite database
- Multer for file uploads
- CORS enabled

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd patient-portal
```

### 2. Setup Backend

```bash
cd backend
npm install
npm start
```

The backend server will run on `http://localhost:3000`

### 3. Setup Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:5173`

## API Endpoints

### Upload Document
```bash
curl -X POST http://localhost:3000/documents/upload \
  -F "file=@/path/to/document.pdf"
```

### List All Documents
```bash
curl http://localhost:3000/documents
```

### Download Document
```bash
curl http://localhost:3000/documents/1 -o document.pdf
```

### Delete Document
```bash
curl -X DELETE http://localhost:3000/documents/1
```

## Project Structure

```
patient-portal/
├── README.md
├── design.md
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── db.js
│   └── uploads/
└── frontend/
    ├── package.json
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        └── api.js
```

## Database Schema

```sql
CREATE TABLE documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  filename TEXT NOT NULL,
  filepath TEXT NOT NULL,
  filesize INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Usage

1. Start both backend and frontend servers
2. Open browser to `http://localhost:5173`
3. Click "Choose File" to select a PDF
4. Click "Upload" to upload the document
5. View uploaded documents in the list
6. Use "Download" or "Delete" buttons to manage documents

## Development

### Backend Development
The backend uses Express.js and stores files in the `uploads/` directory. File metadata is stored in SQLite database.

### Frontend Development
The frontend is built with React and Vite for fast development and hot module replacement.

## License

MIT