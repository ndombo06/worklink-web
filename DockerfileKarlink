# Stage 1: Build the Angular app
FROM node:lts-alpine AS build

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy the source code and build the app
COPY . .
COPY ./src/environments/environment_kalink.ts.copy ./src/environments/environment.ts
COPY ./src/environments/environment_kalink.ts.copy ./src/environments/environment.prod.ts
RUN npm run build --prod

# Stage 2: Serve the app using nginx
FROM nginx:alpine

COPY --from=build /app/dist/worklinkangular /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
