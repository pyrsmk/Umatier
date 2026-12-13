version 3

HOST = "www-data@hades"
APP_DIR = "/var/lib/www-data/umatier"
RUNTIME = %w[api server shared dist scripts/init-db.js scripts/sync-umas.js package.json package-lock.json]

##########################################################################################
# Project tasks
##########################################################################################

# Lance l'app et l'API en local sur http://localhost:5173.
task :dev do
  run "npm run dev"
end

# Construit l'app de production dans dist/.
task :build do
  run "npm run build"
end

# Lance les tests unitaires.
task :test do
  run "npm test"
end

# Synchronise en local les personnages, tenues et visuels dans data/ (`run sync force` pour retélécharger les images).
task :sync do |force = nil|
  run "npm run sync#{force ? " -- --force" : ""}"
end

# Récupère dans data/ le catalogue des umas de la production.
task :catalog do
  run "rsync -az --delete #{HOST}:#{APP_DIR}/data/ data/"
end

# Régénère les icônes et l'image de partage.
task :icons do
  run "npm run icons"
end

##########################################################################################
# Production
##########################################################################################

# Déploie Umatier sur hadès : build, envoi, dépendances, schéma de la base et redémarrage de l'API.
task :deploy do
  run :build
  run "rsync -az --delete --relative #{RUNTIME.join(" ")} #{HOST}:#{APP_DIR}/"
  run "ssh #{HOST} 'cd #{APP_DIR} && " \
                   "npm ci --omit=dev --no-audit --no-fund && " \
                   "node --env-file=/etc/umatier.env scripts/init-db.js && " \
                   "sudo systemctl restart umatier'"
  run :status
end

# Affiche l'état de l'API, de Postgres et de Nginx sur hadès.
task :status do
  run "ssh #{HOST} 'systemctl status umatier --no-pager --lines=0; " \
                   "systemctl is-active postgresql nginx'"
end

# Affiche le bilan des dernières synchros des umas sur hadès.
task :sync_logs do
  run "ssh root@hades 'journalctl -u umatier-sync -n 40 --no-pager'"
end

# Suit les logs de l'API sur hadès.
task :logs do
  run "ssh -t #{HOST} 'sudo journalctl -u umatier -n 100 -f'"
end
