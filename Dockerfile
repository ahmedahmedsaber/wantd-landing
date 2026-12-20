FROM caddy:2.8-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY index.html config.js /srv/
COPY app /srv/app
COPY assets /srv/assets
COPY admin /srv/admin
COPY brands /srv/brands
