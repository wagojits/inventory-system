# Simple Inventory Management System

A RESTful API for managing inventory, stock levels, and complex order pricing logic. Built with Node.js, Express, TypeScript, and MongoDB.

## Tech Stack
* **Runtime:** Node.js (v20+)
* **Package Manager:** pnpm
* **Framework:** Express.js
* **Language:** TypeScript
* **Database:** MongoDB (Replica Set enabled for Transactions)
* **Validation:** Zod
* **Testing:** Vitest

## Quick Start (Docker)

The easiest way to run the application, database, and admin UI together.

1.  **Configure Environment**
    ```bash
    cp .env.sample .env
    ```

2.  **Start Services**
    ```bash
    docker compose up --build
    ```

3.  **Access Services**
    * **API:** `http://localhost:3000/api/inventory`
    * **Mongo Express (DB UI):** `http://localhost:8081` (Creds: `admin` / `pass`)

## Local Development

If you prefer running the Node app on your machine while keeping the database in Docker.

1.  **Install Dependencies**
    ```bash
    pnpm install
    ```

2.  **Start the Database Only**
    The app requires a MongoDB Replica Set (configured in our Docker setup) for transactions to work.
    ```bash
    docker compose up -d mongo mongo-init
    ```

3.  **Run the App**
    ```bash
    pnpm dev
    ```

## Testing

We use **Vitest** for unit and integration testing.

```bash
# Run all tests
pnpm test
```

## API Documentation

**Base URL:** `http://localhost:3000/api/inventory`

### Products

| Method | Endpoint | Description | Payload Example |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | List all products | N/A |
| `POST` | `/products` | Create a product | `{ "name": "Ram", "price": 1999, "stock": 10, "description": "DDR5", "category": "electronics" }` |
| `POST` | `/products/:id/restock` | Increase stock | `{ "amount": 50 }` |
| `POST` | `/products/:id/sell` | Decrease stock | `{ "amount": 1 }` |

### Orders

| Method | Endpoint | Description | Payload Example |
| :--- | :--- | :--- | :--- |
| `GET` | `/orders` | List all orders | N/A |
| `POST` | `/orders` | Create a new order | See below |

**Create Order Payload:**
```json
{
  "customerId": "EU_User123",  // Prefix (EU/US/ASIA) determines base pricing
  "items": [
    {
      "productId": "64f1a2b3c4d5e6f7g8h9i0j1",
      "quantity": 5
    }
  ]
}
```

## Documentation
For detailed information on architectural decisions, trade-offs (MongoDB vs SQL), and business logic assumptions, please read NOTES.md.