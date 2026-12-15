# Duck Store - Warehouse and Order Pricing API

An enterprise-level application for managing rubber duck inventory and calculating order prices with complex packaging and pricing rules.

## Tech Stack

### Backend
- **Framework**: NestJS (built on Express)
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Testing**: Jest with Supertest for integration tests

### Frontend
- **Framework**: React with TypeScript
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **Styling**: Plain CSS with modern CSS features

## Project Structure

```
duck-store/
├── backend/                 # NestJS backend API
│   ├── src/
│   │   ├── warehouse/      # Warehouse module (CRUD operations)
│   │   ├── store/          # Store module (order pricing)
│   │   ├── common/         # Shared utilities
│   │   ├── app.module.ts   # Root module
│   │   └── main.ts         # Application entry point
│   ├── test/               # E2E tests
│   ├── .env.example        # Environment variables template
│   └── package.json
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API service layer
│   │   ├── types/          # TypeScript types
│   │   ├── App.tsx         # Main application component
│   │   └── main.tsx        # Entry point
│   ├── .env.example        # Environment variables template
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- npm or yarn

### 1. Clone the Repository

```bash
git clone <repository-url>
cd duck-store
```

### 2. Database Setup

#### Using MongoDB locally:
```bash
# Start MongoDB service
# On Windows with MongoDB installed as service:
net start MongoDB

# On macOS with Homebrew:
brew services start mongodb-community

# On Linux:
sudo systemctl start mongod
```

#### Using MongoDB Atlas (cloud):
1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster
3. Get your connection string
4. Update the MONGODB_URI in backend/.env

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration:
# MONGODB_URI=mongodb://localhost:27017/duck-store
# PORT=3001
# FRONTEND_URL=http://localhost:3000

# Build the application
npm run build

# Run in development mode
npm run start:dev

# Run in production mode
npm run start:prod
```

The backend API will be available at `http://localhost:3001`

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration:
# VITE_API_URL=http://localhost:3001

# Run in development mode
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The frontend will be available at `http://localhost:3000` (or the port Vite assigns)

### 5. Running Tests

#### Backend Tests:
```bash
cd backend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov
```

#### Frontend Tests:
The frontend currently does not have automated tests. Testing is done manually through the UI.

## API Documentation

### Warehouse Module

#### List Ducks
```
GET /warehouse/ducks
```
Returns all non-deleted ducks sorted by quantity (descending).

#### Get Duck by ID
```
GET /warehouse/ducks/:id
```
Returns a specific duck by ID.

#### Add Duck
```
POST /warehouse/ducks
Content-Type: application/json

{
  "color": "Red",
  "size": "Large",
  "price": 10.00,
  "quantity": 100
}
```
If a duck with the same color, size, and price exists, quantities are merged.
Otherwise, a new duck is created.

#### Update Duck
```
PUT /warehouse/ducks/:id
Content-Type: application/json

{
  "price": 15.00,
  "quantity": 200
}
```
Only price and quantity can be updated. Color and size are read-only.

#### Delete Duck
```
DELETE /warehouse/ducks/:id
```
Logical deletion - the record is marked as deleted but not removed from the database.

### Store Module

#### Calculate Order Price
```
POST /store/orders/price
Content-Type: application/json

{
  "items": [
    {
      "color": "Red",
      "size": "Large",
      "quantity": 50
    }
  ],
  "destinationCountry": "USA",
  "shippingMode": "Air"
}
```

Response:
```json
{
  "packageType": "wood",
  "protections": ["polystyrene balls"],
  "totalToPay": 1852.40,
  "breakdown": [
    {
      "description": "Quantity discount (20% for orders > 100 units)",
      "amount": 100.00,
      "type": "discount"
    },
    {
      "description": "Wood package fee (5%)",
      "amount": 40.00,
      "type": "increment"
    },
    ...
  ]
}
```

## Design Decisions and Ambiguous Requirements

