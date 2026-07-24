#!/bin/bash
# Plated House — Quick Deployment Script
# Usage: ./deploy.sh [dev|prod|seed|stop|logs]
set -e

COLOR_GOLD='\033[0;33m'
COLOR_GREEN='\033[0;32m'
COLOR_RED='\033[0;31m'
NC='\033[0m'

log() { echo -e "${COLOR_GOLD}[Plated House]${NC} $1"; }
success() { echo -e "${COLOR_GREEN}✓${NC} $1"; }
error() { echo -e "${COLOR_RED}✗${NC} $1"; exit 1; }

check_env() {
  if [ ! -f "backend/.env" ]; then
    log "No backend/.env found!"
    log "Create backend/.env with the following required variables:"
    echo ""
    echo "  Required:"
    echo "      - JWT_SECRET (any long random string, e.g. openssl rand -hex 64)"
    echo ""
    echo "  Payments (optional for dev):"
    echo "      - RAZORPAY_KEY_ID=your_key_id"
    echo "      - RAZORPAY_KEY_SECRET=your_key_secret"
    echo ""
    echo "  Email (optional for dev):"
    echo "      - SMTP_HOST=smtp.gmail.com"
    echo "      - SMTP_PORT=587"
    echo "      - SMTP_USER=your@email.com"
    echo "      - SMTP_PASS=your_app_password"
    echo ""
    exit 1
  fi
}

case "${1:-dev}" in
  dev)
    log "Starting in development mode..."
    check_env
    cd "$(dirname "$0")"
    npm run install:all 2>/dev/null || (npm install --prefix backend && npm install --prefix frontend)
    npm run dev
    ;;

  prod)
    log "Starting in production mode with Docker..."
    check_env
    command -v docker >/dev/null 2>&1 || error "Docker is not installed. See https://docs.docker.com/get-docker/"
    docker compose up --build -d
    success "Plated House is running at http://localhost"
    log "View logs: ./deploy.sh logs"
    log "Seed database: ./deploy.sh seed"
    ;;

  seed)
    log "Seeding database..."
    if docker compose ps backend 2>/dev/null | grep -q "Up"; then
      docker compose exec backend node src/seed/seeder.js
    else
      check_env
      cd backend && node src/seed/seeder.js
    fi
    success "Database seeded."
    ;;

  stop)
    log "Stopping all containers..."
    docker compose down
    success "Stopped."
    ;;

  logs)
    docker compose logs -f --tail=100
    ;;

  *)
    echo "Usage: ./deploy.sh [dev|prod|seed|stop|logs]"
    echo ""
    echo "  dev   — Run frontend + backend locally (no Docker)"
    echo "  prod  — Build and run everything in Docker (MongoDB included)"
    echo "  seed  — Populate the database with sample data + admin account"
    echo "  stop  — Stop all Docker containers"
    echo "  logs  — Follow Docker logs"
    ;;
esac

