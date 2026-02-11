# Use a Node.js base image
FROM node:24-alpine

# Set working directory
WORKDIR /app

# Install pnpm globally
RUN npm install -g pnpm

# Expose the port Vite typically runs on
EXPOSE 5173

# Default command to start the development server
CMD ["pnpm", "dev", "--host", "0.0.0.0"]
