
# URL Shortener DevOps Project

## Project Description
A web application that converts long URLs into short URLs.

## Technologies
- React.js
- Node.js
- Python FastAPI
- PostgreSQL
- Git and GitHub
- Docker
- Kubernetes
- AWS
- GitHub Actions
- Prometheus
- Grafana

## Project Features
- URL shortening
- URL redirection
- User authentication
- Click analytics
- Monitoring dashboard

## Project Goal
To develop, containerize, automate, deploy and monitor
a web application using DevOps practices.

## Run with Docker Compose
From the repository root, run:

```sh
docker compose up --build
```

Open the app at `http://localhost:5180`. The first run builds the service
images and initializes PostgreSQL; later runs reuse the database volume.
For local development, Compose uses a default database password and JWT
secret. Override `DB_PASSWORD` and `JWT_SECRET` in the environment before
using this stack outside a local development machine.

To stop the stack, run `docker compose down`. To also discard the local
database, run `docker compose down -v`.
