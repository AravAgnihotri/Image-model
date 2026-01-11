# replit.md

## Overview

This is a 3D avatar generation application that converts 2D images into 3D mesh models using the Meshcapade API. Users upload photos through a web interface, which triggers avatar creation via external AI services. The app displays the processing status and renders completed 3D models in an interactive viewer.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state and caching
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **3D Rendering**: React Three Fiber with Three.js for displaying GLB/GLTF models
- **Animations**: Framer Motion for UI transitions

The frontend follows a pages-based structure with reusable components. Key pages include Home (upload and scan list) and ScanDetail (status and 3D viewer).

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript compiled with tsx for development and esbuild for production
- **API Pattern**: RESTful endpoints defined in `shared/routes.ts` with Zod schema validation
- **File Uploads**: Multer middleware storing files temporarily in `uploads/` directory

The server handles image uploads, proxies requests to Meshcapade API, and polls for avatar generation status.

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` defines the `scans` table
- **Migrations**: Managed via `drizzle-kit push` command
- **Key Fields**: Stores avatar IDs, processing status, image URLs, and resulting model URLs

### External Service Integration
The Meshcapade API integration is the core feature:
- Environment variables `MESHCAPADE_BASE_URL` and `MESHCAPADE_API_KEY` configure the connection
- The backend forwards uploaded images to create avatars
- Polling mechanism checks avatar status until processing completes
- Resulting 3D model URLs are stored for the frontend viewer

### Build and Development
- **Development**: `npm run dev` runs the server with Vite middleware for HMR
- **Production Build**: `npm run build` uses esbuild for server and Vite for client
- **Database Sync**: `npm run db:push` pushes schema changes to PostgreSQL

## External Dependencies

### Third-Party Services
- **Meshcapade API**: External service for converting images to 3D human avatars. Requires `MESHCAPADE_BASE_URL` and `MESHCAPADE_API_KEY` environment variables.

### Database
- **PostgreSQL**: Required for storing scan records. Connection configured via `DATABASE_URL` environment variable.

### Key NPM Packages
- `drizzle-orm` / `drizzle-kit`: Database ORM and migration tooling
- `@react-three/fiber` / `@react-three/drei`: 3D rendering in React
- `@tanstack/react-query`: Data fetching and caching
- `multer`: File upload handling
- `axios`: HTTP client for external API calls
- `zod`: Schema validation for API contracts