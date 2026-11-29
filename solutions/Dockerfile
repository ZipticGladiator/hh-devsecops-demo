# FIX 5 (container scan): a small, supported base image, patched OS
# packages, and a non-root user.
FROM node:22-alpine
# Pull in OS security fixes released since the base image was built.
RUN apk upgrade --no-cache
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
