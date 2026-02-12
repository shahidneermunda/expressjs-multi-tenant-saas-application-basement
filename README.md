# Express Multi-Tenant Application

A multi-tenant Express.js application with Inertia.js and React, featuring master authentication and tenant isolation.

## Prerequisites

- Node.js (v14 or higher)
- MySQL database
- npm or yarn

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file and configure it:

```bash
cp .env.example .env
```

Edit `.env` and update the following variables:

```env
# Database Configuration
DB_USER=root
DB_PASS=your_password
DB_HOST=127.0.0.1
DB_MASTER_NAME_DEV=express_multi_tenant_master

# Session Secret (change this in production!)
SESSION_SECRET=your-secret-key-change-this-in-production
```

### 3. Create Master Database

Create the master database in MySQL:

```sql
CREATE DATABASE express_multi_tenant_master;
```

### 4. Run Migrations and Seeders

Run the master database migrations:

```bash
npm run migrate:master
```

Seed the master database with demo data:

```bash
npm run seed:master
```

This will create:
- Demo tenants
- Demo master user (email: `admin@example.com`, password: `password`)

### 5. Setup Tenant Databases

Run tenant migrations (this will create databases for each tenant):

```bash
npm run migrate:tenants
```

Seed tenant databases:

```bash
npm run seed:tenants
```

**Or run everything at once:**

```bash
npm run setup
```

## Running the Application

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

## Accessing the Application

### Master Login

- **URL**: `http://localhost:3000/master/login`
- **Default Credentials**:
  - Email: `admin@example.com`
  - Password: `password`

### Tenant Access

Tenant access is based on subdomain routing. For example:
- `apple.localhost:3000/dashboard` - Access Apple tenant
- `orange.localhost:3000/dashboard` - Access Orange tenant

To test locally, you can:
1. Add entries to your `/etc/hosts` file (Linux/Mac) or `C:\Windows\System32\drivers\etc\hosts` (Windows):
   ```
   127.0.0.1 apple.localhost
   127.0.0.1 orange.localhost
   ```

2. Access via `http://apple.localhost:3000/dashboard`

## Project Structure

```
express-multi-tenant/
├── config/              # Database configuration
├── controllers/         # Route controllers
│   ├── masterController.js
│   └── tenantController.js
├── lib/                 # Utility libraries
│   └── tenantManager.js
├── middleware/          # Express middleware
│   ├── identifyTenant.js
│   └── requireMasterAuth.js
├── migrations/          # Database migrations
│   ├── masters/         # Master DB migrations
│   └── tenants/         # Tenant DB migrations
├── models/              # Sequelize models
├── resources/           # Frontend resources
│   └── js/
│       └── Pages/       # React components (Inertia pages)
│           └── MasterLogin.jsx
├── routes/              # Express routes
│   ├── masterRoutes.js
│   └── tenantRoutes.js
├── scripts/             # Utility scripts
├── seeders/             # Database seeders
└── server.js            # Application entry point
```

## Available Scripts

- `npm start` - Start the server
- `npm run dev` - Start the server in development mode with auto-reload
- `npm run migrate:master` - Run master database migrations
- `npm run migrate:tenants` - Run tenant database migrations
- `npm run seed:master` - Seed master database
- `npm run seed:tenants` - Seed tenant databases
- `npm run setup` - Run all migrations and seeders
- `npm run gen:tenant-model` - Generate a new tenant model

## Routes

### Master Routes

- `GET /master/login` - Master login page
- `POST /master/login` - Master login submission
- `POST /master/logout` - Master logout
- `GET /master/dashboard` - Master dashboard (protected)

### Tenant Routes

- `GET /dashboard` - Tenant dashboard (requires tenant identification)

## Notes

- The application uses session-based authentication for master users
- Tenant identification is done via subdomain routing
- Each tenant has its own isolated database
- React components are located in `resources/js/Pages/`
- You'll need to configure a build process (Webpack/Vite) for React components in production

## Troubleshooting

### Database Connection Issues

- Ensure MySQL is running
- Verify database credentials in `.env`
- Check that the master database exists

### Port Already in Use

- Change the `PORT` in your `.env` file
- Or kill the process using the port

### Migration Errors

- Ensure the master database exists
- Check database user permissions
- Verify Sequelize configuration

## License

ISC
