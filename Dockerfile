# Dockerfile
FROM nginx:alpine

# Копируем всё содержимое проекта в папку nginx
COPY . /usr/share/nginx/html

# nginx по умолчанию обслуживает /usr/share/nginx/html
# Убираем стандартную страницу
RUN rm -f /usr/share/nginx/html/index.html

# Порт 80 — стандартный для nginx
EXPOSE 80

# Запуск nginx в foreground
CMD ["nginx", "-g", "daemon off;"]