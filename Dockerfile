# FLAW 5 (container scan): node:18 is past end of life and is a full
# Debian image with hundreds of OS packages. It also runs as root.
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
EXPOSE 3000
CMD ["node", "src/server.js"]