### 1. Price Resolution for Multiple Records
**Requirement**: "How your API resolves it (including when more than one price exists for a color and size) is one of the decisions to make deliberately and document."

**Decision**: When multiple prices exist for the same color and size combination, the API uses the **lowest price** available.

**Rationale**: 
- This benefits the customer by offering the most competitive price
- It's a common e-commerce practice (price matching)
- Simplifies the user experience - they don't need to choose between identical products at different prices
- The merge rule prevents duplicate entries with the same price, so this case primarily occurs when prices are intentionally varied

### 2. Mixed Package Types in Orders
**Requirement**: The requirements specify different package types for different sizes, but don't address orders containing ducks of multiple sizes.

**Decision**: When an order contains ducks of different sizes requiring different package types, the system uses the **largest** package type (Wood > Cardboard > Plastic).

**Rationale**:
- Ensures all items are properly protected
- Wood packages can accommodate items that would otherwise need cardboard or plastic
- This is a conservative approach that prioritizes safety over cost optimization
- Alternative would be to split the order into multiple shipments, but that adds complexity

### 3. Concurrency Handling for Merge Logic
**Requirement**: "This merge rule is an invariant of your warehouse: it should hold even when two add requests for the same duck arrive at the same time."

**Implementation**: Using MongoDB transactions with session-based operations.

**Details**:
- Each add request starts a transaction session
- The find operation is executed within the transaction
- If a matching duck is found, the quantity is incremented atomically
- If no match is found, a new duck is created
- The transaction is committed only if all operations succeed
- On error, the transaction is aborted

### 4. Database Indexing Strategy
**Decision**: Created a unique compound index on (color, size, price, deleted) with a partial filter for deleted: false.

**Rationale**:
- Enforces the merge rule at the database level
- Prevents duplicate records with the same color, size, and price
- The partial filter allows the same (color, size, price) combination to exist if one is deleted
- Improves query performance for the merge logic

### 5. Design Patterns Used

#### Strategy Pattern (Packaging)
- `PackagingStrategy` interface defines the contract
- `DefaultPackagingStrategy` implements the logic
- Allows for easy extension (e.g., adding eco-friendly packaging options)

#### Strategy Pattern (Pricing)
- `PricingStrategy` interface defines the contract
- `DefaultPricingStrategy` implements the complex pricing rules
- Enables A/B testing different pricing models or regional variations

### 6. Error Handling
**Decision**: RESTful HTTP status codes with descriptive error messages.

**Implementation**:
- 400 Bad Request for validation errors
- 404 Not Found for missing resources
- 500 Internal Server Error for unexpected errors
- Detailed error messages in the response body

### 7. Frontend State Management
**Decision**: Using React's built-in useState hook rather than a state management library.

**Rationale**:
- The application scope is small enough that local state is sufficient
- Avoids unnecessary complexity
- Easy to understand and maintain
- Can be migrated to Redux/Zustand if the application grows

### 8. TypeScript Strict Mode
**Decision**: Enabled strict null checks and no implicit any.

**Rationale**:
- Catches potential null/undefined errors at compile time
- Improves code reliability
- Better IDE support with autocomplete
- Enterprise-grade code quality

## Running the Application

### Development Workflow

1. Start MongoDB
2. Start the backend:
   ```bash
   cd backend
   npm run start:dev
   ```
3. Start the frontend:
   ```bash
   cd frontend
   npm run dev
   ```
4. Open the frontend in your browser (typically http://localhost:5173)

### Production Deployment

1. Build the backend:
   ```bash
   cd backend
   npm run build
   npm run start:prod
   ```

2. Build the frontend:
   ```bash
   cd frontend
   npm run build
   # Serve the dist/ folder with nginx or any static file server
   ```

## Testing Coverage

The backend includes comprehensive tests for:
- Warehouse CRUD operations
- Merge logic with concurrency handling
- Packaging strategy rules
- Pricing calculation rules
- API endpoint integration tests
- Validation error handling

Run tests with coverage:
```bash
cd backend
npm run test:cov
```

## License

ISC
