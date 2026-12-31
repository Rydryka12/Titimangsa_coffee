FROM dunglas/frankenphp:php8.3
RUN install-php-extensions pdo_pgsql gd zip intl bcmath opcache
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY --from=node:22-bookworm-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:22-bookworm-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm
WORKDIR /app
COPY . .
RUN composer install --no-dev --optimize-autoloader
RUN npm ci && npm run build
RUN setcap -r /usr/local/bin/frankenphp
CMD php artisan migrate --force && php artisan config:cache && frankenphp php-server --root public/ --listen :${PORT:-10000}