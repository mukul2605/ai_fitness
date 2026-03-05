#!/bin/bash
# Script to upload PDF files to the RAG knowledge base

# Usage: ./upload_pdf.sh path/to/your/document.pdf

if [ -z "$1" ]; then
    echo "Usage: ./upload_pdf.sh <path-to-pdf-file>"
    echo "Example: ./upload_pdf.sh nutrition_guide.pdf"
    exit 1
fi

PDF_FILE="$1"

if [ ! -f "$PDF_FILE" ]; then
    echo "Error: File '$PDF_FILE' not found!"
    exit 1
fi

echo "Uploading $PDF_FILE to RAG knowledge base..."

curl -X POST http://localhost:8000/api/ingest \
  -F "file=@$PDF_FILE" \
  -H "Content-Type: multipart/form-data"

echo ""
echo "Upload complete!"
