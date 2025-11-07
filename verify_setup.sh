#!/bin/bash

echo "🔍 Verifying Database and Redis Setup..."
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker first.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Docker is running${NC}"

# Check PostgreSQL
echo ""
echo "Checking PostgreSQL..."
if docker ps | grep -q "data-table-postgres"; then
    if docker exec data-table-postgres pg_isready -U postgres > /dev/null 2>&1; then
        echo -e "${GREEN}✅ PostgreSQL is running and healthy${NC}"
        echo "   Connection: postgresql://postgres:postgres@localhost:5432/datatable"
    else
        echo -e "${YELLOW}⚠️  PostgreSQL container exists but not ready yet${NC}"
    fi
else
    echo -e "${RED}❌ PostgreSQL container is not running${NC}"
    echo "   Run: docker compose up -d postgres"
fi

# Check Redis
echo ""
echo "Checking Redis..."
if docker ps | grep -q "data-table-redis"; then
    if docker exec data-table-redis redis-cli ping > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Redis is running and healthy${NC}"
        echo "   Connection: redis://localhost:6379/0"
    else
        echo -e "${YELLOW}⚠️  Redis container exists but not ready yet${NC}"
    fi
else
    echo -e "${RED}❌ Redis container is not running${NC}"
    echo "   Run: docker compose up -d redis"
fi

# Check database exists
echo ""
echo "Checking database..."
if docker exec data-table-postgres psql -U postgres -lqt | cut -d \| -f 1 | grep -qw datatable; then
    echo -e "${GREEN}✅ Database 'datatable' exists${NC}"
else
    echo -e "${YELLOW}⚠️  Database 'datatable' does not exist yet${NC}"
    echo "   It will be created automatically when the backend starts"
fi

# Check if tables exist
echo ""
echo "Checking tables..."
if docker exec data-table-postgres psql -U postgres -d datatable -c "\dt" 2>/dev/null | grep -q "items"; then
    TABLE_COUNT=$(docker exec data-table-postgres psql -U postgres -d datatable -t -c "SELECT COUNT(*) FROM items;" 2>/dev/null | xargs)
    echo -e "${GREEN}✅ Table 'items' exists with ${TABLE_COUNT} records${NC}"
else
    echo -e "${YELLOW}⚠️  Table 'items' does not exist yet${NC}"
    echo "   It will be created automatically when the backend starts"
fi

# Check backend
echo ""
echo "Checking Backend..."
if docker ps | grep -q "data-table-backend"; then
    if curl -s http://localhost:8000/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend is running${NC}"
        echo "   API: http://localhost:8000"
    else
        echo -e "${YELLOW}⚠️  Backend container exists but not responding yet${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  Backend container is not running${NC}"
    echo "   Run: docker compose up -d backend"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📋 Summary:"
echo ""
echo "To start everything:"
echo "   docker compose up --build"
echo ""
echo "To seed the database:"
echo "   curl -X POST http://localhost:8000/api/seed/generate/100000"
echo ""
echo "Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo ""

