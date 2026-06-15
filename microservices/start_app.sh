#!/bin/bash

echo "🚀 Starting Course Booking Application..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop first."
    echo "   On macOS: Open Docker Desktop from Applications"
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Navigate to microservices directory
cd "$(dirname "$0")"

echo "📦 Building and starting all services..."
docker compose up -d --build

echo ""
echo "⏳ Waiting for services to be ready (30 seconds)..."
sleep 30

echo ""
echo "📊 Checking service status..."
docker compose ps

echo ""
echo "✅ Application is starting!"
echo ""
echo "🌐 Frontend: http://localhost:5173"
echo "🌐 API Gateway: http://localhost:8000"
echo "🌐 API Docs: http://localhost:8000/docs"
echo ""
echo "📝 Admin Credentials:"
echo "   Email: admin@courseapp.com"
echo "   Password: admin123"
echo ""
echo "💡 To view logs: docker compose logs -f"
echo "💡 To stop: docker compose down"
echo ""

