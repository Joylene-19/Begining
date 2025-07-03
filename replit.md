# Full-Stack React + Express + PostgreSQL Application

## Overview

This is a modern full-stack web application built with React on the frontend and Express.js on the backend, using PostgreSQL as the database. The application follows a monorepo structure with shared TypeScript schemas and includes a comprehensive UI component library built with Radix UI and Tailwind CSS.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Radix UI primitives with Shadcn/UI component library
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Neon serverless connection
- **ORM**: Drizzle ORM for type-safe database operations
- **Session Management**: PostgreSQL-backed session store
- **API Design**: RESTful API with structured error handling

### Database Architecture
- **Database**: PostgreSQL (configured for Neon serverless)
- **Schema Management**: Drizzle Kit for migrations and schema updates
- **Connection**: Connection pooling with @neondatabase/serverless
- **Tables**: Users, Projects, Server Status, and Project Stats

## Key Components

### Shared Schema (`shared/schema.ts`)
Defines the database schema and validation using Drizzle ORM and Zod:
- **Users**: Authentication with name, email, password (hashed), and role-based access (NGO, Volunteer, Admin)
- **Projects**: Project information with tech stack tracking
- **Server Status**: Service monitoring and health checks
- **Project Stats**: Analytics and metrics for projects
- **Authentication Schemas**: Login and signup validation schemas

### Storage Layer (`server/storage.ts`)
Provides an abstraction layer for data operations:
- **Interface-based design**: IStorage interface for flexibility
- **Memory storage implementation**: For development and testing
- **CRUD operations**: Complete data access methods for all entities

### API Routes (`server/routes.ts`)
RESTful endpoints for:
- **Authentication**: Signup and login with JWT tokens and bcrypt password hashing
- **Project management**: GET, POST operations
- **Server status monitoring**: Real-time service status
- **Project statistics**: Analytics and metrics
- **Proper error handling**: Request validation with Zod schemas

### UI Components (`client/src/components/`)
Comprehensive component library including:
- **Dashboard components**: Project overview, server status, feature showcase
- **UI primitives**: Complete Radix UI component set
- **Custom components**: Code preview, project structure visualization

### Authentication System (`client/src/contexts/AuthContext.tsx`)
Complete authentication implementation:
- **React Context**: Centralized auth state management
- **JWT Storage**: Local storage for persistent login sessions
- **Role-based Routing**: Automatic dashboard redirection based on user role
- **Login/Signup Forms**: Beautiful forms with validation and error handling

## Data Flow

1. **Client Request**: React components use TanStack Query to fetch data
2. **API Layer**: Express routes handle requests and validate input
3. **Storage Layer**: Storage interface abstracts database operations
4. **Database**: Drizzle ORM executes type-safe queries against PostgreSQL
5. **Response**: Structured JSON responses with proper error handling

## External Dependencies

### Frontend Dependencies
- **React Ecosystem**: React, React DOM, React Router (Wouter)
- **UI Library**: Radix UI primitives, Lucide React icons
- **Styling**: Tailwind CSS, Class Variance Authority
- **State Management**: TanStack Query
- **Form Handling**: React Hook Form with Zod resolvers

### Backend Dependencies
- **Server**: Express.js with TypeScript support
- **Database**: Drizzle ORM, Neon PostgreSQL client
- **Authentication**: bcryptjs for password hashing, jsonwebtoken for JWT tokens
- **Session Management**: connect-pg-simple for PostgreSQL sessions
- **Utilities**: Date-fns for date handling, Zod for validation

### Development Dependencies
- **Build Tools**: Vite, ESBuild for production builds
- **TypeScript**: Full TypeScript support across the stack
- **Replit Integration**: Vite plugins for Replit development environment

## Deployment Strategy

### Development Environment
- **Command**: `npm run dev`
- **Server**: Single server serves both frontend and backend
- **Hot Reload**: Vite HMR for frontend, tsx for backend reloading
- **Database**: Requires DATABASE_URL environment variable

### Production Build
- **Frontend**: Vite builds optimized static assets
- **Backend**: ESBuild bundles server code
- **Deployment**: Single Node.js process serves static files and API

### Environment Configuration
- **Database**: PostgreSQL connection via DATABASE_URL
- **Sessions**: PostgreSQL-backed session storage
- **Assets**: Static file serving in production

## User Preferences

Preferred communication style: Simple, everyday language.

## Changelog

Changelog:
- July 03, 2025. Initial setup