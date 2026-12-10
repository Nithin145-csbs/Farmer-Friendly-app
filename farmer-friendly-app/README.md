# Kisaan Sahayak — Farmer-Friendly Web Application

A full-stack platform connecting **Farmers**, **Buyers**, and **Admins**:

- Farmers list produce, manage crop records, and fulfill orders
- Buyers browse the marketplace and place orders
- Admins manage users, monitor listings/orders, and publish advisories (weather, pest, soil, general tips)

**Stack:** Spring Boot 3 (Java 17) + Spring Security (JWT) + MySQL · React 18 (Vite) + React Router + Axios

---

## Local quick start (no MySQL required)

Use Java 17 or newer, Maven, and Node.js with npm. Start the backend from the repository root:

```bash
cd farmer-friendly-app/backend
mvn spring-boot:run "-Dspring-boot.run.profiles=local"
```

In a second terminal, start the frontend from the repository root:

```bash
cd farmer-friendly-app/frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The backend is at **http://localhost:8080**. This profile binds the backend to loopback, uses an in-memory database, and generates a fresh signing key at startup. Data and active login tokens are lost when the backend stops. Use the default frontend URL (not 127.0.0.1) unless you also set the CORS origin.

Run the backend smoke test with `mvn test` from `farmer-friendly-app/backend`.

## Optional: persist data with MySQL

Set up MySQL 8, create a `farmer_friendly_db` database, and create a dedicated database user with privileges on that database. Hibernate creates the application tables; the application does not create the database itself.

Set these environment variables in the shell before starting the backend. Set secrets in your environment or secret manager, not in Git:

| Variable | Value |
|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:mysql://localhost:3306/farmer_friendly_db` (default) |
| `FARMER_DB_USERNAME` | Your dedicated MySQL username |
| `FARMER_DB_PASSWORD` | Your dedicated MySQL user's password |
| `FARMER_JWT_SECRET` | A randomly generated signing secret at least 32 bytes long |
| `APP_CORS_ALLOWED_ORIGIN` | Frontend origin; defaults to `http://localhost:5173` |

From `farmer-friendly-app/backend`, run `mvn spring-boot:run` without the local profile. For a different backend URL, set the frontend's `VITE_API_URL` before starting Vite or building, including its `/api` suffix.

### Creating the first Admin account

There is no public "sign up as Admin" option (by design — buyers/farmers self-register, admins should be provisioned deliberately). To create one, register as a normal user then flip their role directly in the database once the app has started and the `users` table exists:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-admin-email@example.com';
```

Log out and back in afterward so a fresh JWT is issued with the ADMIN role.

## Project structure

```
farmer-friendly-app/
├── backend/                     Spring Boot API
│   └── src/main/java/com/farmerapp/
│       ├── model/                JPA entities (User, Product, Order, CropRecord, Advisory)
│       ├── repository/           Spring Data repositories
│       ├── dto/                  Request/response DTOs
│       ├── security/             JWT filter, util, UserDetailsService
│       ├── config/                Spring Security configuration
│       ├── service/               Business logic
│       ├── controller/            REST endpoints
│       └── exception/             Global exception handling
└── frontend/                    React (Vite) app
    └── src/
        ├── api/axios.js           Axios instance + JWT interceptor
        ├── context/AuthContext.jsx  Auth state (login/register/logout)
        ├── components/            Navbar, PrivateRoute
        └── pages/                  Home, Login, Register, Dashboard,
                                     Marketplace, MyProducts, CropRecords,
                                     FarmerOrders, MyOrders, Advisory, AdminPanel
```

## API overview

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

All authenticated requests need `Authorization: Bearer <token>` — handled automatically by the frontend's axios interceptor once logged in.

## Notes & next steps

- Passwords are hashed with BCrypt; JWTs are signed with HS256 (the MySQL setup requires a supplied `FARMER_JWT_SECRET`).
- Product images are just URLs for now (`imageUrl` field) — swap in real file upload/storage (e.g. S3) if needed.
- Weather/advisory content here is admin-authored; wiring in a live weather API (e.g. OpenWeatherMap) is a natural next step for the advisory feed.
- Order flow is simple (PENDING → CONFIRMED → SHIPPED → DELIVERED/CANCELLED) with no payments integration — add a payment gateway if this needs to handle real transactions.
