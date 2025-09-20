# Overview

This is an AI Content Evaluation Platform that allows users to upload various types of content (text, music, images, videos) and receive comprehensive AI-powered evaluations. The platform provides detailed analysis with scoring metrics, recommendations, A/B testing capabilities, and reporting features. It's built as a full-stack web application designed to help content creators and businesses assess the quality and value of AI-generated content against established criteria.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives with shadcn/ui component system
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack React Query for server state management
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Language**: TypeScript with ES modules
- **File Uploads**: Multer middleware with disk storage and file type validation
- **API Design**: RESTful endpoints with structured error handling and request logging
- **Storage**: In-memory storage implementation with interface for future database integration

## Data Storage Solutions
- **Database ORM**: Drizzle ORM configured for PostgreSQL
- **Schema Management**: Shared TypeScript schema definitions with Zod validation
- **Migration System**: Drizzle Kit for database migrations
- **Current Implementation**: Memory-based storage for development with PostgreSQL schema ready for production

## Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **Security**: Built-in request validation and file upload restrictions
- **CORS**: Configured for development and production environments

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL database (@neondatabase/serverless)
- **Connection**: Environment-based DATABASE_URL configuration

### AI Analysis Services
- **OpenAI API**: GPT-5 model integration for content analysis
- **Analysis Types**: Text consistency, creativity, emotional depth, technical quality assessment
- **Content Support**: Text files (.txt, .docx, .pdf), music (.mp3, .wav, .flac), images (.jpg, .png, .webp, .svg), videos (.mp4, .webm, .avi)

### File Processing
- **Upload Handling**: Multer with 100MB file size limit
- **Storage**: Local disk storage with unique filename generation
- **Validation**: MIME type and extension verification per content type

### Development Tools
- **Replit Integration**: Development plugins for error overlay and debugging
- **Hot Reload**: Vite HMR with Express middleware integration
- **Build Pipeline**: ESBuild for server-side bundling, Vite for client bundling

### UI and Styling
- **Component Library**: Extensive Radix UI primitive collection
- **Icons**: Lucide React icon system
- **Fonts**: Google Fonts integration (Inter, DM Sans, Fira Code, Geist Mono)
- **Responsive Design**: Mobile-first approach with custom breakpoints

### Utilities and Libraries
- **Date Handling**: date-fns for date manipulation
- **Class Management**: clsx and tailwind-merge for conditional styling
- **Form Validation**: Zod schema validation with Drizzle integration
- **Command Interface**: cmdk for command palette functionality