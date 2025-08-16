# Node.js image
FROM node:18-alpine

# Set working directory in container
WORKDIR /app

# Copy only package files first (for better Docker caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy remaining source code
COPY . .

# Build TypeScript into /dist
RUN npm run build

# Expose API port
EXPOSE 5005

# Start server using compiled JS file
CMD ["node", "dist/server.js"]
