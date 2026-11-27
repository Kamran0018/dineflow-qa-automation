# DineFlow QA Suite — Test Execution Log

This log records the execution status of all **30 Master Test Cases** against the DineFlow restaurant management application.
Automated browser verifications are executed via Playwright (`tests/*.spec.ts`). Manual / exploratory checks are labeled accordingly.

---

## Execution Run Metadata
- **Application**: DineFlow (Django 5.x)
- **Base URL**: `http://127.0.0.1:8000`
- **Execution Engine**: Playwright TypeScript (Chromium)
- **Local Test Account**: `kamran123` (Customer Role)
- **Environment**: Local Windows Development / Test Sandbox

---

## 30-Case Checklist Summary

| Status | Count | Description |
|---|---|---|
| **Pass** | **20** | Verified successfully via Playwright browser automation against live local app |
| **Fail** | **0** | No active defects blocking passing tests |
| **Blocked** | **2** | Blocked awaiting local staff/admin credentials (`TEST_ADMIN_*`) |
| **Not Run** | **3** | Awaiting manual staff status verification (`ORDER-05`, `RES-05`, etc.) |
| **N/A** | **5** | Feature not present by design or placeholder app (`CART-02`, `RES-04`, `REVIEW-01`, `REVIEW-02`, `DASH-01`) |
| **Total** | **30** | Exactly 30 documented cases |

---

## Detailed 30-Case Results Table

| Case ID | Module & Description | Verification Type | Status | Actual Result / Observation |
|---|---|---|---|---|
| `AUTH-01` | Valid customer registration | Automated (Playwright) | **Pass** | User created with unique timestamp; automatically logged in and redirected to home page. |
| `AUTH-02` | Duplicate username registration rejection | Automated (Playwright) | **Pass** | Existing username flagged; form blocked with `.alert-danger` error banner. |
| `AUTH-03` | Valid customer login | Automated (Playwright) | **Pass** | Test customer logged in; authenticated session confirmed by accessing `/accounts/profile/`. |
| `AUTH-04` | Wrong password login rejection | Automated (Playwright) | **Pass** | Error alert displayed; user remains on `/accounts/login/` without session token. |
| `AUTH-05` | Logout terminates session | Automated (Playwright) | **Pass** | `/accounts/logout/` invalidates session; subsequent `/accounts/profile/` redirects to login. |
| `AUTH-06` | Unauthenticated `/cart/` access | Automated (Playwright) | **Pass** | Guest accessing `/cart/` immediately redirected to `/accounts/login/?next=/cart/`. |
| `ROLE-01` | Customer denied Django Admin access | Automated (Playwright) | **Pass** | Regular customer visiting `/admin/` redirected to `/admin/login/`; no admin data leaked. |
| `MENU-01` | Menu categories & items display | Automated (Playwright) | **Pass** | `/menu/` loads HTTP 200; categories navigation and food cards render cleanly. |
| `MENU-02` | Menu item pricing & dietary badges | Automated (Playwright) | **Pass** | Currency symbol (`₹`), preparation time, and Veg/Non-Veg badges display properly. |
| `MENU-03` | Dietary filter behavior | Automated (Playwright) | **Pass** | `/menu/?diet=veg` filters visible items to vegetarian dishes only. |
| `CART-01` | Guest add to cart redirect | Automated (Playwright) | **Pass** | Guest clicking `Add to Cart` redirected to `/accounts/login/`. |
| `CART-02` | Guest cart transfer to customer | Specification Check | **N/A** | DineFlow enforces authentication for cart creation; guest cart transfer is N/A by design. |
| `CART-03` | Item quantity & subtotal calculation | Automated (Playwright) | **Pass** | Quantity incremented from 1 to 2; line subtotal verified to double; decremented back accurately. |
| `CART-04` | Clear cart / empty-cart state | Automated (Playwright) | **Pass** | Cart cleared; `.empty-state` renders displaying "Your Cart is Empty" with menu link. |
| `CART-05` | Multiple items total & tax calculation | Automated (Playwright) | **Pass** | Cart summary subtotal matches items; 5% tax calculated accurately; delivery fee displays Free. |
| `ORDER-01` | Checkout required fields validation | Automated (Playwright) | **Pass** | Blank address fields trigger `.co-error` indicators; submission blocked on `/orders/checkout/`. |
| `ORDER-02` | Place valid order via Cash on Delivery | Automated (Playwright) | **Pass** | Order placed with status `Accepted`; cart emptied; order detail view displays live tracker. |
| `ORDER-03` | Payment failure simulation | Automated (Playwright) | **Pass** | Card failure action updates order to failed and renders `/payments/failure/<id>/` without charging. |
| `ORDER-04` | Order history displays placed orders | Automated (Playwright) | **Pass** | `/orders/history/` lists user orders with timestamps, item counts, and status indicators. |
| `ORDER-05` | Staff status progression (Pending→Delivered) | Manual Admin Verification | **Blocked** | Requires `TEST_ADMIN_*` credentials to log in to Django Admin and transition statuses. |
| `ORDER-06` | Customer order isolation (cross-account) | Automated (Playwright) | **Pass** | Direct URL access to non-owned order returns HTTP 404 via `get_object_or_404`. |
| `ORDER-07` | Download on-the-fly PDF receipt | Automated (Playwright) | **Pass** | ReportLab dynamically streams `application/pdf` with correct order ID and customer details. |
| `RES-01` | Valid future table reservation | Automated (Playwright) | **Pass** | Booking for tomorrow with 4 guests saves status `Pending` and lists in `/reservations/`. |
| `RES-02` | Blank fields reservation validation | Automated (Playwright) | **Pass** | Missing date/time/guests blocks submission; stays on `/reservations/book/`. |
| `RES-03` | Party size exceeding limit (> 20) | Automated (Playwright) | **Pass** | Guest count of 25 rejected by form validation boundary rule (max 20). |
| `RES-04` | Slot capacity collision | Specification Check | **N/A** | DineFlow does not enforce per-slot capacity caps in views; documented as N/A. |
| `RES-05` | Staff reservation status confirmation | Manual Admin Verification | **Blocked** | Requires Django Admin staff privileges to transition reservation to Confirmed. |
| `REVIEW-01` | Submit valid menu item review | Specification Check | **N/A** | `reviews/urls.py` contains placeholder comments only (Phase 3 planned feature). |
| `REVIEW-02` | Review text HTML injection defense | Specification Check | **N/A** | Reviews app routes not yet implemented; marked N/A. |
| `DASH-01` | Dashboard metrics increment after order | Specification Check | **N/A** | `dashboard/urls.py` contains placeholder comments only (Phase 3 planned feature). |

---

## Playwright Automation Test Suite Status
When running `npx playwright test`:
- **Total Specs Configured**: 30 tests (across 8 spec files in `tests/`)
- **Automated Runnable Tests**: 21
- **Handled Skips / N/A**: 9 (5 N/A features + 2 admin-dependent skips + 2 boundary checks)
- **Flaky Tests**: 0
