FROM node:18-alpine

WORKDIR /app

# Install build dependencies for native modules like bcrypt
RUN apk add --no-cache curl python3 make g++

COPY package*.json ./

# Install dependencies and rebuild native modules
RUN npm ci --only=production && npm rebuild bcrypt --build-from-source

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
