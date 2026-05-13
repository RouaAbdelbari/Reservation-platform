FROM node:20-alpine
WORKDIR /app
COPY proto /proto
COPY api-gateway/package*.json ./
RUN npm install --production
COPY api-gateway/src ./src
EXPOSE 3000
CMD ["node", "src/index.js"]