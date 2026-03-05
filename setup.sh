#!/bin/bash

echo "🏋️ AI Fitness & Nutrition Platform Setup"
echo "========================================"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit .env and add your OPENAI_API_KEY"
    echo "   You can get one from: https://platform.openai.com/api-keys"
    echo ""
    read -p "Press Enter after you've added your API key to .env..."
fi

# Verify OPENAI_API_KEY is set
source .env
if [ -z "$OPENAI_API_KEY" ] || [ "$OPENAI_API_KEY" = "your-openai-api-key-here" ]; then
    echo "❌ OPENAI_API_KEY is not set in .env file"
    echo "   Please edit .env and add your OpenAI API key"
    exit 1
fi

echo "✅ Environment configured"
echo ""

# Build and start services
echo "🐳 Building Docker containers..."
docker-compose build

echo ""
echo "🚀 Starting services..."
docker-compose up -d

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check service health
echo ""
echo "🔍 Checking service health..."

# Check backend
if curl -s http://localhost:3000/health > /dev/null; then
    echo "✅ Backend API is running"
else
    echo "⚠️  Backend API is not responding yet"
fi

# Check AI service
if curl -s http://localhost:8000/api/health > /dev/null; then
    echo "✅ AI Service is running"
else
    echo "⚠️  AI Service is not responding yet"
fi

# Check frontend
if curl -s http://localhost:80 > /dev/null; then
    echo "✅ Frontend is running"
else
    echo "⚠️  Frontend is not responding yet"
fi

echo ""
echo "📚 Ingesting sample knowledge base data..."
docker-compose exec ai-service python scripts/ingest_sample_data.py

echo ""
echo "✨ Setup complete!"
echo ""
echo "🌐 Access the application:"
echo "   Frontend:  http://localhost:80"
echo "   Backend:   http://localhost:3000"
echo "   AI Service: http://localhost:8000"
echo "   Qdrant:    http://localhost:6333/dashboard"
echo ""
echo "📖 Next steps:"
echo "   1. Open http://localhost:80 in your browser"
echo "   2. Register a new account"
echo "   3. Complete your profile"
echo "   4. Start chatting with your AI fitness coach!"
echo ""
echo "🛠️  Useful commands:"
echo "   View logs:     docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Restart:       docker-compose restart"
echo ""
