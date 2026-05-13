FROM node:20-alpine
WORKDIR /app
COPY proto /proto
COPY ms-notifications/package*.json ./
RUN npm install --production
COPY ms-notifications/src ./src
EXPOSE 50053
CMD ["node", "src/index.js"]