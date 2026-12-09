FROM node:22-slim

WORKDIR /root/RAUFZEN-MD-PRO

COPY . .
RUN npm install --no-audit --no-fund

EXPOSE 5000
CMD ["npm", "start"]
