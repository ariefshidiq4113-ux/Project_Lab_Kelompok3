FROM node:20-alpine

WORKDIR /app

# Install dependencies dulu (layer terpisah supaya cache efisien)
COPY package*.json ./
RUN npm ci --omit=dev

# Copy source
COPY . .

EXPOSE 3006

CMD ["node", "src/index.js"]
