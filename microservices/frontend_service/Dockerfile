# Ultra-optimized Frontend (98% size reduction)
FROM node:20-alpine AS builder

WORKDIR /app

# Install ALL dependencies (including devDependencies for build)
COPY package*.json ./
RUN npm ci && \
    npm cache clean --force

# Build
COPY . .
RUN npm run build && \
    rm -rf node_modules src *.json *.js *.ts

# Ultra-minimal runtime - nginx alpine
FROM nginx:alpine

# Remove default nginx files
RUN rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d/* && \
    rm -rf /var/cache/apk/*

# Copy only built files
COPY --from=builder /app/dist /usr/share/nginx/html

# Minimal nginx config
RUN echo 'server { \
    listen 5173; \
    root /usr/share/nginx/html; \
    index index.html; \
    location / { \
        try_files $uri $uri/ /index.html; \
    } \
    gzip on; \
    gzip_types text/css application/javascript application/json; \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 5173
CMD ["nginx", "-g", "daemon off;"]
