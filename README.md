# High-Performance Data Table

A full-stack application that efficiently handles 100,000+ records with instant response times, featuring a modern UI with virtual scrolling, advanced filtering, and real-time search capabilities.

## 🚀 Features

- **High Performance**: Handles 100,000+ records with <100ms API response times
- **Virtual Scrolling**: Smooth scrolling through large datasets without performance degradation
- **Advanced Filtering**: Search, category, brand, and price range filtering
- **Real-time Sorting**: Sort by any column with instant updates
- **Redis Caching**: Intelligent caching layer for optimal performance
- **Responsive Design**: Clean, modern UI that works on all devices
- **Database Seeding**: Generate realistic test data with a single API call

## 🛠️ Tech Stack

### Backend
- **FastAPI**: High-performance Python web framework
- **PostgreSQL**: Robust relational database
- **Redis**: In-memory caching for sub-100ms responses
- **SQLAlchemy**: ORM with query optimization
- **Faker**: Realistic test data generation

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **TanStack Query**: Efficient data fetching and caching
- **TanStack Virtual**: Virtual scrolling for performance
- **shadcn/ui**: Beautiful, accessible UI components
- **Tailwind CSS**: Utility-first styling
- **Zustand**: Lightweight state management

## 📋 Prerequisites

- Docker and Docker Compose (v1 or v2)
- Git

## 🏃 Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd data-table
   ```

2. **Start all services with Docker Compose**
   ```bash
   # For Docker Compose v1 (docker-compose with hyphen)
   sudo docker-compose up --build -d
   
   # OR for Docker Compose v2 (docker compose with space)
   sudo docker compose up --build -d
   
   # OR use the helper script (auto-detects and uses sudo if needed)
   ./run.sh up -d
   ```
   
   > **Note:** You may need `sudo` if your user is not in the docker group. To add your user: `sudo usermod -aG docker $USER` (requires logout/login).
   
   This will start:
   - PostgreSQL database on port 5432
   - Redis cache on port 6379
   - FastAPI backend on port 8000
   - Next.js frontend on port 3000

3. **Seed the database**
   ```bash
   curl -X POST http://localhost:8000/api/seed/generate/100000
   ```
   
   This generates 100,000 realistic records (takes ~2-3 minutes).

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

## 📖 API Endpoints

### Items
- `GET /api/items/` - Get paginated items with filtering, sorting, and search
- `GET /api/items/{id}` - Get a single item by ID
- `GET /api/items/meta/categories` - Get all distinct categories
- `GET /api/items/meta/brands` - Get all distinct brands

### Seed
- `POST /api/seed/generate/{count}` - Generate and seed database with test data (1-500,000)
- `DELETE /api/seed/clear` - Clear all items from database

### Query Parameters (GET /api/items/)
- `page`: Page number (default: 1)
- `page_size`: Items per page (default: 50, max: 100)
- `sort_by`: Column to sort by (id, name, price, stock, category, brand, created_at)
- `sort_order`: Sort order (asc, desc)
- `search`: Search term (searches name, description, SKU, brand)
- `category`: Filter by category
- `brand`: Filter by brand
- `min_price`: Minimum price filter
- `max_price`: Maximum price filter

## 🏗️ Architecture

### Performance Optimizations

#### Backend
1. **Database Indexing**: Strategic indexes on frequently queried columns
   - Primary key index on `id`
   - Indexes on `name`, `category`, `price`, `brand`, `sku`
   - Composite indexes for common query patterns (category+price, name+category)

2. **Redis Caching**:
   - Query results cached for 5 minutes
   - Cache keys based on all query parameters
   - Individual item cache with 10-minute TTL
   - Metadata (categories, brands) cached for 1 hour

3. **Query Optimization**:
   - Efficient filtering before pagination
   - Batch inserts for database seeding
   - Connection pooling (20 connections)
   - Prepared statements via SQLAlchemy

4. **Pagination**:
   - Server-side pagination reduces data transfer
   - Configurable page sizes (default 50, max 100)

#### Frontend
1. **Virtual Scrolling**:
   - Only renders visible rows plus overscan
   - Handles 100,000+ items smoothly
   - Maintains 60fps scrolling performance

2. **React Query**:
   - Intelligent caching and background updates
   - Placeholder data for smooth pagination
   - Automatic request deduplication
   - 5-minute stale time for optimal UX

3. **Client-Side State**:
   - Zustand for lightweight state management
   - Debounced search inputs (300ms delay)
   - Optimistic UI updates

4. **Code Splitting**:
   - Next.js automatic code splitting
   - Lazy loading for optimal initial load

## 🎨 UI/UX Features

1. **Loading States**: Spinners and loading indicators for async operations
2. **Error Handling**: Clear error messages with retry options
3. **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
4. **Accessibility**: Semantic HTML, keyboard navigation, ARIA labels
5. **Visual Feedback**: Hover states, active states, and smooth transitions
6. **Performance Indicators**: Row counts, pagination info, loading indicators
7. **Item Details**: Click any row to view full item details

## 🐳 Docker Setup

The application uses Docker Compose to orchestrate all services:

```yaml
services:
  postgres: PostgreSQL 15 database (port 5432)
  redis: Redis 7 cache (port 6379)
  backend: FastAPI application (port 8000)
  frontend: Next.js application (port 3000)
