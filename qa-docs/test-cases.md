# DineFlow QA Suite — Master Test Cases (30 Agreed Scenarios)

This document specifies the official 30 test cases covering the core workflows of the DineFlow restaurant management system.
Execution records, agent-driven run notes, and defect tracking are maintained in [test-execution-log.md](test-execution-log.md).

---

## Summary Matrix

| Module | ID Range | Total Cases | Target Workflow |
|---|---|---|---|
| **Accounts & Authentication** | `AUTH-01` – `AUTH-06` | 6 | Registration, Duplicate Check, Valid/Invalid Login, Logout, Protected Page Redirect |
| **Role & Access Control** | `ROLE-01` | 1 | Customer access restricted from Django Admin |
| **Menu & Browsing** | `MENU-01` – `MENU-03` | 3 | Menu display, Item metadata & prices, Dietary filtering |
| **Shopping Cart** | `CART-01` – `CART-05` | 5 | Guest redirect, Login cart behavior, Quantity & subtotal calculation, Item removal, Total & tax calculation |
| **Orders & Checkout** | `ORDER-01` – `ORDER-07` | 7 | Required fields validation, Cash order placement, Payment failure simulation, Order history, Staff status transitions, Customer isolation, PDF receipt |
| **Reservations** | `RES-01` – `RES-05` | 5 | Valid booking, Required field validation, Party size boundary, Slot capacity check, Staff status update |
| **Reviews (Phase 3)** | `REVIEW-01` – `REVIEW-02` | 2 | Rating & review submission, HTML/script sanitization (Planned feature) |
| **Dashboard (Phase 3)** | `DASH-01` | 1 | Real-time metric counters (Planned feature) |
| **Total** | | **30** | |

---

## Detailed Test Case Specifications

### 1. Accounts & Authentication (`AUTH`)

#### `AUTH-01` — Valid Customer Registration
- **Preconditions**: User is logged out. Registration page (`/accounts/register/`) is reachable.
- **Steps**:
  1. Navigate to `/accounts/register/`.
  2. Enter unique valid values for `First Name`, `Last Name`, `Username`, `Email`, and `Phone Number`.
  3. Enter matching strong passwords in `Password` and `Confirm Password`.
  4. Check the "I agree to Terms" checkbox.
  5. Click `Create Account`.
- **Expected Result**: Account is created in the database; user session is authenticated automatically; user is redirected to the home page (`/`) with a success welcome alert.

#### `AUTH-02` — Duplicate Username Registration Rejection
- **Preconditions**: A registered customer with username `TEST_USER_USERNAME` exists. User is logged out.
- **Steps**:
  1. Navigate to `/accounts/register/`.
  2. Fill the form using the existing registered `Username`.
  3. Enter valid email, phone, and matching passwords.
  4. Submit the form.
- **Expected Result**: Form submission is rejected; user remains on `/accounts/register/`; a validation error alert (`.alert-danger`) indicates the username is already taken.

#### `AUTH-03` — Valid Customer Login
- **Preconditions**: Test customer credentials (`TEST_USER_USERNAME`, `TEST_USER_PASSWORD`) are configured. User is logged out.
- **Steps**:
  1. Navigate to `/accounts/login/`.
  2. Enter valid username into `#id_username`.
  3. Enter valid password into `#id_password`.
  4. Click `Sign In`.
  5. Navigate to `/accounts/profile/`.
- **Expected Result**: Login succeeds; user is redirected to the requested page / home; profile page renders with HTTP 200 showing user account details.

#### `AUTH-04` — Login Rejection with Incorrect Password
- **Preconditions**: User is logged out.
- **Steps**:
  1. Navigate to `/accounts/login/`.
  2. Enter a valid or existing username.
  3. Enter an incorrect password (e.g. `IncorrectPassword999!`).
  4. Click `Sign In`.
- **Expected Result**: Login is rejected; user remains on `/accounts/login/`; error banner displays "Invalid username or password. Please try again."

#### `AUTH-05` — Logout Session Invalidation
- **Preconditions**: User is logged in as a valid customer.
- **Steps**:
  1. Navigate to `/accounts/logout/`.
  2. Verify redirection to home page (`/`).
  3. Attempt to navigate directly to protected profile page (`/accounts/profile/`).
- **Expected Result**: Session is terminated; visiting `/accounts/profile/` automatically redirects to `/accounts/login/?next=/accounts/profile/`.

#### `AUTH-06` — Unauthenticated Access to Cart Redirects to Login
- **Preconditions**: User is logged out (guest session).
- **Steps**:
  1. Navigate directly to `/cart/`.
- **Expected Result**: Access is blocked; user is redirected to `/accounts/login/?next=/cart/`.

---

### 2. Role & Access Control (`ROLE`)

#### `ROLE-01` — Customer Access Denied from Django Admin
- **Preconditions**: User is authenticated with `customer` role (`role='customer'`, `is_staff=False`).
- **Steps**:
  1. Log in as a standard customer user.
  2. Navigate directly to `/admin/`.
