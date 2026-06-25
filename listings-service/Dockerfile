FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npx tsc --noEmitOnError false --ignoreDeprecations 6.0
FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm install --omit=dev
COPY --from=builder /app/*.js ./
COPY --from=builder /app/src ./src
RUN ln -s /app/src /app/node_modules/src
CMD ["node", "app.js"]
