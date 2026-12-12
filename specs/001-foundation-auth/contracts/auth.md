# F01 HTTP and operator contracts

| Endpoint | Input / output | Authorization |
| --- | --- | --- |
| GET /api/health | DB readiness response | Public, minimal fields |
| GET /api/auth/csrf | Issue CSRF cookie and return matching proof | Anonymous or authorized browser |
| POST /api/auth/login | portal, identifier, password → account view and session cookie | CSRF, valid credentials, matching portal and active account |
| GET /api/auth/me | id, name, role | Valid session, no idle extension |
| POST /api/auth/activity | Update last explicit user activity | Valid session and CSRF |
| POST /api/auth/logout | End current session, clear cookie | CSRF, idempotent for missing session |
| POST /api/auth/password | Current and new password; success invalidates all sessions | Valid session and CSRF |
| GET /api/auth/landing/:role | Minimal role and current identity | Valid session and exact role |
| GET /api/auth/accounts/:id | Minimal self account view | Valid session and ID equals authenticated owner |

401 for missing session or generic login rejection, 403 for role/owner or CSRF rejection, 400 for invalid payload or password policy, 429 for a restricted login attempt with retry indication. Error responses in Vietnamese. No response serializes credentials or session internals. Nest Swagger exposes the contract. Bootstrap and seed are internal CLI commands restricted operationally to authorized deployment operators. No public bootstrap endpoint.