- **Expected Result**: Non-staff customer cannot view the admin dashboard; Django redirects user to `/admin/login/?next=/admin/`.

---

### 3. Menu & Browsing (`MENU`)

#### `MENU-01` — Menu Page Displays Categories and Food Items
- **Preconditions**: DineFlow database has active categories and menu items populated.
- **Steps**:
  1. Navigate to `/menu/`.
- **Expected Result**: Page loads with HTTP 200; category filter grid (`.category-cards-grid`) is visible; active food cards (`.food-card`) render with images, names, and categories.

#### `MENU-02` — Menu Item Metadata, Pricing, and Badges
- **Preconditions**: At least one active menu item exists.
- **Steps**:
  1. Navigate to `/menu/`.
  2. Inspect the first visible food card.
- **Expected Result**: Price is clearly visible with currency symbol (`₹`), preparation time is displayed in minutes, and dietary badge (`Veg` / `Non-Veg`) is present.

#### `MENU-03` — Dietary Filter Displays Matching Items
- **Preconditions**: Database contains menu items with different dietary flags.
- **Steps**:
  1. Navigate to `/menu/?diet=veg`.
- **Expected Result**: Only vegetarian items with the `🌱 Veg` badge are displayed. If no items match, page displays "No Dishes Found" without 500 error.

---

### 4. Shopping Cart (`CART`)

#### `CART-01` — Unauthenticated User Add to Cart Redirection
- **Preconditions**: User is logged out (guest).
- **Steps**:
  1. Navigate to `/menu/`.
  2. Click the `Add to Cart` button on any food item.
- **Expected Result**: Guest is immediately redirected to `/accounts/login/` because cart operations require an authenticated account.

#### `CART-02` — Guest-to-Customer Cart Transfer (Design Verification)
- **Preconditions**: Documented application specifications.
- **Steps**:
  1. Inspect whether session carts persist across login.
- **Expected Result**: DineFlow associates carts directly with `Cart.user`. Because guest carts cannot be created unauthenticated, cart transfer is marked **N/A by design**.

#### `CART-03` — Item Quantity Modification & Subtotal Calculation
- **Preconditions**: Logged in as test customer. Cart contains at least 1 item.
- **Steps**:
  1. Navigate to `/cart/`.
  2. Note the initial quantity ($Q_0$) and unit price ($P$).
  3. Click the `+` (increase) button.
  4. Wait for page reload/update.
  5. Click the `-` (decrease) button.
- **Expected Result**: When quantity increases to $Q_0 + 1$, line subtotal updates to $P \times (Q_0 + 1)$. When decreased, quantity restores to $Q_0$ and subtotal restores to $P \times Q_0$.

#### `CART-04` — Last Item Removal & Empty-Cart State
- **Preconditions**: Logged in as test customer.
- **Steps**:
  1. Navigate to `/cart/`.
  2. Click `Clear Cart` (and accept confirmation dialog) or delete individual items.
- **Expected Result**: Cart table is removed; `.empty-state` renders displaying "Your Cart is Empty" with a "Browse Menu" call-to-action button.

#### `CART-05` — Cart Multi-Item Total & Tax Verification
- **Preconditions**: Logged in as test customer. Multiple items added to cart.
- **Steps**:
  1. Navigate to `/cart/`.
  2. Read item subtotals, displayed Subtotal, 5% Tax, and Total in Order Summary.
- **Expected Result**: Order summary subtotal equals sum of line items; total equals $\text{subtotal} + \text{tax}$; delivery fee displays "Free".

---

### 5. Orders & Checkout (`ORDER`)

#### `ORDER-01` — Checkout Required Fields Validation
- **Preconditions**: Logged in as test customer with $\ge 1$ item in cart.
- **Steps**:
  1. Navigate to `/orders/checkout/`.
  2. Clear all input fields (`full_name`, `email`, `phone`, `house_number`, `street`, `city`, `state`, `pincode`).
  3. Click `Proceed to Payment` (`#coPlaceBtn`).
- **Expected Result**: Form submission is rejected; user remains on `/orders/checkout/`; validation error messages (`.co-error`) appear under required fields.

#### `ORDER-02` — Place Valid Order via Cash on Delivery (Safe Local Payment)
- **Preconditions**: Logged in as test customer with $\ge 1$ item in cart.
- **Steps**:
  1. Navigate to `/orders/checkout/`.
  2. Fill all required customer and delivery address fields.
  3. Select `Cash on Delivery` (`#radio_cash`).
  4. Submit order.
- **Expected Result**: Order is created with status `Accepted` and payment status `Paid`; cart is cleared; user is redirected to `/orders/<order_id>/` showing confirmation and live tracker.

