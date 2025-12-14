# MLecture - 영상별 구매 강의 플랫폼

## Overview

MLecture is a video-based learning platform that allows users to purchase individual course videos rather than entire courses. The platform features a token-based economy where learners can buy specific videos they need, and creators can easily upload and monetize their educational content. The application combines YouTube's familiar video interface patterns with Udemy's course structure, offering a warm, accessible learning experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and data fetching

**UI Component Library**
- shadcn/ui components built on Radix UI primitives for accessible, customizable UI elements
- Tailwind CSS for utility-first styling with custom design tokens
- Class Variance Authority (CVA) for component variant management
- Custom theme system supporting light/dark modes via ThemeProvider context

**Design System**
- Typography: Inter (body) and Outfit (headings) from Google Fonts
- Color system using HSL values with CSS custom properties for theming
- Spacing based on Tailwind's scale (2, 4, 8, 12, 16 units)
- Custom "fabric texture" backgrounds and "hover-elevate" interactions for warm, approachable UI
- Responsive grid: 24-column (desktop), 12-column (tablet), single-column (mobile)

**State Management**
- React Query for server state, caching, and data synchronization
- React Context for theme and global UI state
- React Hook Form with Zod resolvers for form validation

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routing
- Node.js HTTP server with middleware for JSON parsing and request logging
- Custom request/response logging with timestamp formatting

**API Design**
- RESTful endpoints organized by resource (courses, videos, users, purchases)
- Atomic transaction support for video purchases (deducting tokens and creating purchase records)
- Query parameter support for filtering (e.g., featured courses, category filtering)

**Data Layer**
- Storage abstraction interface (`IStorage`) defining all data operations
- Separate schema definitions in shared directory for type consistency
- Support for complex operations like atomic purchases with rollback capability

### Database & ORM

**Database Solution**
- PostgreSQL as primary data store
- Drizzle ORM for type-safe database queries and migrations
- Connection managed via `DATABASE_URL` environment variable

**Schema Design**
- **Users**: Authentication, token balance, creator status
- **Courses**: Course metadata, creator info, category, pricing ranges, featured flag
- **Videos**: Individual video content, pricing, preview status, ordering
- **Purchases**: Transaction records linking users to purchased videos
- **Token Transactions**: Complete audit trail of token purchases and usage
- **Subtitles**: Multi-language subtitle support for videos

**Data Validation**
- Drizzle-Zod integration for runtime schema validation
- Zod schemas derived from database schema for consistent validation

### Authentication & Sessions

**Session Management**
- Express-session for server-side session handling
- Connect-pg-simple for PostgreSQL-backed session storage
- Session cookies for stateful authentication

**Current Implementation**
- Hardcoded user ID ("user-1") for development/demo purposes
- Infrastructure prepared for full authentication system (passport dependencies installed)

### External Dependencies

**Third-Party Services & APIs**
- Google Fonts API for typography (Inter, Outfit, DM Sans, Geist Mono, Architects Daughter, Fira Code)
- Image hosting via Unsplash for default thumbnails and placeholders
- Local asset storage in `attached_assets` directory for custom images (e.g., token icons)

**Development Tools**
- Replit-specific plugins for runtime error overlay, cartographer, and dev banner
- ESBuild for server-side bundling in production builds
- tsx for TypeScript execution in development

**Payment Integration**
- Stripe SDK installed (token purchase functionality prepared)
- NOTE: Stripe integration was skipped per user request. Token purchases currently work without real payment processing (demo mode).

**Utility Libraries**
- date-fns for date formatting and manipulation
- nanoid and uuid for unique identifier generation
- clsx and tailwind-merge for conditional class name composition

### Build & Deployment

**Build Process**
- Client: Vite builds React application to `dist/public`
- Server: ESBuild bundles Express server to `dist/index.cjs` with selective dependency bundling
- Allowlist of bundled dependencies to optimize cold start times (reduces file system syscalls)

**Environment Configuration**
- Development: tsx runs TypeScript directly with Vite dev server in middleware mode
- Production: Compiled JavaScript served with pre-built static assets
- HMR support via WebSocket connection on `/vite-hmr` path

### Key Architectural Decisions

**Single Repository Structure**
- Monorepo with shared types between client and server via `shared/` directory
- TypeScript path aliases (`@/`, `@shared/`, `@assets/`) for clean imports
- Shared schema definitions ensure type safety across full stack

**Token Economy Design**
- Virtual currency (tokens) instead of direct payment per video
- Package-based token purchases with bonus incentives
- Atomic purchase operations prevent race conditions and ensure data consistency

**Video Purchase Model**
- Individual video purchase rather than full course bundles
- Preview videos available without purchase (isPreview flag)
- Per-video pricing with course-level min/max price ranges for guidance

**Content Organization**
- Courses as containers for related videos with metadata
- Videos maintain ordering via orderIndex for structured learning paths
- Category-based course filtering for discovery

**Type Safety Strategy**
- End-to-end TypeScript from database schema to React components
- Drizzle generates TypeScript types from schema
- Zod validation ensures runtime type safety
- React Query provides typed API responses