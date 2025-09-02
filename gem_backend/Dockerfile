FROM node:18-alpine

WORKDIR /app

# Install deps
COPY package*.json ./
RUN npm install

# Copy all files
COPY . .

# Expose backend port
EXPOSE 8000

# Start app (same as you do locally)
CMD ["npx", "nodemon", "server.js"]
