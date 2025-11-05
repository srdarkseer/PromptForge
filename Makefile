.PHONY: help install docker-up docker-down docker-build docker-logs docker-restart setup-db migrate db-studio

help:
	@echo "PromptForge - Available commands:"
	@echo ""
	@echo "Docker Commands (Recommended):"
	@echo "  make docker-up        - Start all services with Docker Compose"
	@echo "  make docker-down      - Stop all services"
	@echo "  make docker-build     - Build all Docker images"
	@echo "  make docker-logs      - View logs from all services"
	@echo "  make docker-restart   - Restart all services"
	@echo ""
	@echo "Database Commands:"
	@echo "  make setup-db         - Set up database (run migrations)"
	@echo "  make migrate          - Run database migrations"
	@echo "  make db-studio        - Open Prisma Studio"
	@echo ""
	@echo "Local Development (if not using Docker):"
	@echo "  make install          - Install all dependencies locally"
	@echo "  make dev-frontend     - Start frontend only"
	@echo "  make dev-backend      - Start Node.js backend only"
	@echo "  make dev-python       - Start Python backend only"

# Docker Commands
docker-up:
	@echo "🚀 Starting all services with Docker Compose..."
	docker-compose up -d
	@echo ""
	@echo "✅ Services started! Access:"
	@echo "   Frontend: http://localhost:3000"
	@echo "   Node.js API: http://localhost:4000"
	@echo "   Python API: http://localhost:8000"
	@echo ""
	@echo "View logs: make docker-logs"

docker-down:
	@echo "🛑 Stopping all services..."
	docker-compose down

docker-build:
	@echo "🔨 Building all Docker images..."
	docker-compose build

docker-logs:
	@echo "📋 Viewing logs (Ctrl+C to exit)..."
	docker-compose logs -f

docker-restart:
	@echo "🔄 Restarting all services..."
	docker-compose restart

# Database Commands
setup-db:
	@echo "Setting up database..."
	docker-compose exec backend-node npx prisma generate
	docker-compose exec backend-node npx prisma migrate dev

migrate:
	docker-compose exec backend-node npx prisma migrate dev

db-studio:
	@echo "Opening Prisma Studio..."
	docker-compose exec -d backend-node npx prisma studio --browser none
	@echo "Prisma Studio running at http://localhost:5555"

# Local Development (non-Docker)
install:
	@echo "Installing frontend dependencies..."
	cd frontend && npm install
	@echo "Installing Node.js backend dependencies..."
	cd backend-node && npm install
	@echo "Installing Python backend dependencies..."
	cd backend-python && python -m venv venv && . venv/bin/activate && pip install -r requirements.txt

dev-frontend:
	cd frontend && npm run dev

dev-backend:
	cd backend-node && npm run dev

dev-python:
	cd backend-python && source venv/bin/activate && uvicorn main:app --reload

