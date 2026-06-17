## conguration of the image of project
FROM node:20-alpine 

## the root directory
WORKDIR  /app

## copy only de necessary dependencies
COPY package*.json  pnpm-lock.yaml* ./

## run the npm to install all dependecies
RUN npm install
## here you copy all fike in your code
COPY . .

## uma nota importante gera sempre o build depois de instalar as dependencias 
RUN npm run build 
## here you show the port that will be expose in brawser
EXPOSE 3000
## the comand to run the project
CMD [ "npm" , "start"]


