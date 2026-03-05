@echo off
echo 🏋️ AI Fitness ^& Nutrition Platform Setup
echo ========================================
echo.

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not installed. Please install Docker first.
    exit /b 1
)

REM Check if Docker Compose is installed
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker Compose is not installed. Please install Docker Compose first.
    exit /b 1
)

REM Check if .env file exists
if not exist .env (
    echo 📝 Creating .env file from template...
    copy .env.example .env
    echo ⚠️  Please edit .env and add your OPENAI_API_KEY
    echo    You can get one from: https://platform.openai.com/api-keys
    echo.
    pause
)

echo ✅ Environment configured
echo.

REM Build and start services
echo 🐳 Building Docker containers...
docker-compose build

echo.
echo 🚀 Starting services...
docker-compose up -d

echo.
echo ⏳ Waiting for services to be ready...
timeout /t 10 /nobreak >nul

REM Check service health
echo.
echo 🔍 Checking service health...

curl -s http://localhost:3000/health >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Backend API is not responding yet
) else (
    echo ✅ Backend API is running
)

curl -s http://localhost:8000/api/health >nul 2>&1
if errorlevel 1 (
    echo ⚠️  AI Service is not responding yet
) else (
    echo ✅ AI Service is running
)

curl -s http://localhost:80 >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Frontend is not responding yet
) else (
    echo ✅ Frontend is running
)

echo.
echo 📚 Ingesting sample knowledge base data...
docker-compose exec ai-service python scripts/ingest_sample_data.py

echo.
echo ✨ Setup complete!
echo.
echo 🌐 Access the application:
echo    Frontend:  http://localhost:80
echo    Backend:   http://localhost:3000
echo    AI Service: http://localhost:8000
echo    Qdrant:    http://localhost:6333/dashboard
echo.
echo 📖 Next steps:
echo    1. Open http://localhost:80 in your browser
echo    2. Register a new account
echo    3. Complete your profile
echo    4. Start chatting with your AI fitness coach!
echo.
echo 🛠️  Useful commands:
echo    View logs:     docker-compose logs -f
echo    Stop services: docker-compose down
echo    Restart:       docker-compose restart
echo.
pause
