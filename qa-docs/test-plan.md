# DineFlow QA Automation — Test Plan

## 1. Project Scope
This test plan covers the **DineFlow** restaurant management web application located in `restro/`.
The goal is to validate core customer and administrative workflows using both manual test cases and automated browser tests (Playwright with TypeScript).

### In Scope
- **Public & Navigation**: Home (`/`), About (`/about/`), Contact (`/contact/`), Menu (`/menu/`, `/menu/<id>/`).
- **Authentication & Accounts**: Registration (`/accounts/register/`), Login (`/accounts/login/`), Logout (`/accounts/logout/`), Profile (`/accounts/profile/`), protected-page access redirects.
- **Cart**: Viewing cart (`/cart/`), adding items (`/cart/add/<id>/`), updating quantities (`/cart/update/<id>/`), removing items (`/cart/remove/<id>/`), clearing cart (`/cart/clear/`).
- **Orders & Checkout**: Checkout (`/orders/checkout/`), order history (`/orders/history/`), order detail (`/orders/<id>/`), order cancellation (`/orders/<id>/cancel/`), receipt download (`/orders/<id>/receipt/`).
- **Payments (Test/Local Only)**: Payment process (`/payments/process/<id>/`), success/failure views, UPI QR flow (`/payments/upi/`).
- **Reservations**: Reservation list (`/reservations/`), booking form (`/reservations/book/`), detail (`/reservations/<id>/`), cancellation (`/reservations/<id>/cancel/`).
- **Admin**: Django Admin (`/admin/`) access control (non-admin users restricted) and order/reservation management.

### Out of Scope
- Production deployments, real customer data, or real payment gateway transactions.
- `dashboard/` and `reviews/` apps (currently placeholder URLs in `restro/`).
- REST API testing (no public REST API endpoints are currently exposed in `restro/restaurant_management/urls.py`; documented as a future enhancement).

## 2. Environment & Test Data
- **Application**: Django (`restro/manage.py runserver`), default URL `http://127.0.0.1:8000` (configurable via `BASE_URL`).
- **Database**: Local SQLite (`restro/db.sqlite3`) for development/testing.
- **Test Accounts**: Supplied via environment variables (`TEST_USER_USERNAME`, `TEST_USER_PASSWORD`, `TEST_ADMIN_USERNAME`, `TEST_ADMIN_PASSWORD`)—never hard-coded.
- **Test Data**: Clearly named synthetic data (e.g., `QA Test Address`, future reservation dates).

## 3. Approach
1. **Manual & Exploratory Testing**: Execute the 30 master test cases (`AUTH-01` to `DASH-01`) defined in `qa-docs/test-cases.md` and record results in `qa-docs/test-execution-log.md`.
2. **Automated Testing**: Run Playwright TypeScript specs in `tests/` (`auth.spec.ts`, `role.spec.ts`, `menu.spec.ts`, `cart.spec.ts`, `orders.spec.ts`, `reservations.spec.ts`, `reviews.spec.ts`, `dashboard.spec.ts`) against the local DineFlow server.
   - Use accessible locators (`getByRole`, `getByLabel`, `locator`) with strict assertions.
   - Keep tests independent, deterministic, and free of fixed sleeps.
   - Capture screenshots, traces, and HTML reports on failure.
3. **Database & API Scope**: Verify database relationships read-only where safe. REST API testing is deferred until public endpoints are introduced in DineFlow.

## 4. Risks & Mitigations
- **Server not running**: Automated tests will fail connection checks. Mitigation: Document clearly how to start `python manage.py runserver` and mark unrun tests as Blocked.
- **Missing test credentials**: Auth-dependent tests cannot run without `TEST_USER_*` env vars. Mitigation: Skip/block gracefully with clear instructions.
- **Dynamic/empty menu data**: Cart and order tests require at least one available `MenuItem`. Mitigation: Document seed data prerequisites.

## 5. Definition of Done
- All QA documentation files (`test-plan.md`, `test-cases.md`, `bug-report-template.md`, `test-execution-log.md`) are complete.
- Playwright TypeScript suite is configured at workspace root and runs cleanly against local DineFlow.
- All applicable workflows have automated coverage with failure artifacts enabled.
- `README.md` and GitHub Actions workflow are in place.
