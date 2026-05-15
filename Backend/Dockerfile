# Stadio 1: build dell'app React con Vite
FROM node:22-alpine AS builder
WORKDIR /app

COPY anagrafica-BE/package*.json ./
RUN npm ci

COPY anagrafica-BE/ .

# VITE_API_URL vuota = le chiamate diventano URL relative (/api/articoli).
# nginx le intercetta e le gira al container "api".
# Se la variabile fosse 'http://localhost:8080', il browser dentro Docker
# cercherebbe il backend su se stesso e le chiamate fallirebbero.
ENV VITE_API_URL=
RUN npm run build

# Stadio 2: nginx serve i file statici
FROM nginx:alpine

# Vite per default mette l'output in /dist
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
