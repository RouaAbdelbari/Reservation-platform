FROM node:20-alpine
WORKDIR /app

# ✅ Installer Python + outils de compilation pour better-sqlite3
RUN apk add --no-cache python3 make g++

COPY proto /proto
COPY ms-users/package*.json ./
RUN npm install --production
COPY ms-users/src ./src
EXPOSE 50051
CMD ["node", "src/index.js"]