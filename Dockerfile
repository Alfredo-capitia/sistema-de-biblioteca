## conguration of the image of project
FROM node:20-alpine 

## the root directory
WORKDIR  /app

## copy only de necessary dependencies
COPY package*.json  pnpm-lock.yaml* ./

RUN npm install

COPY . .

EXPOSE 3000
CMD [ "npm" , "start"]


