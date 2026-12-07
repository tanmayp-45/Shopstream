# Stage 1: Build the React app
FROM node:18-alpine AS build
WORKDIR /app
COPY package.json ./
RUN npm config set registry https://registry.npmmirror.com && \
    npm install
COPY public ./public
COPY src ./src
RUN npm run build

# Stage 2: Serve with lightweight Node server
FROM node:18-alpine AS production
WORKDIR /app

RUN npm config set registry https://registry.npmmirror.com && \
    npm install -g serve

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=build /app/build ./build

USER appuser
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000 || exit 1

CMD ["serve", "-s", "build", "-l", "3000"]
