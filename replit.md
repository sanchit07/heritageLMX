# MediaWorks Campaign Management Platform

## Overview

This is a comprehensive out-of-home (OOH) advertising management platform built as a full-stack web application. The system manages billboard inventories, campaign planning, and proposal generation for media agencies and advertisers. It features an intuitive dashboard for inventory management, campaign creation, and real-time collaboration tools.

## System Architecture

The application follows a modern full-stack architecture with clear separation between client and server:

- **Frontend**: React 18 with TypeScript, using Vite as the build tool
- **Backend**: Express.js server with TypeScript 
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **UI Framework**: Tailwind CSS with shadcn/ui components for consistent design
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing

## Key Components

### Frontend Architecture
- **Component-based React application** with TypeScript for type safety
- **Responsive design** using Tailwind CSS with custom MW brand colors
- **shadcn/ui component library** for consistent UI elements
- **Modular page structure** with dedicated routes for different features
- **Custom hooks** for mobile detection and toast notifications

### Backend Architecture
- **Express.js REST API** with middleware for logging and error handling
- **Type-safe database operations** using Drizzle ORM
- **Modular route handling** for campaigns and billboards
- **Memory storage fallback** for development with sample data
- **Validation layer** using Zod schemas

### Database Schema
- **Users table**: Authentication and user management
- **Campaigns table**: Campaign metadata, dates, and client information
- **Billboards table**: Comprehensive inventory management with support for multiple billboard types (Digital, Classic, Transit, Retail, Audio, Street Furniture)

## Data Flow

1. **Client requests** are routed through Wouter to appropriate page components
2. **TanStack Query** manages API calls and caching for server state
3. **Express routes** handle HTTP requests and interact with the database
4. **Drizzle ORM** provides type-safe database queries to PostgreSQL
5. **Response data** flows back through the query client to update UI components

## External Dependencies

### Core Technologies
- **React ecosystem**: React 18, TypeScript, Vite
- **Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle with pg-core for PostgreSQL operations
- **UI Library**: Radix UI primitives with shadcn/ui components
- **Maps**: Mapbox GL with drawing tools for location-based features

### Development Tools
- **Build tooling**: Vite with ESBuild for production builds
- **Type checking**: TypeScript with strict configuration
- **Styling**: Tailwind CSS with PostCSS processing
- **Validation**: Zod for runtime type validation

## Deployment Strategy

The application is configured for deployment on Replit with the following setup:

- **Development mode**: `npm run dev` runs the Express server with Vite middleware
- **Production build**: Vite builds the client, ESBuild bundles the server
- **Port configuration**: Server runs on port 5000, exposed as port 80
- **Environment**: Node.js 20 with PostgreSQL 16 module
- **Auto-scaling**: Configured for autoscale deployment target

The build process creates optimized bundles for both client and server code, with the client assets served statically in production.

## Changelog
- June 14, 2025. Initial setup
- June 14, 2025. Added comprehensive Proof of Play system with webcam integration, image approval workflow, and Webcam Specifications section in inventory management
- June 15, 2025. Implemented interactive Mapbox map in Plan Campaign page with real billboard location markers, color-coded selection states, and detailed popups using VITE_MAPBOX_TOKEN
- June 17, 2025. Built complete invoice management system including:
  - Multi-step invoice creation with campaign selection and filtering
  - Multi-select dropdown filters for enhanced UX
  - Invoice summary with editable custom fees/taxes (percentage or absolute values)
  - Split invoice functionality with monthly/custom date range options
  - Final invoice screen with status management (Draft, Finalised, Sent, Paid, Overdue, Cancelled, Archived)
  - PDF download simulation with styled invoice preview
  - Field visibility toggles for customizable invoice display
  - Professional invoice layout with MediaWorks branding
  - Complete workflow: Invoice → Create → Summary → Split → Finalize → PDF
  - Comprehensive change history tracking with collapsible timeline interface
  - Real-time change logging for status updates, custom fees, and field visibility modifications
  - Interactive demo section for testing change tracking functionality
  - Fold/unfold functionality for parent-child invoice relationships in main listing
  - Actions dropdown menu with Edit, View History, Archive, and Delete options
  - Visual parent-child relationship indicators with connecting lines and badges
  - Enhanced invoice table with expandable/collapsible child invoice groups
