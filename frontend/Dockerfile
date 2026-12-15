FROM node:22-alpine AS build
WORKDIR /workspace
COPY package.json package-lock.json ./
# --ignore-scripts: ninguna dependencia necesita scripts de instalación y así no se ejecuta código de terceros
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/dist /usr/share/nginx/html
EXPOSE 8080
