# Kisaan Sahayak â€” Farmer-Friendly Web Application

A full-stack platform connecting **Farmers**, **Buyers**, and **Admins**:

- Farmers list produce, manage crop records, and fulfill orders
- Buyers browse the marketplace and place orders
- Admins manage users, monitor listings/orders, and publish advisories (weather, pest, soil, general tips)

**Stack:** Spring Boot 3 (Java 17) + Spring Security (JWT) + MySQL Â· React 18 (Vite) + React Router + Axios

---

## 1. Prerequisites

- Java 17+ and Maven (or use the included `mvnw` if you add one â€” this project assumes a local Maven install)
- Node.js 18+ and npm
- MySQL 8+ running locally

## 2. Database setup

The backend will auto-create the schema/tables on startup (`spring.jpa.hibernate.ddl-auto=update`), but the **database itself** needs to exist (or rely on `createDatabaseIfNotExist=true` in the JDBC URL, already set).

Just make sure MySQL is running and you have a user with access. Default config expects:

```
host: localhost:3306
database: farmer_friendly_db   (auto-created)
username: root
password: root
```

Edit `backend/src/main/resources/application.properties` if your MySQL credentials differ:

```properties
spring.datasource.username=root
spring.datasource.password=root
```

## 3. Run the backend

```bash
cd backend
mvn spring-boot:run
```

The API starts on **http://localhost:8080**.

### Creating the first Admin account

There is no public "sign up as Admin" option (by design â€” buyers/farmers self-register, admins should be provisioned deliberately). To create one, register as a normal user then flip their role directly in the database once the app has started and the `users` table exists:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-admin-email@example.com';
```

Log out and back in afterward so a fresh JWT is issued with the ADMIN role.

## 4. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

The app starts on **http://localhost:5173** and talks to the backend at `http://localhost:8080/api` (see `src/api/axios.js`).

## 5. Project structure

```
farmer-friendly-app/
â”œâ”€â”€ backend/                     Spring Boot API
â”‚   â””â”€â”€ src/main/java/com/farmerapp/
â”‚       â”œâ”€â”€ model/                JPA entities (User, Product, Order, CropRecord, Advisory)
â”‚       â”œâ”€â”€ repository/           Spring Data repositories
â”‚       â”œâ”€â”€ dto/                  Request/response DTOs
â”‚       â”œâ”€â”€ security/             JWT filter, util, UserDetailsService
â”‚       â”œâ”€â”€ config/                Spring Security configuration
â”‚       â”œâ”€â”€ service/               Business logic
â”‚       â”œâ”€â”€ controller/            REST endpoints
â”‚       â””â”€â”€ exception/             Global exception handling
â””â”€â”€ frontend/                    React (Vite) app
    â””â”€â”€ src/
        â”œâ”€â”€ api/axios.js           Axios instance + JWT interceptor
        â”œâ”€â”€ context/AuthContext.jsx  Auth state (login/register/logout)
        â”œâ”€â”€ components/            Navbar, PrivateRoute
        â””â”€â”€ pages/                  Home, Login, Register, Dashboard,
                                     Marketplace, MyProducts, CropRecords,
                                     FarmerOrders, MyOrders, Advisory, AdminPanel
```

## 6. API overview

| Area       | Endpoint                                   | Access             |
|------------|---------------------------------------------|--------------------|
| Auth       | `POST /api/auth/register`, `/login`        | Public             |
| Products   | `GET /api/products/browse`                 | Public             |
| Products   | `POST/PUT/DELETE /api/products/**`, `GET /api/products/mine` | Farmer (auth)      |
| Orders     | `POST /api/orders`, `GET /api/orders/as-buyer` | Buyer (auth)   |
| Orders     | `GET /api/orders/as-farmer`, `PATCH /api/orders/{id}/status` | Farmer (auth) |
| Crop records | `GET/POST/PUT/DELETE /api/crop-records/**` | Farmer (auth)    |
| Advisories | `GET /api/advisories/public`                | Public             |
| Advisories | `POST/DELETE /api/advisories/**`           | Admin (auth)       |
| Admin      | `GET /api/admin/users`, `/products`, `/orders`, `/stats` | Admin (auth) |
| Admin      | `PATCH /api/admin/users/{id}/activate|deactivate` | Admin (auth) |

All authenticated requests need `Authorization: Bearer <token>` â€” handled automatically by the frontend's axios interceptor once logged in.

## 7. Notes & next steps

- Passwords are hashed with BCrypt; JWTs are signed with HS256 (change `app.jwt.secret` in `application.properties` before any real deployment).
- Product images are just URLs for now (`imageUrl` field) â€” swap in real file upload/storage (e.g. S3) if needed.
- Weather/advisory content here is admin-authored; wiring in a live weather API (e.g. OpenWeatherMap) is a natural next step for the advisory feed.
- Order flow is simple (PENDING â†’ CONFIRMED â†’ SHIPPED â†’ DELIVERED/CANCELLED) with no payments integration â€” add a payment gateway if this needs to handle real transactions.

