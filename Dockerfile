# FROM node:alpine As builder
FROM node:lts-alpine As builder

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm install

COPY . .
RUN tree
COPY ./src/environments/environment_worlink.ts.copy ./src/environments/environment.ts
RUN tree
RUN npm run build

# Step 2: Use build output from 'builder'
FROM nginx:stable-alpine
# LABEL version="1.0"

COPY nginx.conf /etc/nginx/nginx.conf

WORKDIR /usr/share/nginx/html
COPY --from=builder /usr/src/app/dist/worklinkangular/ .

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]



