FROM node:20-alpine

WORKDIR /app
RUN apk add --no-cache openssl libc6-compat

COPY apps/backend/package*.json ./apps/backend/

WORKDIR /app/apps/backend
RUN npm ci

WORKDIR /app
COPY apps/backend ./apps/backend
COPY prisma ./prisma

WORKDIR /app/apps/backend
EXPOSE 5000

CMD ["sh", "-c", "npm run prisma:generate && npm run dev"]
