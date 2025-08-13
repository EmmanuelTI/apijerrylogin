# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copiar archivos de dependencias primero para aprovechar la caché de Docker
COPY package*.json ./

RUN npm install

# Copiar el resto de los archivos
COPY . .

# Crear directorio para uploads
RUN mkdir -p /app/uploads

# Puerto expuesto
EXPOSE 4000

CMD ["npm", "start"]