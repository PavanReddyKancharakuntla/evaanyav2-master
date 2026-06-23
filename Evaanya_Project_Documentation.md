# Evaanya Interiors - Complete Project Documentation

> **Version**: 1.0  
> **Last Updated**: December 2024  
> **Platform**: Web Application (React + TypeScript + Firebase)

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Client Application](#client-application)
4. [Admin Panel](#admin-panel)
5. [Database Schema](#database-schema)
6. [User Journeys](#user-journeys)
7. [Technical Reference](#technical-reference)

---

## Project Overview

### What is Evaanya Interiors?

Evaanya Interiors is a **digital interior design platform** that helps homeowners visualize and customize their home interiors. The platform consists of two main applications:

| Application | Purpose | Users |
|-------------|---------|-------|
| **Client App** | Customers browse templates, customize rooms, and request quotes | Homeowners |
| **Admin Panel** | Manage templates, products, leads, and users | Interior Designers & Admins |

### Key Features

**Client App:**
- Template Browser
- Room Customizer
- Budget Tracker
- PDF Quotation
- WhatsApp Integration

**Admin Panel:**
- Dashboard Analytics
- Lead Management
- User Management
- Template Editor
- Category Manager
- Product Import (CSV)

---

## System Architecture

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18 + TypeScript | User interfaces |
| **Styling** | Tailwind CSS | Responsive design |
| **Routing** | React Router | Navigation |
| **State** | React Context | Global state management |
| **Backend** | Firebase | Authentication, Database, Storage |
| **Database** | Firestore | NoSQL document database |
| **Auth** | Firebase Auth | User & Admin authentication |
| **Storage** | Firebase Storage | Image uploads |

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         USERS                                │
│   Customer        Designer         Admin                     │
│      │               │               │                       │
│      ▼               └───────┬───────┘                       │
│  ┌───────────┐         ┌─────▼─────┐                        │
│  │Client App │         │Admin Panel│                        │
│  │(evaanyav2)│         │(evaanya-  │                        │
│  │           │         │   admin)  │                        │
│  └─────┬─────┘         └─────┬─────┘                        │
│        │                     │                               │
│        └──────────┬──────────┘                               │
│                   ▼                                          │
│           ┌─────────────────┐                               │
│           │    Firebase     │                               │
│           │ ┌─────────────┐ │                               │
│           │ │    Auth     │ │                               │
│           │ ├─────────────┤ │                               │
│           │ │  Firestore  │ │                               │
│           │ ├─────────────┤ │                               │
│           │ │   Storage   │ │                               │
│           │ └─────────────┘ │                               │
│           └─────────────────┘                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Client Application

### Overview

The Client App is a **customer-facing web application** where homeowners can:
- Select their property details (layout, size, orientation)
- Choose a budget range
- Browse matching interior design templates
- Customize room-by-room product selections
- Download PDF quotations
- Contact designers via WhatsApp

### Application Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Landing page with "Start Your Journey" CTA |
| `/builder/homeType` | Home Type | Select property layout and type |
| `/builder/budget` | Budget | Choose budget range |
| `/results` | Results | View matching templates |
| `/customizer` | Customizer | Room-by-room product customization |
| `/my-projects` | My Projects | Saved project history |
| `/profile` | Profile | User account settings |

### User Flow

```
Home → Select Home Type → Set Budget → View Templates → Select Template → Customize Products → Download PDF / Contact
```

### Key Components

#### 1. ProjectContext (State Management)

The heart of the Client App - manages all project data:

| Function | What It Does |
|----------|--------------|
| `updateProjectField()` | Update any project property |
| `selectTemplate()` | Load a template and its products |
| `toggleItemSelection()` | Add/remove products from cart |
| `updateItemVariant()` | Change product variant (e.g., color) |
| `saveProject()` | Save project to Firestore |
| `trackPdfDownload()` | Record when user downloads PDF |
| `trackWhatsAppClick()` | Record when user clicks WhatsApp |

#### 2. Customizer Page

The main customization interface where users:
- **Navigate rooms** via tabs (Living Room, Kitchen, etc.)
- **Expand categories** (collapsed by default, click to see products)
- **Select/deselect products** with checkboxes
- **Choose variants** for products with options
- **See live budget updates** in the sidebar

**Visual Structure:**
```
┌─────────────────────────────────────────────────────────────┐
│  Header: Template Name | Budget Progress Bar               │
├──────────────────────────────┬──────────────────────────────┤
│                              │                              │
│    PREVIEW IMAGE             │    ROOM TABS                 │
│    (changes based on         │    [Living] [Kitchen] [Bed]  │
│     room/category)           │                              │
│                              │    CATEGORY DROPDOWNS        │
│                              │    ▶ TV Unit (2/3 selected)  │
│                              │    ▼ Sofa Back Wall          │
│                              │       ☑ Product 1  ₹45,000  │
│                              │       ☐ Product 2  ₹32,000  │
│                              │                              │
├──────────────────────────────┴──────────────────────────────┤
│  Budget Summary: Materials + Labor = Grand Total           │
│  [Download PDF] [Contact on WhatsApp]                       │
└─────────────────────────────────────────────────────────────┘
```

### Data Sources

The Client App fetches data from three main sources:

1. **Firestore `templates` collection** - Template metadata and images
2. **Firestore `template_products` collection** - Products for each template
3. **Firestore `room_config` collection** - Room names and categories
4. **Hardcoded `constants.ts`** - Fallback data if Firestore is empty

---

## Admin Panel

### Overview

The Admin Panel is an **internal tool** for interior designers and administrators to:
- View customer leads and analytics
- Manage user accounts
- Create and edit design templates
- Import products via CSV
- Configure room categories

### Role-Based Access

| Role | Dashboard | Leads | Users | Templates | Settings |
|------|-----------|-------|-------|-----------|----------|
| **Admin** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Designer** | ✅ | ✅ | ❌ | ✅ | ❌ |

### Application Routes

| Route | Page | Description |
|-------|------|-------------|
| `/login` | Login | Email/password authentication |
| `/` | Dashboard | Analytics overview |
| `/leads` | Leads | Customer project inquiries |
| `/users` | Users | Customer account management |
| `/templates` | Templates | View all templates |
| `/template-manager` | Template Manager | Create/edit templates |
| `/category-manager` | Category Manager | Manage room categories |
| `/settings` | Settings | Admin settings (coming soon) |

### Key Features

#### 1. Dashboard

Displays key metrics:
- Total leads (PDF downloads + WhatsApp clicks)
- Lead conversion funnel
- Recent activity timeline
- Template popularity

#### 2. Lead Management

View and manage customer inquiries:
- Filter by status (Draft, Contacted, Converted)
- See customer's selected template and budget
- View detailed customization choices
- Track interaction history

#### 3. Template Manager

Create and edit interior design templates:

**Template Creation Steps:**
1. **Details** - Name, description, base cost, filter tags
2. **Images** - Upload room preview images, category images
3. **Products** - Import products via CSV file
4. **Review** - Verify all information

**CSV Import Format:**
```csv
Room,Category,Product Name,Price,Type
Living Room,TV Unit,TV Unit Main Box,45000,base
Living Room,TV Unit,TV Unit Side Panel,12000,optional
Kitchen,Kitchen-Profile,Profile Light,8850,base
```

#### 4. Category Manager

Configure the room structure:
- Add/remove rooms (Living Room, Kitchen, etc.)
- Add/remove categories per room (TV Unit, Wardrobe, etc.)
- Reorder rooms and categories
- Enable/disable rooms

---

## Database Schema

### Firestore Collections

```
┌─────────────────────────────────────────────────────────────┐
│                    FIRESTORE COLLECTIONS                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  users ─────────────── has many ─────────► projects        │
│                                                             │
│  templates ─────────── contains ─────────► template_products│
│                                                             │
│  room_config ────────── categorizes ─────► template_products│
│                                                             │
│  admins ─────────────── creates ─────────► templates        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Collection Details

#### `users`
Stores customer accounts from the Client App.

| Field | Type | Description |
|-------|------|-------------|
| `uid` | string | Firebase Auth UID |
| `email` | string | User's email address |
| `phone` | string | Optional phone number |
| `displayName` | string | Display name |
| `createdAt` | timestamp | Account creation date |
| `lastActive` | timestamp | Last activity |

#### `projects`
Customer's saved interior design projects.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique project ID |
| `userId` | string | Owner's UID |
| `status` | string | draft/completed/contacted/converted |
| `selectedTemplateId` | string | Chosen template ID |
| `items` | array | Selected products |
| `totals` | object | Budget calculations |
| `pdfDownloaded` | timestamp | When PDF was downloaded |
| `whatsappClicked` | timestamp | When WhatsApp was clicked |

#### `templates`
Interior design template definitions.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Template ID |
| `name` | string | Template name |
| `description` | string | Description |
| `baseCost` | number | Starting price |
| `orientation` | array | East/West facing |
| `areaRange` | array | Supported sq.ft sizes |
| `layout` | array | Supported layouts |
| `homeType` | array | Supported home types |
| `roomImages` | map | Room → Image URL |
| `categoryImages` | map | Room → Category → Image URL |
| `isActive` | boolean | Published status |

#### `template_products`
Products associated with templates.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Product instance ID |
| `templateId` | string | Parent template |
| `productId` | string | Product identifier |
| `name` | string | Product name |
| `room` | string | Room name (must match room_config) |
| `category` | string | Category name |
| `basePrice` | number | Price |
| `isDefault` | boolean | Pre-selected by default |
| `variants` | array | Price variations |

#### `room_config`
Room and category configuration (source of truth).

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Room ID (slug) |
| `name` | string | Display name |
| `categories` | array | Categories in this room |
| `sortOrder` | number | Display order |
| `isActive` | boolean | Enabled status |

---

## User Journeys

### Customer Journey

1. **Discovery** - Visit website, Click "Start Your Journey"
2. **Configuration** - Select home layout, Choose budget range
3. **Exploration** - Browse matching templates, Select preferred design
4. **Customization** - Navigate through rooms, Select/deselect products, Review budget impact
5. **Conversion** - Download PDF quotation, Contact via WhatsApp

### Admin Workflow

1. **Setup** - Login to Admin Panel, Navigate to Template Manager
2. **Creation** - Click Create Template, Fill template details, Upload room/category images
3. **Products** - Prepare CSV file, Upload products CSV, Review parsed products
4. **Publish** - Review all information, Save template

---

## Technical Reference

### Client App File Structure

```
evaanyav2-1/
├── App.tsx              # Main app with routing
├── index.tsx            # Entry point
├── types.ts             # TypeScript interfaces
├── constants.ts         # Fallback data (templates, products)
├── context/
│   ├── ProjectContext.tsx   # Project state management
│   └── AuthContext.tsx      # User authentication
├── hooks/
│   ├── useRoomConfig.ts     # Fetch room configuration
│   └── useTemplates.ts      # Fetch templates & products
├── pages/
│   ├── Home.tsx             # Landing page
│   ├── Results.tsx          # Template browser
│   ├── Customizer.tsx       # Main customization page
│   ├── MyProjects.tsx       # Saved projects
│   ├── Profile.tsx          # User profile
│   └── Builder/             # Step-by-step wizard
│       ├── BuilderLayout.tsx
│       ├── StepHomeType.tsx
│       └── StepBudget.tsx
├── components/
│   ├── Layout/
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   └── UI/
│       ├── Button.tsx
│       └── Modal.tsx
└── utils/
    └── pdfGenerator.ts      # PDF quotation generation
```

### Admin Panel File Structure

```
evaanya-admin/
├── src/
│   ├── App.tsx              # Main app with routing
│   ├── main.tsx             # Entry point
│   ├── context/
│   │   └── AdminAuthContext.tsx  # Admin authentication
│   ├── lib/
│   │   ├── firebase.ts          # Firebase config
│   │   ├── templateService.ts   # Template CRUD operations
│   │   ├── roomCategoryService.ts  # Room config operations
│   │   ├── imageUpload.ts       # Image upload to Storage
│   │   └── migrationData.ts     # Seed data for migration
│   ├── pages/
│   │   ├── Dashboard.tsx        # Analytics dashboard
│   │   ├── Leads.tsx            # Lead management
│   │   ├── Users.tsx            # User management
│   │   ├── Templates.tsx        # Template list view
│   │   ├── TemplateManager.tsx  # Create/edit templates
│   │   ├── CategoryManager.tsx  # Room/category config
│   │   ├── Settings.tsx         # Admin settings
│   │   └── Login.tsx            # Admin login
│   ├── components/
│   │   ├── Layout/
│   │   │   └── AdminLayout.tsx  # Admin shell with sidebar
│   │   └── TemplateForm.tsx     # Template creation wizard
│   └── types/
│       └── template.ts          # TypeScript interfaces
```

### Key Dependencies

**Client App:**
- `react` ^18.x
- `react-router-dom` ^6.x
- `firebase` ^10.x
- `lucide-react` (icons)
- `html2canvas` (PDF generation)
- `dompurify` (HTML sanitization)

**Admin Panel:**
- `react` ^18.x
- `react-router-dom` ^6.x
- `firebase` ^10.x
- `tailwindcss` ^3.x
- `lucide-react` (icons)

### Environment Setup

**Prerequisites:**
- Node.js 18+
- npm or yarn
- Firebase project with Firestore, Auth, and Storage enabled

**Running the Client App:**
```bash
cd evaanyav2-1
npm install
npm run dev
# Opens at http://localhost:5173
```

**Running the Admin Panel:**
```bash
cd evaanya-admin
npm install
npm run dev
# Opens at http://localhost:5173
```

### Critical Data Dependencies

**IMPORTANT: Room and category names must match exactly across all systems!**

- Source of Truth: `room_config.name`
- Must Exactly Match: CSV 'Room' column, templates.roomImages keys, templates.categoryImages keys

**Example:**
- If `room_config` has "Living Room"
- CSV must use "Living Room" (not "living room" or "LivingRoom")
- Template images must use "Living Room" as the key

---

## Appendix

### Glossary

| Term | Definition |
|------|------------|
| **Template** | A pre-designed interior package with default products |
| **Product** | An individual item (TV Unit, Wardrobe, etc.) |
| **Variant** | A product option (color, finish, size) |
| **Category** | A group of related products (Kitchen-Top, Kitchen-Bottom) |
| **Lead** | A customer who downloaded PDF or clicked WhatsApp |
| **Base Product** | Products selected by default in a template |
| **Optional Product** | Products user can add/remove |

### Contact

- **WhatsApp**: +91 8977744602
- **Support**: Contact through the Admin Panel

---

*Documentation generated for Evaanya Interiors Platform*
