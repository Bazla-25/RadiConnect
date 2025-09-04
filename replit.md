# Overview

RadiConnect is a full-stack healthcare application designed to improve communication and queue management for radiology patients. The system provides real-time queue status updates, secure messaging between patients and healthcare staff, AI-powered assistance for common questions, and access to radiology results. Built with a modern React frontend and Express backend, the application supports both desktop and mobile experiences with responsive design and real-time updates.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side is built with React and TypeScript, using Vite for development and build tooling. The application follows a component-based architecture with:

- **UI Framework**: shadcn/ui components built on Radix UI primitives for consistent design and accessibility
- **Styling**: Tailwind CSS with a custom design system using CSS variables for theming
- **State Management**: React Query (@tanstack/react-query) for server state management and data fetching
- **Routing**: wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe forms

## Backend Architecture
The server is built with Express.js and follows a RESTful API design:

- **Runtime**: Node.js with ES modules and TypeScript
- **Database Layer**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Schema Validation**: Zod schemas shared between client and server for consistent data validation
- **Development**: Hot reload with Vite integration for seamless full-stack development

## Data Storage
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM providing type-safe database queries and migrations
- **Schema Management**: Centralized schema definitions in the shared directory
- **In-Memory Storage**: Fallback memory storage implementation for development/testing

## Authentication and Authorization
The application implements a simple session-based authentication system:
- Username/password authentication with user roles (patient, doctor, nurse, admin)
- Client-side session storage for user state persistence
- Role-based access control for different user types

## Key Features and Components
- **Queue Management**: Real-time position tracking and estimated wait times
- **Messaging System**: Secure communication between patients and healthcare staff
- **AI Helper**: FAQ-based assistance using keyword matching for common patient questions
- **Results Portal**: Access to radiology reports with plain-language summaries
- **Responsive Design**: Mobile-first approach with dedicated mobile navigation

# External Dependencies

## Database and Storage
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: TypeScript ORM for database operations
- **drizzle-kit**: Database schema management and migrations

## Frontend Libraries
- **@radix-ui/***: Accessible UI primitive components for building the design system
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React router
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for creating variant-based component APIs
- **date-fns**: Date manipulation and formatting

## Development Tools
- **vite**: Build tool and development server
- **typescript**: Type safety and development experience
- **@replit/vite-plugin-***: Replit-specific development enhancements
- **esbuild**: Fast JavaScript/TypeScript bundler for production builds

## Validation and Forms
- **zod**: TypeScript-first schema validation
- **@hookform/resolvers**: React Hook Form integration with Zod
- **react-hook-form**: Performant forms with easy validation