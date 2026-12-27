# Assemble la page à partir des sources, puis la sert avec nginx
FROM python:3.13-alpine AS assemblage
WORKDIR /app
COPY . .
RUN mkdir /site \
 && python3 build.py /site/index.html --site \
 && python3 build.py /site/Regles-Renegade.html \
 && python3 build.py --editeur /site/editeur.html \
 && python3 build.py --kit /site \
 && cp icones/favicon.ico icones/apple-touch-icon.png /site/

FROM nginx:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=assemblage /site /usr/share/nginx/html
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO /dev/null http://127.0.0.1/ || exit 1
