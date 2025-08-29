# Drug Drill - AI Drug Detection Platform

## Overview

Drug Drill is an AI-powered detection platform designed to identify suspicious drug-related activity in encrypted communication platforms. The application provides real-time text analysis using advanced pattern recognition, machine learning algorithms, and comprehensive slang dictionaries to classify content as Safe, Suspicious, or High Risk. It features both single text analysis and bulk file processing capabilities with detailed analytics and reporting.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React Single Page Application**: Modern React 18 with TypeScript for type safety and enhanced developer experience
- **Wouter Router**: Lightweight client-side routing for navigation between sections
- **Component Design System**: Built on Radix UI primitives with shadcn/ui components for consistent, accessible UI components
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming support
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for robust form validation and error handling

### Backend Architecture
- **Express.js Server**: RESTful API server with middleware for request logging and error handling
- **TypeScript**: Full-stack TypeScript implementation with strict type checking
- **Modular Route Structure**: Organized API endpoints with separate route handlers
- **Service Layer Pattern**: Business logic separated into dedicated service modules for maintainability
- **Text Processing Pipeline**: Multi-stage preprocessing including leetspeak normalization, emoji mapping, and content sanitization

### Data Storage Solutions
- **PostgreSQL Database**: Primary database using Drizzle ORM for type-safe database operations
- **Memory Storage**: In-memory storage fallback for development and testing environments
- **Schema Design**: Well-defined database schemas with proper indexing for detection results and user data
- **Migration Support**: Database schema versioning with Drizzle Kit for seamless deployments

### Detection Engine
- **Hybrid Detection System**: Combines keyword-based pattern matching with confidence scoring algorithms
- **Comprehensive Slang Dictionary**: Extensive database of drug-related terms, emojis, transaction language, and obfuscated variants
- **Text Preprocessing**: Advanced normalization including leetspeak conversion, emoji interpretation, and whitespace handling
- **Classification System**: Three-tier risk assessment (Safe, Suspicious, High Risk) with confidence percentages
- **Bulk Processing**: File upload support for CSV and text files with batch analysis capabilities

### Authentication and Authorization
- **Session-based Authentication**: Express sessions with PostgreSQL session store
- **User Management**: User registration and authentication with secure password handling
- **Memory-based Development**: Simplified authentication flow for development environments

## External Dependencies

### Database Services
- **Neon Database**: PostgreSQL hosting service configured via DATABASE_URL environment variable
- **PostgreSQL**: Primary database engine with connection pooling support

### UI Component Libraries
- **Radix UI**: Comprehensive set of low-level UI primitives for accessibility and customization
- **Lucide React**: Modern icon library with consistent design language
- **Embla Carousel**: Lightweight carousel component for content presentation

### Development Tools
- **Vite**: Fast development server and build tool with React plugin support
- **ESBuild**: Fast JavaScript bundler for server-side code compilation
- **TSX**: TypeScript execution environment for development workflows

### File Processing
- **Multer**: Middleware for handling multipart/form-data file uploads
- **CSV Parsing**: Built-in text processing for comma-separated value files
- **File Size Limits**: 10MB upload limit for security and performance

### Styling and Theming
- **Tailwind CSS**: Utility-first CSS framework with custom configuration
- **Class Variance Authority**: Type-safe component variant system
- **CLSX**: Conditional className utility for dynamic styling
- **PostCSS**: CSS processing with autoprefixer support

### Validation and Schema
- **Zod**: Runtime type validation for API requests and database schemas
- **Drizzle Zod**: Integration between Drizzle ORM and Zod for schema validation
- **React Hook Form Resolvers**: Form validation integration with Zod schemas