@echo off
REM Script to upload all PDF files from the documents folder

echo Uploading all PDFs from documents folder...
echo.

set COUNT=0

for %%f in (documents\*.pdf) do (
    echo Uploading: %%f
    curl -X POST http://localhost:8000/api/ingest -F "file=@%%f" -H "Content-Type: multipart/form-data"
    echo.
    echo ---
    echo.
    set /a COUNT+=1
)

if %COUNT%==0 (
    echo No PDF files found in documents folder!
    echo Please add PDF files to the documents folder and try again.
) else (
    echo.
    echo ✅ Successfully uploaded %COUNT% PDF files!
    echo.
    echo Check Qdrant dashboard: http://localhost:6333/dashboard
)

pause