#### `ORDER-03` — Payment Failure Simulation
- **Preconditions**: Logged in as test customer with $\ge 1$ item in cart.
- **Steps**:
  1. Navigate to `/orders/checkout/`.
  2. Fill required delivery fields and select `Credit / Debit Card` (`#radio_card`).
  3. Submit to reach `/payments/process/<order_id>/`.
  4. Trigger the payment failure button (`action=failure`).
- **Expected Result**: Order payment status is marked `Failed`; user is redirected to `/payments/failure/<order_id>/` with failure explanation and retry option.

#### `ORDER-04` — Order History Verification
- **Preconditions**: Logged in as customer who has placed at least one test order.
- **Steps**:
  1. Navigate to `/orders/history/`.
- **Expected Result**: Placed orders are displayed in descending chronological order with Order ID, order date, item count, total price, and status badge.

#### `ORDER-05` — Staff Order Status Progression (Pending → Preparing → Delivered)
- **Preconditions**: Staff/Admin credentials available.
- **Steps**:
  1. Log in to `/admin/orders/order/`.
  2. Change order status from `Pending` / `Accepted` to `Preparing`, then `Delivered`.
  3. Check the customer order detail view (`/orders/<order_id>/`).
- **Expected Result**: Status updates persist in database and tracking progress bar updates correctly on customer view.

#### `ORDER-06` — Customer Order Isolation (Cross-Account Security)
- **Preconditions**: Two customer accounts exist (User A and User B). User A has placed Order #X.
- **Steps**:
  1. Log in as User B.
  2. Attempt to navigate directly to `/orders/<order_id_of_A>/`.
- **Expected Result**: Access is blocked; Django returns HTTP 404 (due to `get_object_or_404(Order, pk=..., customer=request.user)`), preventing customer data leakage.

#### `ORDER-07` — On-the-Fly PDF Receipt Generation
- **Preconditions**: An existing order belongs to the authenticated customer.
- **Steps**:
  1. Navigate to `/orders/<order_id>/receipt/`.
- **Expected Result**: Server generates a PDF dynamically via ReportLab with `Content-Type: application/pdf` and `Content-Disposition: attachment; filename="receipt_RST...pdf"`.

---

### 6. Table Reservations (`RES`)

#### `RES-01` — Valid Table Reservation Booking
- **Preconditions**: Logged in as test customer.
- **Steps**:
  1. Navigate to `/reservations/book/`.
  2. Select tomorrow's date, valid time (e.g. `19:00`), 4 guests, and special request.
  3. Submit `Book My Table`.
- **Expected Result**: Reservation is saved with status `Pending`; user is redirected to `/reservations/` displaying confirmation alert and new booking card.

#### `RES-02` — Missing Required Fields in Reservation Form
- **Preconditions**: Logged in as test customer.
- **Steps**:
  1. Navigate to `/reservations/book/`.
  2. Leave date, time, and guests blank.
  3. Click `Book My Table`.
- **Expected Result**: Submission is blocked by HTML5/server validation; user remains on booking form.

#### `RES-03` — Party Size Exceeding Maximum Allowed Limit
- **Preconditions**: Logged in as test customer.
- **Steps**:
  1. Navigate to `/reservations/book/`.
  2. Enter valid date and time.
  3. Enter guest count `25` (system maximum is 20).
  4. Submit form.
- **Expected Result**: Form validation prevents submission because guest count exceeds `max: 20`.

#### `RES-04` — Slot Capacity Limitation Handling
- **Preconditions**: Restaurant reservation rules.
- **Steps**:
  1. Evaluate slot collision / table capacity logic in `reservations/views.py`.
- **Expected Result**: DineFlow does not enforce per-slot table capacity limits in code; documented as **N/A**.

#### `RES-05` — Staff Reservation Status Update
- **Preconditions**: Admin user credentials.
- **Steps**:
  1. Navigate to `/admin/reservations/reservation/`.
  2. Change reservation status from `Pending` to `Confirmed`.
- **Expected Result**: Reservation status persists as `Confirmed` in customer list view.

---

### 7. Customer Reviews & Ratings (`REVIEW` — Phase 3 Planned)

#### `REVIEW-01` — Submit Valid Menu Item Review
- **Preconditions**: Reviews module enabled.
- **Expected Result**: `reviews/urls.py` contains placeholder comments only (`# Phase 3: Review views will be added here`). Documented as **N/A (Feature Planned)**.

#### `REVIEW-02` — Review Text XSS / HTML Injection Defense
- **Preconditions**: Reviews module enabled.
- **Expected Result**: Documented as **N/A (Feature Planned)**.

---

### 8. Admin Dashboard Metrics (`DASH` — Phase 3 Planned)

#### `DASH-01` — Dashboard Metrics Update After Order
- **Preconditions**: Dashboard module enabled.
- **Expected Result**: `dashboard/urls.py` contains placeholder comments only (`# Phase 3: Dashboard views will be added here`). Documented as **N/A (Feature Planned)**.
