FROM node:22-alpine AS frontend-build

WORKDIR /app

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/index.html ./index.html
COPY frontend/vite.config.js ./vite.config.js
COPY frontend/src ./src
COPY frontend/public ./public
RUN npm run build

FROM nginx:1.27-alpine AS proxy

COPY --from=frontend-build /app/dist /usr/share/nginx/html
COPY nginx/nginx.docker.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]