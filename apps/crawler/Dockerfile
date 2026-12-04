FROM mcr.microsoft.com/playwright:v1.42.0-jammy AS builder
WORKDIR /app
RUN npm install -g turbo
COPY . .
RUN turbo prune crawler --docker

FROM mcr.microsoft.com/playwright:v1.42.0-jammy AS installer
WORKDIR /app
COPY .gitignore .gitignore
COPY --from=builder /app/out/json/ .
COPY --from=builder /app/out/package-lock.json ./package-lock.json
RUN npm install

COPY --from=builder /app/out/full/ .
COPY turbo.json turbo.json
RUN npx turbo run build --filter=crawler...

FROM mcr.microsoft.com/playwright:v1.42.0-jammy AS runner
WORKDIR /app
# Playwright needs dependencies which are already in this base image
COPY --from=installer /app .
CMD node apps/crawler/dist/main.js
