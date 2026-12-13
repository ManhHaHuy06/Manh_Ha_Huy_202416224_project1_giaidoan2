# F02 REST

| Route | Authorized actor | Behavior |
| --- | --- | --- |
| POST /api/members/register | Public + CSRF | name, mobile, password → member code; duplicate canonical mobile 409 |
| GET/PATCH /api/members/me | CUSTOMER | Own name, mobile read-only, optional email and date of birth |
| GET/POST /api/members/me/addresses | CUSTOMER | List or create own validated address |
| PATCH/DELETE /api/members/me/addresses/:id | CUSTOMER | Change own address/default or delete; foreign record 404 |
| GET /api/members/search?q= | SUPPORT_MANAGER, SUPPORT_STAFF, CASHIER | Search name, code or phone; cashier view includes ID, code, name and available points; excludes phone and other personal details |
| PATCH /api/members/:id/status | SUPPORT_MANAGER | ACTIVE/LOCKED with nonempty reason; revoke sessions and write history |
| GET/POST /api/staff | SUPPORT_MANAGER | List four groups or create name, internal username, role and initial password |
| PATCH /api/staff/:id | SUPPORT_MANAGER | Edit name/username/allowed role; never edit a manager/customer through this route |
| PATCH /api/staff/:id/status | SUPPORT_MANAGER | ACTIVE/LOCKED with reason; conflict if open work when locking |

Every write uses F01 CSRF and validates the DTO. A role change revokes prior authentication to avoid retaining former access. Work owners F06/F08 write or retire coordination assignments in their domain transaction, with account locks. No endpoint assigns fake tasks or bypasses D07-A.
