FROM node:24-slim

# Prisma's migration engine needs OpenSSL, which the slim image does not have.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json package-lock.json ./
# Dev dependencies are needed too: the Prisma CLI applies the migrations.
RUN npm ci
COPY . .
RUN npx prisma generate

EXPOSE 8080
CMD ["sh", "-c", "npx prisma migrate deploy && exec node src/server.js"]
