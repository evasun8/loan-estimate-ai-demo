#!/bin/sh
set -e

python -m app.rag.index
python -m app.graph.precompute_qa_cache
exec uvicorn app.main:app --host 0.0.0.0 --port 8000