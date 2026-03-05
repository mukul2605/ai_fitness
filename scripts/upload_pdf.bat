@echo off
REM Script to upload PDF files to the RAG knowledge base
REM Usage: upload_pdf.bat path\to\your\document.pdf

if "%~1"=="" (
    echo Usage: upload_pdf.bat ^<path-to-pdf-file^>
    echo Example: upload_pdf.bat nutrition_guide.pdf
    exit /b 1
)

set PDF_FILE=%~1

if not exist "%PDF_FILE%" (
    echo Error: File '%PDF_FILE%' not found!
    exit /b 1
)

echo Uploading %PDF_FILE% to RAG knowledge base...

curl -X POST http://localhost:8000/api/ingest -F "file=@%PDF_FILE%" -H "Content-Type: multipart/form-data"

echo.
echo Upload complete!
