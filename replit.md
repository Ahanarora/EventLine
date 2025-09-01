# Overview

This is a curated news platform called "wait what?" that organizes news events into thematic timelines. The application is designed as an MVP with manual content curation (no AI) and consists of two main components: a public-facing website for users to browse themed news timelines, and an admin CMS for editors to manage content. The platform focuses on presenting news events chronologically within themes, with importance-based filtering and rich contextual information.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **UI Library**: Shadcn/ui components with Radix UI primitives for consistent design
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form processing

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Authentication**: Replit-based OpenID Connect authentication with session management
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **API Design**: RESTful API with separate public and admin endpoints

## Data Model
- **Categories**: Top-level organization (Politics, Economy, Business, etc.)
- **Subcategories**: Optional secondary grouping within categories
- **Themes**: Central organizing concept (e.g., "Indian Economy 2025", "Russia-Ukraine War")
- **Events**: Individual news items with title, summary, source, date, and importance level
- **Many-to-many relationships**: Events can belong to multiple themes

## Content Management
- **Admin Interface**: Custom-built CMS with forms for creating/editing all content types
- **Event Importance Levels**: Three-tier system (none, major development, key event)
- **Theme Analysis**: Structured fields for stakeholders, stakes, and future questions
- **Manual Curation**: All content is manually entered and organized by human editors

## Authentication & Authorization
- **Public Access**: Categories, themes, and events are publicly readable
- **Admin Protection**: Content creation/modification requires authentication
- **Session Management**: Server-side sessions with PostgreSQL storage
- **Authorization Strategy**: Simple authenticated/unauthenticated model

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Database Migrations**: Drizzle Kit for schema management and migrations

## Authentication Services
- **Replit Authentication**: OpenID Connect provider for user authentication
- **Session Storage**: PostgreSQL-based session persistence

## UI Components & Styling
- **Shadcn/ui**: Pre-built accessible components
- **Radix UI**: Headless UI primitives for complex interactions
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide Icons**: Icon library for consistent iconography

## Development Tools
- **TypeScript**: Type safety across frontend and backend
- **Vite**: Fast development server and build tool
- **ESBuild**: Backend bundling for production deployment
- **Wouter**: Lightweight routing library
- **TanStack Query**: Data fetching and caching solution
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema definition

## Third-party Libraries
- **Date-fns**: Date manipulation and formatting
- **Class Variance Authority**: Component variant styling
- **CLSX**: Conditional class name utility
- **Memoizee**: Function memoization for performance optimization