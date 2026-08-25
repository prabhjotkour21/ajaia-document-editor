# Ajaia AI-Native Full Stack Document Editor

## Project Overview

A lightweight collaborative document editor inspired by Google Docs, built for the Ajaia AI-Native Full Stack Developer take-home assignment. The application supports document creation, editing, persistence, import, and basic sharing through a React frontend and Node.js backend.

## Live Demo

Frontend: https://extraordinary-pastelito-8f7823.netlify.app/

## Features

- Create documents
- Rename documents
- Rich text editing with TipTap
- Bold, italic, and underline formatting
- Heading 1 and Heading 2
- Bulleted and numbered lists
- Save and reopen documents
- TXT/MD file import
- Document sharing
- Owned documents
- Shared With Me documents
- User switching with lightweight mock users
- MongoDB persistence

## Tech Stack

- React
- Vite
- Node.js
- Express
- MongoDB
- Mongoose
- TipTap
- Multer
- Jest/Supertest

## Project Structure

```text
.
├── client/              # React and Vite frontend
│   ├── src/             # Dashboard, editor, and styles
│   └── package.json
└── server/              # Express and MongoDB backend
    ├── config/          # Database connection
    ├── controllers/     # API request handlers
    ├── models/          # Mongoose models
    ├── routes/          # Express routes
    ├── tests/           # Backend integration tests
    ├── seed.js          # Seed users
    └── package.json
```

## Local Setup

```bash
git clone <repository-url>
cd ajaia-document-editor
```

### Frontend

```bash
cd client
npm install
npm run dev
```

### Backend

In a second terminal:

```bash
cd server
npm install
npm run dev
```

To create the seeded users locally:

```bash
npm run seed
```

## Environment Variables

Create `server/.env` with the MongoDB connection string and, optionally, the server port:

```dotenv
MONGODB_URI=<your-mongodb-connection-string>
PORT=5000
```

Do not commit real credentials or connection strings to source control.

## Seed Users

The seed script creates these users when they do not already exist:

- Prabhjot Kour - hjot7470@gmail.com
- Rahul Sharma - rahul@example.com

Authentication is intentionally mocked and lightweight for this assignment. Users are selected in the frontend, and the selected user is persisted in local storage. No passwords are used.

## File Upload

Only `.txt` and `.md` files are supported. Uploaded files are read in memory and limited to 2 MB; they are not stored permanently as files.

## Testing

The backend includes a focused integration test for document creation:

```bash
cd server
npm test
```

## Architecture / Design Decisions

The React/Vite client manages the dashboard, editor state, mocked user selection, and user interactions. The Express server exposes document, sharing, import, and user endpoints. Mongoose models define users and documents, while MongoDB provides persistence. The frontend communicates with the backend using JSON requests for document operations and multipart form data for TXT/MD imports.

## Scope and Tradeoffs

The implementation was intentionally scoped for a 4-6 hour timebox. Full authentication, real-time collaboration, comments, version history, and enterprise-grade permissions were deprioritized. Sharing is available as a basic user-to-document relationship without authentication or permission enforcement.

## AI Usage

AI coding assistance was used during development. Generated code was reviewed, tested, and modified manually to fit the assignment requirements and repository structure.
