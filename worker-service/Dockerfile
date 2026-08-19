FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npx tsc --noEmitOnError false --ignoreDeprecations 6.0
FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN apk update && apk add --no-cache python3
COPY package*.json ./
RUN npm install --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/ai_analyzer.py ./ai_analyzer.py
RUN ln -s /app/src /app/node_modules/src
CMD ["node", "dist/app.js"]
