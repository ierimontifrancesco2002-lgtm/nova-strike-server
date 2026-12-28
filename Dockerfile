FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js ./
# 7860 è la porta usata da Hugging Face Spaces; gli altri servizi la sostituiscono con la variabile PORT
ENV PORT=7860
EXPOSE 7860
CMD ["node", "server.js"]
