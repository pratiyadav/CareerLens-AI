FROM node:22-alpine AS frontend
WORKDIR /src/ui
COPY ui/package*.json ./
RUN npm ci
COPY ui/ ./
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd -m lens
COPY app.py engine.py roles.json reviews.csv ./
COPY vendor/ vendor/
COPY static/index.html static/
COPY --from=frontend /src/static/ static/
USER lens
EXPOSE 8000
CMD ["python","-m","uvicorn","app:app","--host","0.0.0.0","--port","8000"]
