# Stadio 1: build dell'app Angular
FROM node:22-alpine AS builder
WORKDIR /app

# Copiamo package*.json prima del resto del codice.
# Stesso ragionamento del pom.xml nell'API: se le dipendenze
# non cambiano, Docker usa la cache e salta npm ci (lento).
COPY anagrafica-fe/package*.json ./
RUN npm ci

COPY anagrafica-fe/ .

# Buildiamo con il profilo production, che usa environment.prod.ts.
# L'output va in dist/anagrafica-fe/browser/ (bundle browser statico).
# Ignoriamo il bundle SSR: lo serviamo con nginx, non con Node.js.
RUN npx ng build --configuration production

# Stadio 2: nginx serve i file statici
FROM nginx:alpine

# Copiamo solo il bundle browser (HTML, JS, CSS, assets).
# Angular con SSR genera "index.csr.html" invece di "index.html".
# nginx cerca "index.html" per il fallback del routing, quindi rinominiamo.
COPY --from=builder /app/dist/anagrafica-fe/browser /usr/share/nginx/html
RUN mv /usr/share/nginx/html/index.csr.html /usr/share/nginx/html/index.html

# Il nostro nginx.conf gestisce il routing Angular e il proxy verso l'API
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
