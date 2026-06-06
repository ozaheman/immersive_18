# WhatsApp ERP Integration — Spring Boot Project

A complete Java Spring Boot application that integrates **WhatsApp Business API** with a **custom ERP system**.

---

## Features

| Feature | Description |
|---|---|
| 📨 Inbound messages | Receive & process customer WhatsApp messages |
| 🤖 Auto-reply bot | Keyword routing: order status, invoice, payment, stock |
| 📦 Order notifications | Automatic WhatsApp on confirmed / shipped / delivered |
| 🧾 Invoice generation | Generate PDF invoices & send via WhatsApp |
| 💳 Payment reminders | Scheduled overdue payment alerts |
| 📋 ERP REST API | Full CRUD for customers, orders, products |
| 🔒 JWT Security | Secured ERP endpoints with Bearer token auth |
| 🗓️ Scheduled jobs | Automated notifications via Spring @Scheduled |

---

## Project Structure

```
src/main/java/com/erp/whatsapp/
├── WhatsAppErpApplication.java      ← Main entry point
├── config/
│   ├── SecurityConfig.java          ← JWT + CORS security
│   └── WebClientConfig.java         ← HTTP client config
├── model/
│   ├── Customer.java                ← Customer entity
│   ├── SalesOrder.java              ← Sales order entity
│   ├── OrderItem.java               ← Line items
│   ├── Product.java                 ← Product/inventory
│   ├── Invoice.java                 ← Invoice entity
│   └── WhatsAppMessage.java         ← Chat history
├── repository/                      ← JPA repositories
├── dto/
│   ├── WhatsAppWebhookDto.java      ← Parse Meta webhook payload
│   └── WhatsAppSendDto.java         ← Build outgoing messages
├── service/
│   ├── WhatsAppApiService.java      ← Meta Graph API client
│   ├── WhatsAppMessageHandlerService.java ← Auto-reply logic
│   ├── ErpNotificationService.java  ← ERP → WhatsApp events
│   └── InvoiceService.java          ← PDF generation
├── controller/
│   ├── CustomerController.java      ← /erp/customers
│   ├── SalesOrderController.java    ← /erp/orders
│   └── ProductController.java       ← /erp/products
├── webhook/
│   └── WhatsAppWebhookController.java ← /webhook/whatsapp
└── scheduler/
    └── WhatsAppNotificationScheduler.java ← Cron jobs
```

---

## Prerequisites

- Java 17+
- Maven 3.8+
- MySQL 8.0+
- A **WhatsApp Business Account** on [Meta for Developers](https://developers.facebook.com/)
- A publicly accessible server or **ngrok** for local development

---

## Setup Steps

### 1. Clone & configure

```bash
git clone <your-repo>
cd whatsapp-erp
```

Edit `src/main/resources/application.properties`:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/whatsapp_erp
spring.datasource.username=YOUR_DB_USER
spring.datasource.password=YOUR_DB_PASSWORD

# WhatsApp
whatsapp.api.token=YOUR_META_ACCESS_TOKEN
whatsapp.phone.number.id=YOUR_PHONE_NUMBER_ID
whatsapp.webhook.verify.token=ANY_SECRET_STRING_YOU_CHOOSE

# Company info (appears on invoices)
erp.company.name=Your Company LLC
erp.company.address=Dubai, UAE
```

### 2. Create MySQL database

```sql
CREATE DATABASE whatsapp_erp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Build and run

```bash
mvn clean install
mvn spring-boot:run
```

App starts at: `http://localhost:8080/api`

### 4. Expose locally with ngrok (for development)

```bash
ngrok http 8080
# Copy the HTTPS URL, e.g.: https://abc123.ngrok.io
```

### 5. Register webhook with Meta

In [Meta Business Manager → WhatsApp → Configuration](https://business.facebook.com/):

| Field | Value |
|---|---|
| Callback URL | `https://abc123.ngrok.io/api/webhook/whatsapp` |
| Verify Token | Same as `whatsapp.webhook.verify.token` |
| Subscribed fields | `messages` |

---

## API Reference

### Webhook (public — no auth needed)
```
GET  /webhook/whatsapp          ← Meta webhook verification
POST /webhook/whatsapp          ← Receive inbound messages
```

### Customers
```
GET    /erp/customers           ← List all customers
GET    /erp/customers/{id}      ← Get customer
POST   /erp/customers           ← Create customer
PUT    /erp/customers/{id}      ← Update customer
GET    /erp/customers/{id}/messages ← WhatsApp chat history
POST   /erp/customers/{id}/send-whatsapp  ← Send manual WhatsApp
```

### Orders
```
GET    /erp/orders              ← List all orders
GET    /erp/orders/{id}         ← Get order
GET    /erp/orders/customer/{customerId}
POST   /erp/orders              ← Create order (auto-notifies via WA)
PATCH  /erp/orders/{id}/status  ← Update status (triggers WA notification)
POST   /erp/orders/{id}/send-invoice ← Generate & send invoice via WA
```

### Products
```
GET    /erp/products            ← All products
GET    /erp/products/active     ← Active products only
POST   /erp/products            ← Create product
PATCH  /erp/products/{id}/stock ← Update stock quantity
```

---

## Auto-reply Keywords

Customers can send these messages to trigger automatic ERP responses:

| Keyword | Response |
|---|---|
| `hi`, `hello`, `start` | Welcome message + main menu |
| `order status`, `track` | Latest order details from ERP |
| `invoice`, `bill` | Generate & send PDF invoice |
| `pay`, `payment link` | Send payment URL |
| `stock`, `availability` | Show inventory |
| `catalogue`, `products` | Send product catalogue PDF |
| `agent`, `human`, `support` | Route to human agent |

---

## Environment Variables (Production)

For production, use environment variables instead of hardcoding in properties:

```bash
export WHATSAPP_API_TOKEN=your_token
export WHATSAPP_PHONE_NUMBER_ID=your_phone_id
export WHATSAPP_WEBHOOK_VERIFY_TOKEN=your_secret
export DB_PASSWORD=your_db_password
export JWT_SECRET=your_256bit_secret
```

---

## Running Tests

```bash
mvn test
```

Tests use H2 in-memory database — no MySQL needed for testing.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Spring Boot 3.2 |
| Language | Java 17 |
| Database | MySQL 8 / JPA / Hibernate |
| HTTP Client | Spring WebFlux WebClient |
| Security | Spring Security + JWT |
| Scheduling | Spring @Scheduled |
| WhatsApp | Meta Graph API v19 |
| Build | Maven |
| Testing | JUnit 5 + MockMvc |