```

All services are networked together and can communicate via service names. Volumes are used to persist database and cache data.

### Docker Commands

```bash
# Start services
sudo docker-compose up -d

# Stop services
sudo docker-compose down

# View logs
sudo docker-compose logs -f

# Restart services
sudo docker-compose restart

# Stop and remove volumes (clears data)
sudo docker-compose down -v
```

### Helper Script

A helper script `run.sh` is provided that auto-detects Docker permissions:

```bash
./run.sh up -d    # Start services
./run.sh down     # Stop services
./run.sh logs     # View logs
```

## 📊 Database Schema

```sql
CREATE TABLE items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    price FLOAT NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    sku VARCHAR(100) UNIQUE NOT NULL,
    brand VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_items_name ON items(name);
CREATE INDEX idx_items_category ON items(category);
CREATE INDEX idx_items_price ON items(price);
CREATE INDEX idx_items_brand ON items(brand);
CREATE INDEX idx_items_sku ON items(sku);
CREATE INDEX idx_category_price ON items(category, price);
CREATE INDEX idx_name_category ON items(name, category);
CREATE INDEX idx_created_at ON items(created_at);
```

## 🔧 Configuration

### Environment Variables

The application uses environment variables for configuration:

**Backend (set in docker-compose.yml):**
- `DATABASE_URL`: PostgreSQL connection string (default: `postgresql://postgres:postgres@postgres:5432/datatable`)
- `REDIS_URL`: Redis connection string (default: `redis://redis:6379/0`)

**Frontend:**
- `NEXT_PUBLIC_API_URL`: Backend API URL (default: `http://localhost:8000`)

### Connection URLs

**For Docker (default):**
- Database: `postgresql://postgres:postgres@postgres:5432/datatable`
- Redis: `redis://redis:6379/0`

**For Local Development:**
- Database: `postgresql://postgres:postgres@localhost:5432/datatable`
- Redis: `redis://localhost:6379/0`

## 🧪 Testing Performance

To verify performance requirements:

1. **API Response Time**: Check browser DevTools Network tab or backend logs
   - All queries should complete in <100ms (after cache warm-up)

2. **Initial Load**: Use Lighthouse or Chrome DevTools
   - Should load in <2 seconds

3. **Scrolling Performance**: Use Chrome DevTools Performance tab
   - Should maintain 60fps during scrolling

## 🔧 Development

### Backend Development
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend Development
```bash
cd frontend
npm install
npm run dev
```

### Troubleshooting

**Port already in use:**
- Check if PostgreSQL/Redis are running locally: `sudo lsof -i :5432` or `sudo lsof -i :6379`
- Stop local services or change ports in `docker-compose.yml`

**Permission denied:**
- Add user to docker group: `sudo usermod -aG docker $USER` (logout/login required)
- Or use `sudo` with docker commands

**Services not starting:**
- Check logs: `sudo docker-compose logs`
- Verify Docker is running: `docker ps`

## 📝 Reflection

### What Went Well
- Virtual scrolling provides smooth performance even with 100,000+ records
- Redis caching dramatically reduces database load and response times
- Strategic database indexing ensures fast queries
- Docker Compose makes deployment and development straightforward
- Clean, intuitive UI with excellent user experience

### Improvements for Production
1. **Database**: Consider read replicas for high-traffic scenarios
2. **Caching**: Implement cache invalidation strategies for write operations
3. **Monitoring**: Add APM tools (e.g., DataDog, New Relic) for performance monitoring
4. **Testing**: Comprehensive unit and integration tests
5. **Security**: Add authentication, rate limiting, and input validation
6. **API Versioning**: Version API endpoints for backward compatibility
7. **Error Handling**: More granular error handling and logging
8. **Pagination**: Consider cursor-based pagination for very large datasets
9. **Search**: Implement full-text search (PostgreSQL FTS or Elasticsearch)
10. **CDN**: Use CDN for static assets and API responses

### With More Time
I would focus on:
1. **Advanced Search**: Implementing full-text search with PostgreSQL's `tsvector` or Elasticsearch for better search capabilities
2. **Real-time Updates**: Adding WebSocket support for real-time data updates
3. **Export Functionality**: CSV/Excel export of filtered data
4. **Bulk Operations**: Select multiple items and perform bulk actions
5. **Advanced Analytics**: Dashboard with charts and statistics
6. **Internationalization**: Multi-language support
7. **Dark Mode**: Theme switching capability
8. **Performance Monitoring**: Real-time performance metrics dashboard

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- shadcn/ui for beautiful UI components
- TanStack for excellent React libraries
- FastAPI for the high-performance framework
- The open-source community for amazing tools
