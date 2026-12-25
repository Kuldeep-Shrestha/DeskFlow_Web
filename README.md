# DeskFlow_Web

Role-based helpdesk and ticket management platform built with React, Vite, Tailwind CSS, Express, and PostgreSQL.

## Project Structure

```text
DeskFlow_Web/
├── backend/
│   ├── server.js                  # Database initialization and HTTP server entry point
│   ├── uploads/                   # Uploaded user avatars and ticket attachments
│   │   ├── avatars/
│   │   └── documents/
│   └── src/
│       ├── app.js                 # Express app, middleware, static uploads, API routes
│       ├── config/                # PostgreSQL pool, schema init, paths, admin seed
│       ├── controllers/           # Auth, profile, ticket, user, and legacy handlers
│       ├── middleware/            # Auth guards, Multer upload, magic-byte checks, errors
│       ├── models/                # PostgreSQL queries for users and tickets
│       ├── routes/                # Express routers (/api/auth, /api/profile, /api/tickets, /api/users)
│       ├── scripts/               # Utility DB scripts (showUsers, resetUsers)
│       └── utils/                 # AppError, JWT cookie helpers, file helpers, validators
└── frontend/
    └── src/
        ├── api/                   # Fetch wrappers for auth, profile, tickets, users
        ├── assets/                # Brand logo and landing preview assets
        ├── components/
        │   ├── auth/              # Auth split-screen card
        │   ├── landing/           # Hero, Features, UseCases, Contact sections
        │   ├── layout/            # Container, Navbar, Footer, Layout, PortalLayout
        │   ├── profile/           # UserAvatar and AvatarUploadCard
        │   ├── tickets/           # TicketFormModal and DeleteTicketModal
        │   ├── ui/                # Reusable Alert, Button, Icons, Input, PasswordInput
        │   └── users/             # AddUserModal and DeleteUserModal
        ├── context/               # AuthContext and AuthProvider
        ├── hooks/                 # useAuth
        ├── pages/                 # Home, Terms, Login, Register, ForgotPassword, Dashboard, Tickets, AdminUsers, Settings, Forbidden, NotFound
        ├── routes/                # GuestRoutes, ProtectedRoutes, RoleRoutes
        └── utils/                 # Client form validators
```
