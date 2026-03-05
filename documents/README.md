# Documents Folder

Place your PDF files here to upload them to the RAG knowledge base.

## Recommended Documents:

### Nutrition
- WHO Nutrition Guidelines
- Harvard School of Public Health nutrition documents
- USDA FoodData Central guides
- Indian Food Nutrition datasets

### Fitness
- Exercise science research papers
- Workout programming guides
- Recovery and sleep research

### Protein & Macros
- Protein intake research papers
- Macronutrient guidelines
- Sports nutrition guides

## How to Upload

### Single File Upload

**Windows:**
```bash
upload_pdf.bat documents\your-file.pdf
```

**Linux/Mac:**
```bash
./upload_pdf.sh documents/your-file.pdf
```

### Bulk Upload

**Windows:**
```bash
upload_all_pdfs.bat
```

**Linux/Mac:**
```bash
./upload_all_pdfs.sh
```

## Direct API Upload

You can also upload directly via curl:

```bash
curl -X POST http://localhost:8000/api/ingest \
  -F "file=@documents/your-file.pdf"
```

## What Happens When You Upload?

1. PDF is parsed and text is extracted
2. Text is split into chunks (500-800 tokens)
3. Each chunk is converted to embeddings using OpenAI
4. Embeddings are stored in Qdrant vector database
5. AI can now search and use this knowledge in responses

## Verify Upload

Check Qdrant dashboard: http://localhost:6333/dashboard
- Look for the `rag_knowledge_base` collection
- You should see the number of vectors increase after upload
