# Ajaia Document Editor Architecture

## Architecture Overview

The application uses a small client-server architecture suitable for the Ajaia AI-Native Full Stack Developer take-home assignment:

```text
React/Vite frontend
        |
        v
Express/Node.js REST API
        |
        v
Mongoose
        |
        v
MongoDB
```

The frontend manages user interactions and editor state. The backend owns validation, document operations, file import, and sharing behavior. MongoDB provides durable persistence for users and documents.

## Frontend

The React/Vite frontend is organized around a small set of focused components:

- `App` loads available seeded users, provides the lightweight user-selection flow, and persists the selected user in `localStorage`.
- `Dashboard` displays owned documents and documents shared with the current user. It handles document loading, creation, TXT/MD import, navigation, and user switching.
- `DocumentEditor` loads one document, supports title editing, provides TipTap rich-text editing, saves HTML content, and handles basic document sharing.

Components communicate with the REST API using the browser `fetch` API. React state tracks users, documents, selected documents, editor content, loading states, save states, upload states, and sharing states. The UI uses plain CSS with responsive layouts for desktop, tablet, and mobile screens.

## Backend

The Express application is started from `server/server.js`. It loads environment variables, configures CORS and JSON parsing, mounts the route modules, connects to MongoDB, and starts listening only after a successful database connection.

- Routes define HTTP paths and connect requests to controller functions.
- Controllers validate request data, query users and documents, perform document operations, and return appropriate status codes.
- Mongoose models define the `User` and `Document` schemas and manage persistence.
- Controllers use `try/catch` blocks and return `400` for invalid input, `404` for missing resources, and `500` for unexpected errors.
- Multer uses `memoryStorage` for TXT/MD imports. Files are processed from memory and are not stored permanently.

## Data Models

### User

- `name`: String
- `email`: String, unique

### Document

- `title`: String, defaulting to `Untitled Document`
- `content`: String containing TipTap HTML or imported text
- `owner`: ObjectId reference to `User`
- `sharedWith`: Array of ObjectId references to `User`
- `createdAt`: Mongoose timestamp
- `updatedAt`: Mongoose timestamp

## Main API Endpoints

| Method | Endpoint                               | Purpose                                |
| ------ | -------------------------------------- | -------------------------------------- |
| `POST` | `/api/documents`                       | Create a document for an owner         |
| `GET`  | `/api/documents?ownerId=USER_ID`       | List documents owned by a user         |
| `GET`  | `/api/documents/:id`                   | Get one document by ID                 |
| `PUT`  | `/api/documents/:id`                   | Update a document title and/or content |
| `POST` | `/api/documents/import`                | Import a TXT or MD file as a document  |
| `POST` | `/api/documents/:id/share`             | Share a document with another user     |
| `GET`  | `/api/documents/shared?userId=USER_ID` | List documents shared with a user      |

The frontend also uses `GET /api/users` to populate the mocked user-selection screen.

## Sharing Flow

```text
Owner selects another seeded user
        -> backend validates the document and target user
        -> target user is added to sharedWith if not already present
        -> shared user sees the document in Shared With Me
```

The sharing endpoint populates both the document owner and shared users. The shared-document query filters documents whose `sharedWith` array contains the requested user and sorts them by `updatedAt` descending.

## File Import Flow

```text
User selects a .txt or .md file
        -> frontend validates the extension
        -> FormData is sent to the import endpoint
        -> Multer receives the file in memory
        -> file bytes are converted to UTF-8 text
        -> a Document is saved in MongoDB
```

Only `.txt` and `.md` files are accepted, with a maximum file size of 2 MB. The original filename without its extension becomes the document title.

## Persistence

MongoDB was selected because it fits the document-oriented data model, works naturally with Mongoose references, and provides durable persistence without requiring a large infrastructure layer. Documents, ownership, sharing relationships, and timestamps survive browser refreshes and server restarts as long as the same MongoDB database is configured.

## Security / Scope

This assignment uses lightweight mocked user selection instead of production authentication and authorization. Users are selected from seeded records and stored in local storage. There are no passwords, JWTs, sessions, OAuth flows, or permission checks.

## Key Tradeoffs

The implementation was intentionally kept simple for the 4-6 hour timebox. It uses direct `fetch` calls, a small controller-and-route structure, a single Document model, basic validation, and in-memory file processing. Sharing is represented as a simple user reference relationship, and the editor focuses on the requested TipTap formatting controls rather than a larger editing system.

## Future Improvements

- Real authentication
- Role-based permissions
- Real-time collaboration
- Comments
- Version history
- Better file support, including additional document formats
