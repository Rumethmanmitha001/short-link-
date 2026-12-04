

# URL Shortener – DevOps Project

A microservices-based URL Shortener application
designed to demonstrate modern DevOps practices,
application deployment, and infrastructure automation.

## Features

- User registration and login
- JWT-based authentication
- Secure password hashing with bcrypt
- URL shortening and redirection
- Click tracking and analytics
- PostgreSQL database persistence
- Nginx reverse proxy

## System Architecture

Client / React Frontend
        |
        v
Nginx Reverse Proxy (8081)
        |
        +-- User Service (3002)
        +-- URL Service (3000)
        +-- Redirect Service (3001)
        +-- Analytics Service (4000)

User, URL and Analytics services use PostgreSQL.
Redirect Service communicates with URL and
Analytics services through REST APIs.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Analytics | Python, FastAPI |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| Reverse Proxy | Nginx |
| Version Control | Git, GitHub |

## Microservices

| Service | Port | Responsibility |
|---|---|---|
| Frontend | 5173 | User interface |
| User Service | 3002 | Registration and login |
| URL Service | 3000 | URL creation and storage |
| Redirect Service | 3001 | URL redirection |
| Analytics Service | 4000 | Click tracking |
| PostgreSQL | 5432 | Persistent storage |
| Nginx | 8081 | Centralized request routing |

## Local Development

1. Clone the repository.
2. Install Node.js, Python, PostgreSQL and Nginx.
3. Create the url_shortener_db database.
4. Execute database/init.sql in that database.
5. Copy each .env.example file to .env.
6. Configure database credentials and JWT secret.
7. Install npm dependencies in each Node.js
   service and the frontend.
8. Create a Python virtual environment and
   install requirements.txt.
9. Start all application services.
10. Copy nginx/nginx.conf to the Nginx
    configuration directory and start Nginx.

Access the application at:

http://localhost:8081

## DevOps Roadmap

- [x] Microservices architecture
- [x] React frontend
- [x] PostgreSQL integration
- [x] JWT authentication
- [x] Nginx reverse proxy
- [ ] Docker containerization
- [ ] Docker Compose
- [ ] RabbitMQ messaging
- [ ] GitHub Actions CI/CD
- [ ] Kubernetes deployment
- [ ] Argo CD
- [ ] Terraform
- [ ] AWS cloud deployment
- [ ] Prometheus and Grafana

## Project Status

Currently under active development as a
hands-on DevOps learning project.