- June 19, 2025. Renamed "Negotiation" to "Optimise" throughout application:
  - Updated page titles, component names, and function references
  - Changed routes from `/negotiation` to `/optimise/schedule-based`
  - Added Roadblock functionality with overlap detection and warning tooltips
  - Enhanced SAB bonus type with contextual UX guidance
  - Updated navigation menus and breadcrumbs to reflect "Optimise" terminology
  - Preserved all existing SOV, discount, and calculation logic
- June 19, 2025. Enhanced Proof of Play Management system:
  - Replaced mock data with real API integration using TanStack Query
  - Implemented live webcam sync with `/api/webcam-sync` endpoint
  - Added approval/rejection actions with PUT requests to `/api/proof-of-play/{id}`
  - Created remapping functionality with `/api/proof-of-play/{id}/remap` endpoint
  - Enhanced filtering with date/time filters (Today, Last 7 Days, Morning/Afternoon/Evening)
  - Added CMS mapping insights with auto-mapped vs manual mapping indicators
  - Implemented bulk approval confirmation dialogs for user safety
  - Enhanced UX with sorting options (newest first, by status)
  - Added export functionality for PDF reports and CSV downloads
  - Renamed component to `proof-of-play-management.tsx` with comprehensive type safety
  - Added highlighting for recently approved/rejected entries
  - Integrated toast notifications for all API operations
- June 19, 2025. Implemented CMS Playback Log Simulation in Delivery Summary:
  - Added comprehensive CMS log tracking with state management using Map for schedule ID mapping
  - Created mock CMS log generator simulating Xen, Vistar, and Hivestack integrations
  - Implemented "Sync CMS Logs" functionality with 70% match rate simulation
  - Added CMS status filtering (All, Verified Only, No Match) in schedules view
  - Enhanced schedules table with real-time CMS verification status display
  - Added visual indicators (CheckCircle/XCircle) for matched/unmatched logs
  - Displayed confidence percentages (85-99%) and source attribution for verified logs
  - Integrated CMS sync button with blue styling in control bar (schedules view only)
  - Added date formatting and comprehensive status information for each schedule entry
- June 19, 2025. Implemented Roadblock Scheduling System in Plan Campaign:
  - Added roadblock mode toggle in Step 1 of campaign scheduling with visual UI controls
  - Extended SiteSchedule interface with isRoadblock and roadblockGroupId properties
  - Implemented roadblock group management with automatic ID generation and site grouping
  - Added overlap detection logic to identify conflicting time slots between roadblock groups
  - Enhanced Schedule Dialog with roadblock configuration section including group selection
  - Created roadblock groups summary display in proposal estimation with visual indicators
  - Added warning tooltips for schedule overlaps with existing roadblock groups
  - Implemented visual roadblock indicators (🚧 emoji) in schedule cards throughout the UI
  - Enhanced ScheduleData interface to support roadblock metadata and group associations
  - Added getRoadblockGroups helper function for state management and group organization
- June 19, 2025. Implemented Smart SOV Conflict Detection System:
  - Created intelligent SOV (Share of Voice) conflict detection that only shows roadblock options when overbooking occurs
  - Added mock existing bookings data for realistic conflict simulation across multiple billboard sites
  - Built comprehensive SOV conflict dialog showing affected campaigns, SOV breakdown, and resolution options
  - Implemented real-time conflict detection in Schedule Dialog with SOV percentage input field
  - Added availability calendar visualization showing existing bookings, available slots, and user selections
  - Enhanced Schedule Dialog with step-by-step conflict resolution workflow
  - Roadblock toggle now only appears when conflicts are detected, improving user experience
  - Added detailed campaign impact analysis showing which existing campaigns would be affected
  - Integrated conflict resolution options: adjust schedule, reduce SOV, or enable roadblock override
  - System automatically calculates available SOV and suggests optimal booking strategies
