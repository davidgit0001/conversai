FROM node:25

WORKDIR /app

# Installa dipendenze
COPY package.json ./
RUN npm install

# Copia il codice sorgente
COPY . .

EXPOSE 3000

CMD ["sh", "entrypoint.sh"]