# 1. Assumptions & Simplifications

### a. Key Assumptions

- **Customer Location via ID**: To avoid building User entity I've assumed that `customerId` string containing user's location (e.g., `EU_User`) is passed during order creation satisfying the location-based pricing requirement.
- **Single currency**: I've assumed all prices are in the same currency. I've also used standard floating-point numbers for simplicity, whereas normally I would have used integers (cents) to avoid rounding errors.
- **Holiday dates**: Polish holidays for the year 2026 are hardcoded to ensure "holiday sales" logic works consistently.

### b. Intentional Omission

- **Authentication/Authorization**: No user login or token verification was implemented.
- **Full CRUD**: CRUD was mentioned in the objective, but I have strictly followed detailed requirements which only requested `Create` and `Read` endpoints. `Update` and `Delete` were ommited.
- **Pagination**: List endpoints (`GET /products`, `GET /orders`) return all records.
- **Structured logging**: I've used `console` methods for simplicity, whereas structured logger would be required for proper observability.

### c. Interpretation of Ambiguities

- **Location**: Location-based multipliers are applied to the _base price_ first, then discounts are calculated on the adjusted total.
- **Category**: For simplicity I treated the category as a simple string on the Product model. Discounts are applied to two hardcoded categories to applicable products only.
- **"Highest Applicable Discount"**: I interpreted this as the discount giving the highest deduction, rather than the highest percentage rate.

# 2. Technical Decisions

### a. Justification for Choices

#### Database: MongoDB

- **Decision**: We chose a NoSQL document store (MongoDB) over a relational DB (PostgreSQL).
- **Why**: Inventory systems often have flexible product schemas. MongoDB allows us to store these varied attributes without complex joins. Additionally, the items array in Orders maps naturally to a document structure.

#### Project Structure: Modular

- **Decision**: Code is organized by Modules (inventory, orders) rather than technical layers (controllers, services, models).
- **Why**: This keeps related business logic together. If we need to change how "Orders" work, we touch only the `src/modules/orders` folder, making the codebase easier to scale and maintain.

#### CQRS Implementation

- **Decision**: I used an in-memory bus (CQRSBus) instead of a library like NestJS CQRS or a message broker.
- **Why**: The in-memory bus provides the clean separation of concerns (Commands vs. Queries) required by the prompt without adding too much complexity.

### b. Command / Query Separation

- Commands (Write): Handle side effects and complex business logic.
- Example: `CreateOrderCommand` validates stock, calculates complex pricing strategies, and updates inventory levels.

- Queries (Read): Optimized for data retrieval.
- Example: `GetOrdersQuery` is a simple database fetch with a .populate() to make the data consumption-ready. It contains no business rules, ensuring reads are fast and never accidentally modify state.

# 3. Business Logic

### a. Discount System (Priority & Order)

The discount logic is centralized in the `PricingService`.

- Before any discounts are calculated, the price is adjusted based on the customer's location - tax and logistics costs are structural price components, not "discounts" so they apply first.
- The system calculates the "value" of every active discount strategy against the cart:
  - _Volume Strategy_: Checks total cart quantity (10%, 20%, or 30% off).
  - _Black Friday Strategy_: Checks the date (25% off everything).
  - _Holiday Sale Strategy_: Checks the date and categories (15% off specific items).
- The system compares the final deducted amounts and applies the strategy resulting in the highest saving for the customer.

### b. Stock Consistency

To prevent "overselling" during high traffic, we rely on MongoDB's atomic operations and transactions:

1.  **Optimistic Locking**: We do not read-modify-write stock in code. Instead, we use a database-level query:

    ```javascript
    findOneAndUpdate(
      { _id: productId, stock: { $gte: amount } },
      { $inc: { stock: -amount } }
    );
    ```

    This ensures that the update only happens if the stock is sufficient at the exact moment of writing.

2.  **Transactions**: The entire order creation process (deducting stock for multiple items + creating the order record) is wrapped in a transaction (`session.withTransaction`). If any step fails, the entire operation rolls back, ensuring the database never reaches an inconsistent state.

### c. Key Edge Cases Handled

- **Multiple discounts**: A customer buying multiple products (volume) discounted during a sale (category) could technically trigger two discounts. We handle this by calculating the value of both and picking the winner, ensuring we don't accidentally stack them or pick a "higher percentage" that actually saves less money (e.g. 10% on a huge cart vs 15% on a single item).
- **Concurrency**: Handling simultaneous orders for the last item in stock. The system correctly processes the winner and returns `409 Conflict` or `400 Bad Request` for the losers.

# 4. Testing

### a. What is Covered

- **Unit Tests (`src/modules/*/tests/*.unit.test.ts`)**: Focused on the `PricingService` and `DiscountStrategies`. We verify the math in isolation.
- **Integration Tests (`src/modules/*/tests/*.test.ts`)**: Covers the full API flow. We verify that hitting `POST /orders` actually changes data in MongoDB and returns the correct JSON.
- **Concurrency Tests**: specifically designed to prove the system handles race conditions and locking correctly.
- **System Sanity**: Basic health checks and error handling verification (404s, malformed JSON).

### b. What is Not Covered

- **Load Testing**: We haven't tested how the system behaves under heavy load.
- **Authentication/Authorization**: Tests for invalid tokens or permission scopes are missing because auth was omitted.

# 5. Trade-offs & Alternatives

### a. Design Decision I Would Change

**Switching from In-Memory Bus to a Message Queue**

- **Current Approach**: I used a simple in-memory `CQRSBus`. This means if the server crashes while processing an order, that request is lost forever.
- **Better Approach**: In a production environment, I would use a robust message broker like Azure Service Bus or RabbitMQ.
- **Why**:
  1.  **Reliability**: If a job fails, the queue can automatically retry it.
  2.  **Traffic Spikes**: During events like Black Friday, we can queue thousands of requests and process them at a safe pace instead of crashing the database.

### b. Alternative Solution Rejected

**PostgreSQL**

- **Context**: SQL is usually the default choice for inventory systems because it enforces strict rules and relationships.
- **Decision**: I chose MongoDB instead.

### c. Why MongoDB (vs. SQL)

**The Good**:

1.  **Performance**: An Order and its Items are stored together in one document. I can fetch the entire order history with a single query, with no need for complex `JOINs`.
2.  **Flexibility**: Real products have different attributes. MongoDB lets me store these without fighting a rigid table structure.

**The Bad**:

1.  **No Foreign Keys**" MongoDB doesn't stop you from saving an order with a non-existent Product ID. I had to write manual validation code in the `CreateOrderHandler` to prevent this.
2.  **Transaction Complexity**: While I used transactions to prevent overselling, they are slower in MongoDB and require a Replica Set setup, which caused some timeout friction during testing.