- June 19, 2025. Created Assign Creatives Management System:
  - Built comprehensive creative assignment page at `/campaigns/assign-creatives/:id`
  - Implemented campaign summary dashboard showing total inventories, schedules, planned ad plays, and uploaded creatives
  - Created inventory-schedule mapping interface with individual creative assignment controls
  - Added real-time validation system with color-coded feedback for under/over/complete allocations
  - Implemented multi-creative assignment per schedule with SOV percentage and ad play distribution
  - Built dynamic assignment validation with alerts for incomplete, under-allocated, and over-allocated schedules
  - Added comprehensive navigation flow from campaign planning to creative assignment to final proposal
  - Integrated with existing campaign review workflow through dropdown menu navigation
  - Created professional UI with badges, cards, and status indicators for clear visual hierarchy
  - Added form validation preventing progression until all creative assignments are complete
- June 19, 2025. Enhanced Optimise Page with SOV Availability Checking:
  - Implemented real-time SOV availability validation when users modify Share of Voice percentages
  - Added mock existing bookings data for realistic conflict simulation across inventory schedules
  - Created comprehensive conflict detection system showing available vs requested SOV percentages
  - Built detailed availability alerts displaying affected campaigns with booking details and time periods
  - Integrated three resolution options: adjust SOV to available amount, view detailed availability, or enable roadblock override
  - Added intelligent conflict management that only shows roadblock option when actual overbooking occurs
  - Enhanced user guidance with "View → Availability" navigation hints for detailed slot information
  - Implemented automatic conflict clearing when roadblock mode is enabled for overriding existing bookings
  - Added toast notifications for SOV conflicts and successful roadblock enabling
  - Created professional alert UI with color-coded buttons and comprehensive campaign impact information
- June 20, 2025. Created Dedicated Creatives Page:
  - Built new creatives page accessible via "Creatives" action in campaigns dropdown menu
  - Shows list of assigned creatives with name, ID, resolution (WxH), status badges, duration, SOV% with ad plays, inventories count, and assigned by with date
  - Added search functionality to filter creatives by name or ID
  - Implemented "Assign Creative" button and "Edit" option for each creative (functionality to be implemented)
  - Maintains left sidebar navigation with proper back button to campaigns
  - Empty state encourages users to assign their first creative
  - Updated campaigns table to navigate to /campaigns/creatives/:id route
  - Enhanced table with comprehensive assigned creative details and professional visual design
  - Aligned table borders with search bar and assign creative button for consistent layout
  - Added color-coded status badges, circular inventory count indicators, and improved typography
  - Implemented intelligent alert system above table for creative assignment issues:
    * Schedule conflicts detection between overlapping creatives
    * Incomplete SOV allocation warnings for under-allocated inventories
    * Campaign-level SOV gap identification across all assignments
    * Unassigned planned schedules highlighting missing creative assignments
    * Mismatched inventory assignment detection for incorrectly placed creatives
    * Color-coded alerts (red/amber) with issue counts and "View Details" functionality
    * Carousel-style alert display showing one alert at a time with navigation controls
    * Left/right arrow navigation, dot indicators, and "X of Y" counter for multiple alerts
    * Comprehensive conflict visualization modal with detailed breakdown of each conflict type
    * Color-coded impact indicators, contextual icons, and specialized views for different conflict scenarios
    * Grid-based layout showing affected creatives, inventories, time slots, SOV analysis, and recommended resolutions
    * Interactive "View Details" and "Resolve Conflicts" buttons for actionable conflict management
  - Created full-screen Assign Creative page accessible from "Assign Creative" button:
    * Two-panel interface: left shows creative requirements, right shows Content Hub
    * Campaign header with back navigation and instruction text about transcoder usage
    * Creative requirements display with assigned creative thumbnails and status badges
    * Content Hub with search functionality and grid layout of available creatives
    * Click-to-select interaction with visual feedback (blue ring and checkmarks)
    * Footer with Cancel/Save actions for creative assignment workflow
    * Dropdown menu for assigned creatives with Edit, Preview, and Remove Creative options
    * Inventory selection dropdown allowing assignment to all inventories or specific locations matching resolution requirements
    * Clear instructions explaining Content Hub creative selection and edit creative functionality for configuring delivery timings and weather signals
    * Enabled Save button for completing creative assignments with inventory targeting
  - Built comprehensive Edit Creative page with full-screen grid-based scheduling interface:
    * Date range picker with start/end date-time inputs for campaign scheduling
    * Toggle between "All Hours" and "Specific Hours" scheduling modes
    * Interactive grid layout showing dates vs. hours (24-hour format) with click-to-select
    * Visual feedback with blue highlighting for selected time slots and "Select All" functionality
    * Creative details panel with resolution, duration, status, and format information
    * Live preview section with creative thumbnail and history tracking
    * Action controls for Preview, Download, Approve, and Reject operations
    * Rule configuration dropdown and signal settings for creative sequencing
    * Professional grid interface matching reference screenshot design
