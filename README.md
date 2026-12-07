# 🛍️ ShopStream — Microservices E-Commerce Platform

A full-stack microservices e-commerce application built with **Docker Compose**, demonstrating modern containerization, service orchestration, event-driven architecture, and production-ready deployment patterns.

![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-FF6600?style=for-the-badge&logo=rabbitmq&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)

---

## 🏗️ Architecture
┌──────────────┐
│ INTERNET │
└──────┬───────┘
│
┌──────▼───────┐
│ NGINX │
│ Reverse Proxy│
│ (Port 80) │
└──────┬───────┘
│
┌──────────────┼──────────────┐
│ │ │
┌──────▼──────┐ ┌────▼─────┐ ┌──────▼──────┐
│ FRONTEND │ │ PRODUCT │ │ ORDER │
│ (React) │ │ SERVICE │ │ SERVICE │
│ Port 3000 │ │ Port 5001│ │ Port 5002 │
└─────────────┘ └────┬─────┘ └──┬──────┬───┘
│ │ │
┌─────────────┼──────────┘ │
│ │ │
┌──────▼──────┐ ┌───▼──────┐ ┌────────▼────────┐
│ REDIS │ │POSTGRESQL│ │ RABBITMQ │
│ (Cache) │ │ (DB) │ │ (Message Queue) │
│ Port 6379 │ │Port 5432 │ │ Port 5672 │
└──────────────┘ └──────────┘ └─────────────────┘


## 🛠️ Tech Stack

| Service | Technology | Purpose |
|---|---|---|
| **API Gateway** | Nginx | Reverse proxy, load balancing, routing |
| **Frontend** | React 18 | Single-page application UI |
| **Product Service** | Node.js / Express | Product CRUD API with Redis caching |
| **Order Service** | Node.js / Express | Order management with RabbitMQ events |
| **Database** | PostgreSQL 15 | Primary data store with transactions |
| **Cache** | Redis 7 | Response caching (60s TTL) |
| **Message Queue** | RabbitMQ 3 | Async event-driven communication |

## ✨ Key Features

- **🐳 7 Dockerized Microservices** — Fully containerized with Docker Compose
- **🔀 API Gateway Pattern** — Nginx reverse proxy routing traffic to services
- **⚡ Redis Caching** — Product and order caching with automatic invalidation
- **📨 Event-Driven Architecture** — RabbitMQ with topic exchange for order events
- **🔄 Database Transactions** — Atomic order creation with stock management
- **🏗️ Multi-Stage Docker Builds** — Optimized image sizes
- **🔒 Security Best Practices** — Non-root containers, health checks
- **📊 Health Monitoring** — Health check endpoints for all services
- **💾 Persistent Volumes** — Data survives container restarts

## 🚀 Quick Start

### Prerequisites
- Docker Engine 20+
- Docker Compose V2

### Launch

```bash
# Clone the repository
git clone https://github.com/tanmayp-45/shopstream.git
cd shopstream

# Copy environment variables
cp .env.example .env

# Start all 7 services
docker compose up --build -d

# Check all containers are running
docker compose ps

Access
SERVICE
URL
🛍️ ShopStream App
http://localhost
🐰 RabbitMQ Dashboard
http://localhost:15672 (admin/admin123)
📦 Product API
http://localhost/api/products
🛒 Order API
http://localhost/api/orders
❤️ Product Health
http://localhost/health/product
❤️ Order Health
http://localhost/health/order


📡 API Endpoints
Product Service
METHOD
ENDPOINT
DESCRIPTION
GET
/api/products
Get all products (cached)
GET
/api/products/:id
Get product by ID (cached)
POST
/api/products
Create a product
PUT
/api/products/:id
Update a product
DELETE
/api/products/:id
Delete a product


Order Service
METHOD
ENDPOINT
DESCRIPTION
GET
/api/orders
Get all orders
GET
/api/orders/:id
Get order by ID
POST
/api/orders
Create order (publishes RabbitMQ event)
PUT
/api/orders/:id/status
Update order status
DELETE
/api/orders/:id
Cancel order

Example: Place an Order
curl -X POST http://localhost/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "John Doe",
    "customer_email": "john@example.com",
    "items": [
      {"product_id": 1, "quantity": 2},
      {"product_id": 3, "quantity": 1}
    ]
  }'

📨 Event-Driven Flow (RabbitMQ)
Order Created  → RabbitMQ (order.created)   → Email Notification
Order Updated  → RabbitMQ (order.updated)   → Status Notification
Order Cancelled → RabbitMQ (order.cancelled) → Cancellation Notice

🐳 Docker Commands
# Start all services
docker compose up --build -d

# View logs
docker compose logs -f

# View specific service logs
docker compose logs -f order-service

# Stop all services
docker compose down

# Stop and remove volumes (fresh start)
docker compose down -v

# Check resource usage
docker stats

📂 Project Structure
shopstream/
├── docker-compose.yml          # Orchestrates all 7 services
├── .env                        # Environment variables
├── nginx/
│   ├── Dockerfile
│   └── nginx.conf              # Reverse proxy configuration
├── frontend/
│   ├── Dockerfile              # Multi-stage React build
│   ├── package.json
│   ├── public/index.html
│   └── src/
│       ├── App.js              # Main app with routing & styling
│       ├── api.js              # API client configuration
│       └── components/
│           ├── ProductList.js  # Product grid with cart integration
│           ├── Cart.js         # Shopping cart with checkout
│           └── OrderList.js    # Order management dashboard
├── product-service/
│   ├── Dockerfile              # Multi-stage Node.js build
│   ├── package.json
│   └── src/
│       ├── index.js            # Express server entry point
│       ├── config/
│       │   ├── database.js     # PostgreSQL connection pool
│       │   └── redis.js        # Redis client configuration
│       ├── models/product.js   # Product data access layer
│       └── routes/products.js  # Product REST endpoints
├── order-service/
│   ├── Dockerfile              # Multi-stage Node.js build
│   ├── package.json
│   └── src/
│       ├── index.js            # Express server entry point
│       ├── config/
│       │   ├── database.js     # PostgreSQL connection pool
│       │   ├── redis.js        # Redis client configuration
│       │   └── rabbitmq.js     # RabbitMQ producer & consumer
│       ├── models/order.js     # Order data access layer
│       └── routes/orders.js    # Order REST endpoints
└── scripts/
    ├── init-db.sql             # Database schema & seed data
    └── wait-for-it.sh          # Service dependency wait script

🧠 Skills Demonstrated
Docker & Docker Compose orchestration
Microservices architecture design
API Gateway pattern (Nginx)
Event-driven architecture (RabbitMQ)
Caching strategies (Redis)
Database transactions (PostgreSQL)
Multi-stage Docker builds
Container security (non-root users)
Health checks & monitoring
Service networking & discovery
Environment configuration management
📄 License
MIT License

⭐ Star this repo if you found it helpful!
READMEEOF
