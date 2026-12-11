# URL Shortener — DevOps Project

A microservices-based URL shortener built as a hands-on DevOps project. Users can register, sign in, shorten HTTP or HTTPS URLs, and share links that redirect to the original destination. PostgreSQL stores accounts, URLs, and click counts.

## Branches

| Branch | What it contains | App URL |
| --- | --- | --- |
| [`main`](https://github.com/Rumethmanmitha001/short-link-/tree/main) | Local development with React, four backend services, PostgreSQL, and Nginx | [localhost:8081](http://localhost:8081) |
| [`feature/docker`](https://github.com/Rumethmanmitha001/short-link-/tree/feature/docker) | Docker images and Docker Compose with HTTP-based click tracking | [localhost:8083](http://localhost:8083) |
| [`feature/rabbitmq`](https://github.com/Rumethmanmitha001/short-link-/tree/feature/rabbitmq) | Docker Compose stack with RabbitMQ-backed click tracking | [localhost:5180](http://localhost:5180) |

## Architecture

| Component | Technology | Role | Local or container port |
| --- | --- | --- | --- |
| [Frontend](frontend/) | React, Vite | Registration, login, URL shortening, and copying short links | `5173` in local development |
| [Nginx](nginx/) | Nginx | Routes API requests and short links. In Compose, it also serves the built frontend. | `8081` on `main`, `80` inside Compose |
| [User Service](services/user-service/) | Node.js, Express, bcrypt, JWT | Hashes passwords, registers users, and issues JWTs at login | `3002` |
| [URL Service](services/url-service/) | Node.js, Express, PostgreSQL | Verifies the JWT when creating a short URL, stores it, and resolves short codes | `3000` |
| [Redirect Service](services/redirect-service/) | Node.js, Express | Resolves short codes through the URL Service and returns an HTTP 302 | `3001` |
| [Analytics Service](services/analytics-service/) | Python, FastAPI, PostgreSQL | Records clicks and exposes totals through an API | `4000` |
| [Database](database/init.sql) | PostgreSQL | Persists users, short URLs, and click counts | `5432`, mapped to `5433` on the Compose host |
| RabbitMQ | AMQP, RabbitMQ Management | Queues click events on `feature/rabbitmq` | `5672` internally, `15672` for the management UI |

The browser sends same-origin requests through Nginx. Opening `/r/<shortCode>` sends the request to the Redirect Service, which asks the URL Service for the destination. On `main` and `feature/docker`, the Redirect Service calls the Analytics Service over HTTP. On `feature/rabbitmq`, it publishes a `url_clicked` event to the `click_events` queue. The Analytics Service consumes the event and updates PostgreSQL.

## Run locally on `main`

Install Node.js 22.12+ on the Node 22 release line, Python 3.12, PostgreSQL with the `psql` client, and Nginx. The shell examples use Bash. On Windows, Git Bash can run the shell commands while PostgreSQL and Nginx run on Windows.

```bash
git clone --branch main https://github.com/Rumethmanmitha001/short-link-.git
cd short-link-
createdb -h localhost -U postgres url_shortener_db
psql -h localhost -U postgres -d url_shortener_db -v ON_ERROR_STOP=1 -f database/init.sql
```

If the database already exists, start with the `psql` command. Create each service's local `.env` using its `.env.example` as a template.

| Service folder | Environment settings |
| --- | --- |
| `services/user-service` | `PORT=3002`, database settings, and `JWT_SECRET` |
| `services/url-service` | Database settings, the same `JWT_SECRET`, and `PUBLIC_BASE_URL=http://localhost:8081/r` |
| `services/analytics-service` | Database settings |
| `services/redirect-service` | Defaults to `PORT=3001`, `URL_SERVICE_URL=http://localhost:3000`, and `ANALYTICS_SERVICE_URL=http://localhost:4000` |

Set `DB_HOST=localhost`, `DB_PORT=5432`, `DB_NAME=url_shortener_db`, and your PostgreSQL credentials in `DB_USER` and `DB_PASSWORD`. Use a locally generated JWT secret and keep your settings out of commits. If the URL Service folder already contains a `.env`, review its settings before running the app.

Run each row in a separate terminal from the specified folder.

| Folder | Commands |
| --- | --- |
| `services/user-service` | `npm ci` then `npm start` |
| `services/url-service` | `npm ci` then `npm start` |
| `services/redirect-service` | `npm ci` then `npm start` |
| `services/analytics-service` | `python -m venv .venv`, activate it, then run `python -m pip install -r requirements.txt` and `python -m uvicorn main:app --host 127.0.0.1 --port 4000` |
| `frontend` | `npm ci` then `npm run dev -- --port 5173 --strictPort` |

Activate the Python environment with `source .venv/bin/activate` on macOS/Linux or `source .venv/Scripts/activate` in Git Bash on Windows. Use `python3` in place of `python` to create it if required by your installation.

Install [`nginx/nginx.conf`](nginx/nginx.conf) as the local Nginx configuration, keeping `mime.types` alongside it. Run `nginx -t` and start or reload Nginx. Open [http://localhost:8081](http://localhost:8081) so the frontend and API share the same origin.

## Run with Docker Compose

Install Docker with the Compose v2 plugin. Clone the RabbitMQ branch for the full messaging setup, or use `--branch feature/docker` to run click tracking over HTTP.

```bash
git clone --branch feature/rabbitmq https://github.com/Rumethmanmitha001/short-link-.git short-link-compose
cd short-link-compose
cp -n .env.example .env
```

Set the PostgreSQL credentials in the root `.env`. For `feature/rabbitmq`, also set `RABBITMQ_DEFAULT_USER` and `RABBITMQ_DEFAULT_PASS`. Compose passes the database settings to the services.

Create `services/user-service/.env` and `services/url-service/.env` with the same `JWT_SECRET`. If the URL Service file already exists, edit its secret in place. Also create `services/analytics-service/.env`. That file can be empty because Compose injects its database settings and, on the RabbitMQ branch, its broker settings.

```bash
touch services/analytics-service/.env
docker compose up --build -d
docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' < database/init.sql
docker compose ps
```

Apply the SQL from the branch you're running. The RabbitMQ branch writes click counts to `url_analytics`. The other branches use `analytics`.

Open [http://localhost:5180](http://localhost:5180) on `feature/rabbitmq` or [http://localhost:8083](http://localhost:8083) on `feature/docker`. The RabbitMQ management UI is available at [http://localhost:15672](http://localhost:15672) using the broker credentials from the root `.env`.

Use `docker compose logs -f` to inspect startup and `docker compose down` to stop the stack. The named volumes persist across a normal shutdown.

## Verify the application

1. Register and log in through the frontend.
2. Shorten `https://example.com` and copy the generated URL.
3. Run `curl -i "SHORT_URL"` with your generated URL. Expect HTTP `302` and a `Location` header pointing to `https://example.com`.
4. Visit `http://localhost:APP_PORT/api/analytics/SHORT_CODE` with your branch's app port and the code after `/r/`. Check that `totalClicks` increases. The RabbitMQ branch updates the count asynchronously.

| Method | Route through Nginx | Purpose |
| --- | --- | --- |
| `POST` | `/api/register` | Create an account with `username`, `email`, and `password` |
| `POST` | `/api/login` | Sign in with `email` and `password` and receive a JWT |
| `POST` | `/api/shorten` | Submit `longUrl` with an `Authorization: Bearer <token>` header |
| `GET` | `/api/urls/:shortCode` | Look up the original URL |
| `GET` | `/r/:shortCode` | Redirect to the original URL |
| `GET` | `/api/analytics/:short_code` | Read the stored click count |

Run the [URL Service tests](services/url-service/tests/) with `npm test` from `services/url-service`. They require PostgreSQL, an initialized test database, and valid service environment settings. To test against Compose PostgreSQL from the host, use `DB_HOST=127.0.0.1` and `DB_PORT=5433`.

## DevOps roadmap

- [x] Microservices, React frontend, PostgreSQL, JWT authentication, and Nginx on `main`
- [x] Docker and Docker Compose on `feature/docker` and `feature/rabbitmq`
- [x] Asynchronous click processing with RabbitMQ on `feature/rabbitmq`
- [ ] GitHub Actions for automated tests, container builds, and publishing to GHCR
- [ ] Kubernetes deployment with k3s and GitOps delivery with Argo CD
- [ ] Terraform-managed AWS infrastructure and cloud deployment
- [ ] Prometheus metrics and Grafana dashboards
