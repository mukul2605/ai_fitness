FROM node:18-alpine AS builder

WORKDIR /app

# Build arguments for environment variables
ARG VITE_BACKEND_URL=http://localhost:3000
ARG VITE_AI_SERVICE_URL=http://localhost:8000

# Set as environment variables for the build
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL
ENV VITE_AI_SERVICE_URL=$VITE_AI_SERVICE_URL

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
