#!/bin/bash
# Script to upload all PDF files from the documents folder

echo "Uploading all PDFs from documents folder..."
echo ""

COUNT=0

for file in documents/*.pdf; do
    if [ -f "$file" ]; then
        echo "Uploading: $file"
        curl -X POST http://localhost:8000/api/ingest \
          -F "file=@$file" \
          -H "Content-Type: multipart/form-data"
        echo ""
        echo "---"
        echo ""
        COUNT=$((COUNT + 1))
    fi
done

if [ $COUNT -eq 0 ]; then
    echo "No PDF files found in documents folder!"
    echo "Please add PDF files to the documents folder and try again."
else
    echo ""
    echo "✅ Successfully uploaded $COUNT PDF files!"
    echo ""
    echo "Check Qdrant dashboard: http://localhost:6333/dashboard"
fi
