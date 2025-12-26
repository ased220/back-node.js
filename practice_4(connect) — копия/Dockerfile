FROM node

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

COPY views ./views

EXPOSE 3001

CMD ["node", "index.js"]