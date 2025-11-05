.PHONY: help install dev dev-frontend dev-backend dev-python setup-db migrate db-studio start-services stop-services

help:
	@echo "PromptForge - Available commands:"
	@echo "  make install          - Install all dependencies"
	@echo "  make setup-db         - Set up database and run migrations"
	@echo "  make migrate          - Run database migrations"
	@echo "  make db-studio        - Open Prisma Studio"
	@echo "  make start-services   - Start PostgreSQL and Redis via Docker"
	@echo "  make stop-services    - Stop Docker services"
	@echo "  make dev              - Start all services in development mode"
	@echo "  make dev-frontend     - Start frontend only"
	@echo "  make dev-backend      - Start Node.js backend only"
	@echo "  make dev-python       - Start Python backend only"

install:
	@echo "Installing frontend dependencies..."
	cd frontend && npm install
	@echo "Installing Node.js backend dependencies..."
	cd backend-node && npm install
	@echo "Installing Python backend dependencies..."
	cd backend-python && python -m venv venv && . venv/bin/activate && pip install -r requirements.txt

setup-db:
	@echo "Setting up database..."
	cd backend-node && npx prisma generate && npx prisma migrate dev

migrate:
	cd backend-node && npx prisma migrate dev

db-studio:
	cd backend-node && npx prisma studio

start-services:
	@echo "Starting PostgreSQL and Redis..."
	docker-compose up -d
	@echo "Waiting for services to be ready..."
	@sleep 5

stop-services:
	@echo "Stopping services..."
	docker-compose down

dev: start-services
	@echo "Starting all services..."
	@echo "Make sure to run each service in separate terminals:"
	@echo "  Frontend: cd frontend && npm run dev"
	@echo "  Node.js Backend: cd backend-node && npm run dev"
	@echo "  Python Backend: cd backend-python && source venv/bin/activate && uvicorn main:app --reload"
	@echo "  Celery Worker: cd backend-python && source venv/bin/activate && celery -A app.celery_app worker --loglevel=info"

dev-frontend:
	cd frontend && npm run dev

dev-backend:
	cd backend-node && npm run dev

dev-python:
	cd backend-python && source venv/bin/activate && uvicorn main:app --reload