- June 20, 2025. Implemented comprehensive CMS Push functionality for Navori integration:
  - Added "Push to CMS" button next to "Assign Creative" with cloud upload icon and green styling
  - Built real-time progress tracking modal with animated progress bar and completion percentage
  - Implemented comprehensive error handling with detailed troubleshooting information
  - Added CMS status badges in creatives table (Synced/Failed/Pending) with color-coded indicators
  - Created detailed error logging system showing specific failure reasons (authentication, timeout, format errors)
  - Built retry functionality for failed items with "Retry Failed Items" button
  - Added realistic Navori CMS simulation with network delays and various error scenarios
  - Enhanced creatives data model with cmsStatus and cmsError fields for tracking sync state
  - Implemented scrollable error display for handling multiple push failures
  - Added professional modal design with progress indicators and actionable error messages
- January 2, 2025. Enhanced Configuration System with Selling Terms and Bonus Workflow:
  - Updated sidebar navigation from "Configure" to "Configuration" with comprehensive sub-menu structure
  - Built complete Selling Terms page with tabbed interface including Selling Terms, Rate Card Terms, Proposal Configuration, and Bonus Workflow tabs
  - Implemented Bonus Workflow Configuration with SAB (Space Available Bonus) and GB (Guaranteed Bonus) settings
  - Added enable/disable toggles for each bonus type with custom terminology support (e.g., "Charity Bonus" instead of "SAB")
  - Enhanced Optimise page to dynamically respect bonus configuration settings from Selling Terms
  - Integrated configuration-aware bonus dropdown showing only enabled bonus types with custom names
  - Added contextual tooltips that adapt to custom bonus terminology in scheduling interface
  - Built Proposal Configuration section with validity settings for proposals, direct deals, and negotiation expiry
  - Created comprehensive Configuration Summary showing current enabled/disabled status
  - Established configuration system foundation for other Configuration sub-sections (Brands, Player Management, SSP Fee, etc.)
- January 7, 2025. Implemented Complete Rate Card Terms Configuration Page:
  - Built comprehensive Rate Card Terms page matching uploaded LMX screenshot design exactly
  - Added Creative Duration and Default Duration dropdown selectors with 10/15/30/60 second options
  - Implemented Rate Card Type multi-select with checkbox interface (Monthly, Weekly, Daily, Hourly, Day Part Groups, Discount)
  - Created Select All/Unselect All functionality for rate card type selection
  - Built Customized Rate Card Terms section with Inventory Type, Select Inventory, and Rate Card Type dropdowns
  - Implemented comprehensive Custom Fees management system with Add/Remove functionality
  - Added custom fees table with Name, Percentage, Charged On, Invoice checkbox, Action, and Preview columns
  - Created interactive preview panel showing fee calculation breakdown (Media Cost, Fees, Sub-Total, Platform Fee, SST, Grand Total)
  - Added collapsible preview functionality with chevron toggle button
  - Enhanced Configuration sidebar to be fully collapsible instead of direct navigation
  - Updated sidebar logic to handle expandable/collapsible menu structure for Configuration section
  - Added proper TypeScript interfaces for RateCardTerms state management
  - Implemented helper functions for custom fee management and rate card type toggling
  - Added footer disclaimer text explaining fee application on proposals and campaigns
  - Created professional UI matching LMX design with proper spacing, colors, and button styling
