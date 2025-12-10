# Design Document - Patient Portal

## 1. Tech Stack Choices

### Q1. Frontend Framework Choice
**Choice: React with Vite**

**Reasoning:**
- **React**: Most popular frontend library with excellent component reusability and large ecosystem
- **Vite**: Modern build tool offering extremely fast Hot Module Replacement (HMR) and optimized builds
- **Learning Curve**: React has extensive documentation and community support
- **Job Market**: High demand for React developers
- **Development Speed**: Component-based architecture speeds up development

### Q2. Backend Framework Choice
**Choice: Express.js (Node.js)**

**Reasoning:**
- **JavaScript Everywhere**: Same language for frontend and backend reduces context switching
- **Lightweight**: Minimal, unopinionated framework perfect for small to medium applications
- **Middleware Ecosystem**: Rich ecosystem with packages like Multer (file uploads) and CORS
- **Performance**: Non-blocking I/O makes it efficient for file operations
- **Easy Deployment**: Simple to deploy on various platforms

### Q3. Database Choice
**Choice: SQLite**

**Reasoning:**
- **Simplicity**: Zero configuration, serverless database
- **Local Development**: Perfect for development and small-scale applications
- **File-based**: Single file database, easy to backup and version control
- **No Setup Required**: No need to install separate database server
- **Sufficient for Requirements**: Handles metadata storage efficiently

**Trade-offs:**
- Not ideal for high-concurrency scenarios
- Limited to single server deployment
- For production with multiple servers, PostgreSQL would be better

### Q4. Scaling to 1,000 Users

**Changes Required:**

1. **Database**
   - Migrate from SQLite to PostgreSQL or MySQL
   - Add connection pooling
   - Implement database indexing on frequently queried fields
   - Add database read replicas for read-heavy workloads

2. **File Storage**
   - Move from local filesystem to cloud storage (AWS S3, Google Cloud Storage, Azure Blob)
   - Implement CDN for faster file delivery
   - Add file size limits and validation
   - Implement virus scanning for uploaded files

3. **Authentication & Authorization**
   - Implement proper user authentication (JWT, OAuth)
   - Add role-based access control
   - Implement session management
   - Add rate limiting per user

4. **Backend Architecture**
   - Deploy multiple backend instances behind a load balancer
   - Implement caching layer (Redis) for frequently accessed data
   - Add API rate limiting
   - Implement job queues for file processing (Bull, RabbitMQ)

5. **Security Enhancements**
   - HTTPS only
   - Input validation and sanitization
   - CSRF protection
   - File type validation beyond extension check
   - Implement virus/malware scanning
   - Add audit logging

6. **Monitoring & Logging**
   - Application Performance Monitoring (APM)
   - Error tracking (Sentry, Rollbar)
   - Structured logging
   - Health check endpoints
   - Metrics and alerting

7. **Infrastructure**
   - Containerization (Docker)
   - Orchestration (Kubernetes)
   - CI/CD pipeline
   - Automated testing
   - Backup and disaster recovery

## 2. Architecture Overview

### System Architecture

```
┌─────────────────┐
│   Web Browser   │
│   (Frontend)    │
└────────┬────────┘
         │ HTTP/REST
         │
┌────────▼────────┐
│  Express Server │
│   (Backend)     │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼──────┐
│SQLite │ │ uploads/│
│  DB   │ │ Folder  │
└───────┘ └─────────┘
```

### Component Flow

1. **Frontend (React)**
   - User interface for file operations
   - Sends HTTP requests to backend API
   - Displays data and handles user interactions

2. **Backend (Express)**
   - Receives API requests
   - Validates file types and sizes
   - Stores files in `uploads/` directory
   - Saves metadata to SQLite database
   - Returns responses to frontend

3. **Database (SQLite)**
   - Stores file metadata (id, filename, filepath, filesize, created_at)
   - Enables querying and managing file records

4. **File Storage (Local Filesystem)**
   - `uploads/` folder stores actual PDF files
   - Files named with timestamp to avoid conflicts

## 3. API Specification

### Endpoint 1: Upload Document
- **URL**: `/documents/upload`
- **Method**: `POST`
- **Content-Type**: `multipart/form-data`

**Request:**
```http
POST /documents/upload HTTP/1.1
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary

------WebKitFormBoundary
Content-Disposition: form-data; name="file"; filename="prescription.pdf"
Content-Type: application/pdf

[Binary PDF Data]
------WebKitFormBoundary--
```

**Success Response (200):**
```json
{
  "message": "File uploaded successfully",
  "document": {
    "id": 1,
    "filename": "prescription.pdf",
    "filepath": "uploads/1702234567890-prescription.pdf",
    "filesize": 245632,
    "created_at": "2025-12-10T10:30:00.000Z"
  }
}
```

**Error Response (400):**
```json
{
  "error": "Only PDF files are allowed"
}
```

### Endpoint 2: List All Documents
- **URL**: `/documents`
- **Method**: `GET`

**Request:**
```http
GET /documents HTTP/1.1
```

