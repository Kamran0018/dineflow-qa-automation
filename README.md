# DineFlow QA Automation Suite

An end-to-end QA Engineering and browser automation project built with **Playwright** and **TypeScript** for the **DineFlow** restaurant management web application.

[![Playwright](https://img.shields.io/badge/Playwright-v1.49-green.svg)](https://playwright.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-ES2022-blue.svg)](https://www.typescriptlang.org/)
[![Django](https://img.shields.io/badge/Django-5.x-darkgreen.svg)](https://www.djangoproject.com/)

---

## Project Overview

**DineFlow** is a full-featured Django restaurant management web application supporting customer account registration, online menu browsing, cart management, checkout with multiple payment methods (Cash on Delivery, simulated Card, and UPI QR), table reservations, and administrative order tracking.

This QA repository provides:
- **30 Formal Master Test Cases** across 8 functional modules (`AUTH`, `ROLE`, `MENU`, `CART`, `ORDER`, `RES`, `REVIEW`, `DASH`).
- **Playwright TypeScript Suite** containing modular specs with accessible locators, deterministic assertions, and zero arbitrary sleeps.
- **Test Strategy & Defect Documentation** including a master test plan, execution log, and defect report template.
- **GitHub Actions CI Pipeline** configured to clone the application, migrate SQLite, seed a test user, start the server, and execute headless Playwright tests with failure artifact uploads.

---

## Relationship with DineFlow Application

The DineFlow web application source code is maintained in its dedicated repository:
👉 [Kamran0018/Restaurant-Manager-django](https://github.com/Kamran0018/Restaurant-Manager-django)

This repository (`dineflow-qa-automation`) hosts the test engineering project. In a local setup or continuous integration pipeline, the application lives alongside the QA suite in a `restro/` folder.

---

## Repository Structure

```text
dineflow-qa-automation/
├── .github/
│   └── workflows/
│       └── playwright.yml        # GitHub Actions continuous integration workflow
├── qa-docs/
│   ├── test-plan.md              # Scope, approach, risk assessment, and definition of done
│   ├── test-cases.md             # 30 detailed test specifications (preconditions, steps, expected)
│   ├── test-execution-log.md     # Execution status, verification notes, and results breakdown
│   └── bug-report-template.md    # Reusable defect reporting template
├── tests/
│   ├── helpers.ts                # Shared authentication and cart helper utilities
│   ├── auth.spec.ts              # AUTH-01 – AUTH-06 (Registration, login, logout, protected routes)
│   ├── role.spec.ts              # ROLE-01 (Role boundary: customer denied Django Admin)
│   ├── menu.spec.ts              # MENU-01 – MENU-03 (Categories, pricing, dietary flags & filters)
│   ├── cart.spec.ts              # CART-01 – CART-05 (Quantities, subtotal math, empty states)
│   ├── orders.spec.ts            # ORDER-01 – ORDER-07 (Validation, cash orders, card failure, PDF receipt)
│   ├── reservations.spec.ts      # RES-01 – RES-05 (Booking, field validation, guest boundary)
│   ├── reviews.spec.ts           # REVIEW-01 – REVIEW-02 (Phase 3 planned features)
│   └── dashboard.spec.ts         # DASH-01 (Phase 3 planned features)
├── .env.example                  # Safe configuration template (committed)
├── .gitignore                    # Secrets, node_modules, and test artifact exclusions
├── package.json                  # Scripts and devDependencies
├── playwright.config.ts          # Base URL, screenshot/trace capture, reporter configuration
├── tsconfig.json                 # TypeScript compiler options
└── README.md
```

---

## Test Coverage & Verified Results

### 1. 30-Case Master Checklist Summary
Detailed in [qa-docs/test-execution-log.md](qa-docs/test-execution-log.md):

| Category | Count | Status | Notes |
|---|---|---|---|
| **Pass** | **20** | Verified | Tested against live local DineFlow instance via Playwright |
| **Blocked** | **2** | Blocked | `ORDER-05`, `RES-05` require local staff/admin credentials |
| **Not Run** | **3** | Not Run | Scheduled for exploratory admin verification |
| **N/A** | **5** | N/A | `CART-02`, `RES-04` (not in app design); `REVIEW-01`, `REVIEW-02`, `DASH-01` (Phase 3 placeholders) |
| **Total** | **30** | Master Cases | 100% reconciled across all 8 DineFlow modules |

### 2. Latest Playwright Automation Run
- **Total Specs Configured**: 30 tests in `tests/`
- **Passed**: 20
- **Failed**: 0
- **Skipped / Handled N/A**: 10 (features planned in Phase 3 or requiring staff role)
- **Flaky**: 0

---

## Local Setup & Execution Guide (Windows)

### Prerequisites
1. **Node.js** (v18.x or v22.x LTS) & **npm**
2. **Python 3.10+** (for running the DineFlow backend)

---

### Step 1: Obtain the DineFlow Backend

If `restro/` is not already in your workspace, clone it alongside this suite:
```powershell
git clone https://github.com/Kamran0018/Restaurant-Manager-django.git restro
```

Set up and start DineFlow (in Terminal 1):
```powershell
cd restro
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```
Verify the app is accessible at `http://127.0.0.1:8000/`.

---

### Step 2: Install QA Dependencies & Playwright Browsers

In the root directory of this project (Terminal 2):
```powershell
npm install
npx playwright install chromium
```

---

### Step 3: Configure Environment Variables

Copy the example environment template:
```powershell
Copy-Item .env.example .env
```
Open `.env` and fill in your local test credentials:
```ini
BASE_URL=http://127.0.0.1:8000

# Local test customer account (e.g. registered at /accounts/register/)
TEST_USER_USERNAME=kamran123
TEST_USER_PASSWORD=123

# Local Django superuser / staff account (created via python manage.py createsuperuser)
TEST_ADMIN_USERNAME=
TEST_ADMIN_PASSWORD=
```
*(Note: `.env` is ignored by `.gitignore` and is never committed to source control).*

---

### Step 4: Running Tests

#### Run the Entire Test Suite (Headless)
```powershell
npm test
```

#### Run with Visible Browser (Headed Mode)
```powershell
npm run test:headed
```

#### Run Playwright Interactive UI Mode (Step-by-step debugging)
```powershell
npm run test:ui
```

#### Run a Single Test File
```powershell
# Run only Shopping Cart tests
npx playwright test tests/cart.spec.ts --headed

# Run only Authentication tests
npx playwright test tests/auth.spec.ts --headed

# Run only Order & Checkout tests
npx playwright test tests/orders.spec.ts --headed
```

#### Open the HTML Test Report
```powershell
npm run report
```

---

## CI / CD — GitHub Actions

The repository includes a self-contained GitHub Actions workflow at [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml).

On push and pull request to `main`:
1. Checks out this QA repository.
2. Clones the companion DineFlow Django application into `restro/`.
3. Sets up Python 3.12, installs dependencies, and runs database migrations.
4. Seeds an ephemeral test customer account (`citestuser`).
5. Boots the Django server on `http://127.0.0.1:8000/` and waits for a healthy HTTP 200 response.
6. Installs Node.js dependencies and Playwright Chromium.
7. Executes the suite and uploads the full HTML report as an artifact.

> **Note**: A GitHub runner operates in an isolated environment and cannot reach a server running on a local development machine. The workflow boots its own instance of DineFlow directly within the runner.

---

## Known Application Characteristics & Limitations

1. **Guest Cart Transfer (`CART-02`)**: In DineFlow, carts are strictly bound to authenticated `User` models. Clicking `Add to Cart` as a guest redirects directly to `/accounts/login/`. Guest cart merging upon login is not implemented by design.
2. **Table Slot Capacity Limits (`RES-04`)**: Table reservations validate dates and maximum party size (20 guests), but the database does not cap simultaneous bookings per time slot.
3. **Reviews & Dashboard Modules (`REVIEW-01`, `REVIEW-02`, `DASH-01`)**: `restro/reviews/urls.py` and `restro/dashboard/urls.py` are empty placeholders reserved for Phase 3 development. Associated tests gracefully skip with informative notes.
4. **Mock Payments**: Payment processing tests use local mock mechanisms (`Cash on Delivery` and simulated card failure action). No real payment gateway transactions are performed.
