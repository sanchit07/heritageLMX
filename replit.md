# MediaWorks Campaign Management Platform

## Overview
The MediaWorks Campaign Management Platform is a full-stack web application designed for out-of-home (OOH) advertising. It enables media agencies and advertisers to manage billboard inventories, plan campaigns, and generate proposals. The platform provides an intuitive dashboard for inventory management, campaign creation, and real-time collaboration. Its vision is to streamline OOH advertising operations, enhance efficiency, and unlock market potential through advanced campaign management and proposal generation capabilities.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture
The application employs a modern full-stack architecture, ensuring clear separation between client and server.

**Frontend:**
-   **Technology Stack:** React 18 with TypeScript and Vite.
-   **UI/UX:** Responsive design using Tailwind CSS with custom MW brand colors, complemented by shadcn/ui components for consistent UI. Modular page structures and custom hooks enhance maintainability.
-   **State Management:** TanStack Query for efficient server state management.
-   **Routing:** Wouter provides lightweight client-side routing.

**Backend:**
-   **Technology Stack:** Express.js server with TypeScript.
-   **API Design:** RESTful API with middleware for logging and error handling.
-   **Database Interaction:** Type-safe database operations via Drizzle ORM.
-   **Data Validation:** Zod schemas are used for robust runtime validation.

**Database:**
-   **Technology:** PostgreSQL with Drizzle ORM.
-   **Schema Design:** Includes `Users` for authentication, `Campaigns` for campaign metadata, and `Billboards` for comprehensive inventory management across various types (Digital, Classic, Transit, Retail, Audio, Street Furniture).

**Key Features & Technical Implementations:**
-   **Inventory Management:** Detailed billboard management, including various types and specifications like Proof of Play system with webcam integration.
-   **Campaign Planning:** Interactive Mapbox GL integration for location-based planning, scheduling with roadblock functionality, and Smart SOV (Share of Voice) conflict detection.
-   **Creative Assignment:** Comprehensive system for assigning creatives to inventory schedules with validation for allocation and conflict resolution.
-   **Invoice Management:** Multi-step invoice creation, splitting, customizable fees, and status management.
-   **Configuration System:** Centralized management for selling terms, rate cards, bonus workflows, and SOV configurations.
-   **CMS Integration:** Functionality to push creatives to CMS (e.g., Navori) with real-time progress tracking and error handling.

## External Dependencies
-   **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Radix UI, TanStack Query, Wouter.
-   **Backend:** Express.js, TypeScript, Drizzle ORM, Zod.
-   **Database:** PostgreSQL, Neon (serverless driver).
-   **Mapping:** Mapbox GL.
-   **Build & Development Tools:** Vite, ESBuild, PostCSS.