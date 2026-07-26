# Real Estate Website — Spring Boot Backend

Spring Boot 3.2 + MySQL backend for the Real Estate Website project (React frontend, separately).

## Stack
- Java 17, Spring Boot 3.2.5
- Spring Web, Spring Data JPA, Spring Security
- MySQL 8
- JWT auth (jjwt 0.12.5), BCrypt password hashing
- Lombok

## Prerequisites
- JDK 17+
- Maven 3.8+ (or use the included `mvnw` if you generate one via `mvn -N wrapper:wrapper`)
- MySQL 8 running locally (or update the connection URL for a remote instance)

## 1. Create the database
MySQL will auto-create the schema on first run because of `createDatabaseIfNotExist=true`
in the datasource URL — you just need MySQL itself running and reachable.

```sql
-- optional, only if you prefer to create it manually
CREATE DATABASE realestate;
```

## 2. Configure `application.properties`
Edit `src/main/resources/application.properties`:
```properties
spring.datasource.username=root
spring.datasource.password=yourpassword
jwt.secret=<a long random string, 32+ chars>
```
**Never commit a real `jwt.secret` or DB password to source control** — move these to
environment variables (`${DB_PASSWORD}`, `${JWT_SECRET}`) before deploying.

## 3. Run locally
```bash
mvn spring-boot:run
```
The API starts on `http://localhost:8080`.

Hibernate's `ddl-auto=update` will create all tables (`users`, `properties`,
`property_images`, `favorites`, `inquiries`) automatically on first startup.

## 4. Build a deployable JAR
```bash
mvn clean package
java -jar target/real-estate-backend-1.0.0.jar
```

## API Reference

### Auth (public)
| Method | Endpoint | Body |
|---|---|---|
| POST | `/api/auth/register` | `{ name, email, password, phone?, role? }` (role: BUYER/AGENT/ADMIN, defaults BUYER) |
| POST | `/api/auth/login` | `{ email, password }` → returns JWT |
| GET | `/api/auth/me` | *(requires `Authorization: Bearer <token>`)* |

### Properties
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/properties/search?location=&minPrice=&maxPrice=&propertyType=&bedrooms=&bathrooms=&furnished=&readyToMove=&page=0&size=12` | Public |
| GET | `/api/properties/{id}` | Public |
| POST | `/api/properties` | AGENT / ADMIN |
| PUT | `/api/properties/{id}` | Owning AGENT / ADMIN |
| DELETE | `/api/properties/{id}` | Owning AGENT / ADMIN |
| POST | `/api/properties/{id}/images` (multipart `file`) | Owning AGENT / ADMIN |

### Favorites (authenticated)
| Method | Endpoint |
|---|---|
| GET | `/api/favorites` |
| POST | `/api/favorites` `{ propertyId }` |
| DELETE | `/api/favorites/{propertyId}` |

### Inquiries
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/inquiries` `{ name, email, phone, preferredVisitDate, message, propertyId }` | Public |
| GET | `/api/inquiries/property/{propertyId}` | Owning AGENT / ADMIN |
| GET | `/api/inquiries/my-listings` | AGENT / ADMIN |

### Agent Dashboard
| Method | Endpoint |
|---|---|
| GET | `/api/agent/my-properties` |

## Auth flow
1. `POST /api/auth/register` or `/login` → returns `{ token, userId, name, email, role }`.
2. Send `Authorization: Bearer <token>` on every subsequent protected request.
3. `JwtAuthFilter` validates the token and loads the user into Spring Security's
   context on each request (stateless, no server-side sessions).

## Notes / next steps
- **Entities are returned directly** from some endpoints for simplicity. Spring Boot's
  default `open-in-view=true` keeps the Hibernate session open through serialization
  (so lazy fields like `agent` on `Property` won't throw), but for a production app,
  map to response DTOs instead to avoid leaking internal fields and to control the
  exact JSON shape.
- Image files are stored on local disk under `./uploads` and served at `/uploads/**`.
  For production, swap `FileStorageService` to upload to S3/Cloudinary instead.
- Add pagination metadata handling on the frontend — `/search` returns a Spring `Page`
  object (`content`, `totalElements`, `totalPages`, `number`, `size`).
- Suggested next additions: property comparison endpoint, price-drop notification
  scheduler (`@Scheduled`), and an EMI calculator endpoint (pure math, no DB needed).
