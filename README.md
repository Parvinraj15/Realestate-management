# CrestView Realty — Real Estate Management System

A full-stack Real Estate Management System built with **React.js**, **Bootstrap 5**, **Java 21 + Spring Boot 3**, **Spring Security + JWT**, **MySQL**, and **Google Maps API**.

## Features by Role

- **Public & Buyers**: Browse featured & recently added properties, search/filter by location, Buy/Rent, category, bedrooms, and price range, sort results, explore locations & nearby places on Google Maps with **Get Directions**, save favourites, submit owner enquiries, and book property visits.
- **Property Owners / Sellers**: Register & log in, create/edit/delete property listings, upload multiple property images or add image URLs, mark exact coordinates on Google Maps, toggle availability, respond to enquiries, and confirm/reject visit appointments.
- **Administrators**: View platform KPIs (Total Users, Properties, Available, Pending, Approved, Buyers, Sellers, Enquiries, Appointments), approve/reject listings, manage users, manage property categories, and oversee all enquiries & appointments.

## Project Structure

```text
realestate management/
├── backend/                  # Spring Boot 3 REST API (Maven Wrapper included)
│   ├── src/main/java/com/example/realestatebackend/
│   │   ├── config/           # WebConfig & DataInitializer (auto-seeds demo data)
│   │   ├── controller/       # REST controllers (/api/auth, /api/properties, /api/favorites, etc.)
│   │   ├── dto/              # Request/Response records with validation
│   │   ├── exception/        # GlobalExceptionHandler & custom exceptions
│   │   ├── model/            # JPA Entities & Enums
│   │   ├── repository/       # Spring Data JPA repositories
│   │   ├── security/         # JWT service, filter, SecurityConfig
│   │   └── service/          # Business logic & dynamic search Specification
│   └── src/main/resources/application.yml
├── frontend/                 # React 18 + Bootstrap 5 SPA
│   ├── public/index.html
│   └── src/
│       ├── api/              # Axios instance with JWT interceptor
│       ├── components/       # Navbar, Footer, PropertyCard, PropertySearchBar, GoogleMapView
│       ├── context/          # AuthContext
│       ├── pages/            # Public pages, User Dashboard, Admin Dashboard
│       └── styles/custom.css # Navy, White, and Gold theme
├── schema.sql                # MySQL schema & seed categories/roles
└── README.md
```

## Prerequisites

- **Java 21+** (JDK)
- **MySQL 8.x** running on `localhost:3306`
- **Node.js 20+** and **npm**

## Setup & Execution

### 1. Database (MySQL)

Create the schema (optional — Spring Boot `ddl-auto: update` and `DataInitializer` also auto-create tables and seed demo accounts & listings on startup):

```bash
mysql -u root -p < schema.sql
```

Update your MySQL credentials in `backend/src/main/resources/application.yml` (or set `DB_USERNAME` and `DB_PASSWORD` environment variables).

### 2. Backend (Spring Boot)

From the `backend/` folder on Windows:

```powershell
cd backend
$env:DB_PASSWORD="YOUR_MYSQL_ROOT_PASSWORD"
.\mvnw.cmd spring-boot:run
```

For quick local testing without configuring a MySQL password, you can run with the embedded H2 (`MODE=MySQL`) profile:

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=h2"
```

Backend API runs on `http://localhost:8080`. Health check: `GET http://localhost:8080/api/health`.

### 3. Frontend (React.js)

From the `frontend/` folder:

```powershell
cd frontend
npm install
# Optional: copy .env.example to .env and add your Google Maps API Key
npm start
```

Frontend runs on `http://localhost:3000`.

## Demo Credentials

`DataInitializer` automatically seeds the following accounts (all use password `password123`):

| Role | Username | Password |
|------|----------|----------|
| **Admin** | `admin` | `password123` |
| **Owner / Seller** | `owner1` | `password123` |
| **Buyer** | `buyer1` | `password123` |
