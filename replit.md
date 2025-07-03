# Volunteer Management Platform

## Overview

This is a comprehensive volunteer management platform that connects NGOs with volunteers through a task-based system. Built with React frontend and Express backend, featuring role-based authentication, task management, application tracking, and certificate generation. The platform supports three distinct user roles: NGOs (who create tasks), Volunteers (who apply to tasks), and Admins (who oversee the system).

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **Styling**: Tailwind CSS with Shadcn/UI component library
- **UI Components**: Comprehensive component set with dialog modals, forms, badges, and cards
- **State Management**: TanStack Query for server state management and real-time data
- **Routing**: Wouter with role-based protected routing
- **Authentication**: JWT token-based authentication with localStorage persistence

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with comprehensive error handling
- **Authentication**: JWT tokens with bcrypt password hashing
- **API Design**: RESTful API with role-based authorization middleware
- **Data Storage**: In-memory storage with full CRUD operations (IStorage interface)
- **Certificate Generation**: HTML-to-PDF conversion for volunteer certificates

### Data Architecture
- **Storage Layer**: Interface-based storage abstraction supporting multiple implementations
- **Data Models**: Users, Tasks, Task Applications, Reviews, and Certificates
- **Role System**: Three-tier role system (NGO, Volunteer, Admin)
- **Task Management**: Complete lifecycle from creation to completion with status tracking

## Key Features

### Volunteer Management System
- **Task Creation**: NGOs can create detailed volunteer opportunities with descriptions, locations, skills required, and time commitments
- **Task Discovery**: Volunteers can browse available opportunities with filtering and search capabilities
- **Application System**: Volunteers can apply to tasks with status tracking (pending, approved, rejected)
- **Progress Tracking**: Real-time updates on task applications and completion status

### Role-Based Dashboards
- **NGO Dashboard**: Task management, application review, volunteer coordination, and performance metrics
- **Volunteer Dashboard**: Opportunity browsing, application tracking, personal statistics, and achievement history
- **Admin Dashboard**: System oversight, user management, and platform analytics

### Authentication & Security
- **Multi-Role System**: Secure role-based access control for NGOs, Volunteers, and Admins
- **JWT Authentication**: Token-based authentication with secure password hashing using bcrypt
- **Protected Routes**: Role-specific routing with automatic redirects based on user permissions
- **Session Management**: Persistent login sessions with secure token storage

### Certificate System
- **Automated Generation**: PDF certificates automatically generated upon task completion
- **Professional Templates**: Customizable certificate templates with NGO branding
- **Digital Distribution**: Secure certificate delivery and verification system
- **Achievement Tracking**: Portfolio of completed volunteer work and certifications

### Data Management
- **Task Lifecycle**: Complete workflow from task creation to completion and review
- **Application Tracking**: Comprehensive application management with status updates
- **Rating System**: Bi-directional feedback between NGOs and volunteers
- **Analytics Dashboard**: Performance metrics and engagement statistics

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