**Success Response (200):**
```json
{
  "documents": [
    {
      "id": 1,
      "filename": "prescription.pdf",
      "filepath": "uploads/1702234567890-prescription.pdf",
      "filesize": 245632,
      "created_at": "2025-12-10T10:30:00.000Z"
    },
    {
      "id": 2,
      "filename": "lab-results.pdf",
      "filepath": "uploads/1702234598765-lab-results.pdf",
      "filesize": 512000,
      "created_at": "2025-12-10T11:45:00.000Z"
    }
  ]
}
```

### Endpoint 3: Download Document
- **URL**: `/documents/:id`
- **Method**: `GET`

**Request:**
```http
GET /documents/1 HTTP/1.1
```

**Success Response (200):**
```http
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: attachment; filename="prescription.pdf"

[Binary PDF Data]
```

**Error Response (404):**
```json
{
  "error": "Document not found"
}
```

### Endpoint 4: Delete Document
- **URL**: `/documents/:id`
- **Method**: `DELETE`

**Request:**
```http
DELETE /documents/1 HTTP/1.1
```

**Success Response (200):**
```json
{
  "message": "Document deleted successfully"
}
```

**Error Response (404):**
```json
{
  "error": "Document not found"
}
```

## 4. Data Flow Description

### Q5. File Upload Process

**Step-by-Step Upload Flow:**

1. **Frontend Initiation**
   - User selects a PDF file using file input
   - User clicks "Upload" button
   - Frontend validates file type (must be PDF)
   - Frontend creates FormData object with the file

2. **HTTP Request**
   - Frontend sends POST request to `/documents/upload`
   - Request includes file as multipart/form-data
   - Content-Type header set to multipart/form-data

3. **Backend Reception**
   - Express server receives the request
   - Multer middleware intercepts the request
   - Multer validates file type (PDF only)
   - Multer checks file exists

4. **File Storage**
   - Multer saves file to `uploads/` directory
   - Filename is prefixed with timestamp to avoid conflicts
   - Example: `1702234567890-prescription.pdf`

5. **Database Entry**
   - Backend extracts file metadata (name, size, path)
   - Creates new record in `documents` table
   - SQLite auto-generates `id` and `created_at` timestamp

6. **Response**
   - Backend returns success response with document metadata
   - Frontend receives response and updates UI
   - Success message displayed to user
   - Document list refreshed to show new file

**Step-by-Step Download Flow:**

1. **User Action**
   - User clicks "Download" button next to a document
   - Frontend captures document ID

2. **HTTP Request**
   - Frontend sends GET request to `/documents/:id`
   - Example: `GET /documents/1`

3. **Backend Processing**
   - Express receives request with document ID
   - Queries database for document with matching ID
   - Retrieves filepath from database record

4. **File Retrieval**
   - Backend checks if file exists on filesystem
   - Reads file from `uploads/` directory
   - Sets appropriate headers (Content-Type, Content-Disposition)

5. **Response**
   - Backend streams file data to frontend
   - Sets `Content-Disposition: attachment` to trigger download
   - Includes original filename in header

6. **Browser Download**
   - Browser receives file stream
   - Triggers native download dialog
   - User saves file to their chosen location

## 5. Assumptions

### Q6. Assumptions Made

1. **Single User System**
   - No authentication or user management required
   - All documents belong to a single user
   - No multi-tenancy considerations

2. **File Size Limits**
   - Maximum file size: 10MB per file
   - Reasonable limit for medical documents
   - Prevents server storage issues

3. **File Type Restrictions**
   - Only PDF files accepted
   - Validation on both frontend and backend
   - Prevents malicious file uploads

4. **Local Deployment**
   - Application runs on localhost
   - No HTTPS required for local development
   - No production deployment considerations

5. **Concurrency**
   - Low concurrent user access expected
   - SQLite sufficient for single-user scenario
   - No need for complex locking mechanisms

6. **File Naming**
   - Original filenames preserved in database
   - Physical files prefixed with timestamp to avoid conflicts
   - No duplicate filename handling beyond timestamp

7. **Error Handling**
   - Basic error handling implemented
   - Assumes stable local filesystem
   - Network errors handled with try-catch

8. **Data Persistence**
   - Files stored indefinitely unless deleted
   - No automatic cleanup or archiving
   - No file versioning

9. **Security**
   - No encryption for stored files
   - CORS enabled for development
   - No rate limiting or DDoS protection

10. **Browser Compatibility**
    - Modern browsers (Chrome, Firefox, Safari, Edge)
    - JavaScript enabled
    - No IE11 support

11. **Network**
    - Stable local network connection
    - No offline functionality
    - Real-time operations (no queuing)

12. **Storage**
    - Sufficient disk space available
    - No quota management
    - No cleanup of temporary files

## Future Enhancements

1. User authentication and authorization
2. Document categorization and tagging
3. Search and filter functionality
4. Document preview functionality
5. Audit trail for document access
6. Email notifications for uploads
7. Document sharing capabilities
8. Backup and restore functionality