- January 7, 2025. Implemented SOV Configuration Management System:
  - Added new SOV Configuration tab to Selling Terms page with comprehensive billboard type and inventory management
  - Built billboard type selector with six categories: Digital, Classic, Transit, Retail, Audio, Street Furniture
  - Implemented searchable inventory selection with dynamic filtering based on selected billboard type
  - Created checkbox-based multi-select interface for inventory selection with real-time counter
  - Added SOV percentage dropdown with predefined options: 2.5%, 5%, 10%, 20%, 25%, 30%, 40%, 50%
  - Implemented form validation requiring billboard type, inventories, and SOV percentage before update
  - Built success notification system with auto-dismiss functionality after configuration updates
  - Created comprehensive SOV Configuration Summary table showing all configured settings
  - Added download functionality for SOV summary with CSV export capability
  - Implemented color-coded badges and professional table layout for easy configuration overview
  - Enhanced state management with proper TypeScript interfaces for SOV configuration data
  - Added dynamic inventory mapping with realistic billboard names for each type category
  - Built responsive form layout with proper spacing and visual hierarchy matching application design
  - Integrated proper form reset functionality clearing selections after successful updates
- January 7, 2025. Added Roadblock Campaign Functionality:
  - Updated campaign schema to include isRoadblock boolean field for roadblock campaign identification
  - Added Roadblock toggle in Step 1 of Plan Campaign page with descriptive text and visual switch control
  - Enhanced CampaignData interface to include isRoadblock property for proper type safety
  - Implemented campaign submission to include roadblock status in payload when creating campaigns
  - Added Roadblock and Non-Roadblock filters to All Campaigns page Filter By dropdown
  - Enhanced campaigns filtering logic to properly handle roadblock status alongside existing filters
  - Added Type column to campaigns table displaying colored badges (🚧 Roadblock vs Standard)
  - Updated sample campaign data to include mix of roadblock and standard campaigns for testing
  - Integrated roadblock visual indicators with orange badges for roadblock campaigns
  - Enhanced campaign creation workflow to properly capture and display roadblock preferences
- January 17, 2025. Created Complete Invoice Feature Export Package:
  - Exported entire invoice management system as standalone package (296KB, 18 files)
  - Included all 4 core pages: invoice listing, campaign selection, summary configuration, final management
  - Created comprehensive TypeScript type definitions for invoices, campaigns, and utilities
  - Built utility functions for date handling, calculations, status management, and mock data
  - Added professional CSS styling with print-optimized layouts for PDF export
  - Generated complete database schema with 5 tables, indexes, triggers, and views
  - Documented 17 REST API endpoints with request/response examples
  - Created detailed integration guide with dependencies, configuration, and setup instructions
  - Package includes split invoice functionality, status management, custom fees, change history
  - Export validated as production-ready with comprehensive documentation and manifest
- January 29, 2025. Implemented Time-Based Roadblock Duration Constraints:
  - Enhanced roadblock functionality with minimum 1 minute to maximum 8 hours per day duration constraints
  - Built comprehensive RoadblockDurationPicker component with real-time validation and visual feedback
  - Added roadblock duration controls to campaign creation with quick preset buttons (15m, 30m, 1h, 2h, 4h, 8h)
  - Enhanced ScheduleDialog with time picker inputs, duration slider, and constraint validation
  - Created roadblock-duration utility functions for time calculations, validation, and formatting
  - Updated database schema with roadblockDurationMinutes and roadblockMaxDuration fields
  - Added visual duration indicators in schedule cards showing duration badges and time ranges
  - Implemented real-time duration calculation with start/end time inputs and slider controls
  - Enhanced schedule visualization with roadblock group, duration, and time range badges
  - Added comprehensive validation alerts for duration limits and usage warnings

## User Preferences

Preferred communication style: Simple, everyday language.