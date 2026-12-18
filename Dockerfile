FROM caddy:2.8-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY index.html styles.css app.js config.js /srv/
COPY assets /srv/assets
COPY admin /srv/admin
COPY brands /srv/brands
