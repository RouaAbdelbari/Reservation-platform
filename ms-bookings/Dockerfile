FROM node:20-alpine
WORKDIR /app

# ✅ Installer Python + outils de compilation pour better-sqlite3
RUN apk add --no-cache python3 make g++

COPY proto /proto
COPY ms-bookings/package*.json ./
RUN npm install --production
COPY ms-bookings/src ./src
EXPOSE 50052
CMD ["node", "src/index.js"]