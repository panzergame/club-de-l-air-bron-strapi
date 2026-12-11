# 🚀 Getting started with Strapi

Strapi comes with a full featured [Command Line Interface](https://docs.strapi.io/dev-docs/cli) (CLI) which lets you scaffold and manage your project in seconds.

### `develop`

Start your Strapi application with autoReload enabled. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-develop)

```
npm run develop
# or
yarn develop
```

### `start`

Start your Strapi application with autoReload disabled. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-start)

```
npm run start
# or
yarn start
```

### `build`

Build your admin panel. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-build)

```
npm run build
# or
yarn build
```

## 🔧 Configuration

La configuration se fait par variables d'environnement. En local, copier `.env.example` vers `.env` puis adapter les valeurs.

### Secrets Strapi

| Variable | Rôle |
|---|---|
| `APP_KEYS` | Clés de signature des sessions, séparées par des virgules |
| `API_TOKEN_SALT` | Sel des jetons d'API |
| `ADMIN_JWT_SECRET` | Secret des sessions du panneau d'administration |
| `TRANSFER_TOKEN_SALT` | Sel des jetons de transfert |
| `JWT_SECRET` | Secret des jetons du plugin Users & Permissions |
| `ENCRYPTION_KEY` | Clé de chiffrement des données sensibles stockées |

Générer chaque valeur avec :

```
openssl rand -base64 32
```

Ne jamais réutiliser les valeurs de `.env.example` en production.

### Serveur

| Variable | Défaut | Rôle |
|---|---|---|
| `HOST` | `0.0.0.0` | Adresse d'écoute |
| `PORT` | `1337` | Port d'écoute |
| `MY_HEROKU_URL` | — | URL publique de l'application (production uniquement) |

### Base de données

En développement, SQLite est utilisé par défaut (`.tmp/data.db`) ; `DATABASE_CLIENT` permet de choisir `mysql` ou `postgres`.

En production, PostgreSQL est obligatoire :

| Variable | Défaut | Rôle |
|---|---|---|
| `DATABASE_URL` | — | Chaîne de connexion PostgreSQL |
| `DATABASE_SSL` | `false` | Active TLS vers la base |
| `DATABASE_SSL_REJECT_UNAUTHORIZED` | `true` | Refuse les certificats non vérifiables |
| `DATABASE_SCHEMA` | `public` | Schéma PostgreSQL |
| `DATABASE_POOL_MIN` / `DATABASE_POOL_MAX` | `2` / `10` | Taille du pool de connexions |

### E-mail (SMTP)

Utilisé pour notifier le secrétariat à chaque message du formulaire de contact.

| Variable | Défaut | Rôle |
|---|---|---|
| `SMTP_HOST` | — | Serveur SMTP |
| `SMTP_PORT` | `465` | Port SMTP |
| `SMTP_SECURE` | `true` | `true` pour TLS implicite (465), `false` pour STARTTLS (587) |
| `SMTP_USERNAME` / `SMTP_PASSWORD` | — | Identifiants SMTP |
| `SMTP_FROM` | — | Adresse d'expédition et de réponse par défaut |
| `CONTACT_TO` | `contact@clubdelair.fr` | Destinataire des messages de contact |
| `CONTACT_CC` | — | Destinataires en copie, séparés par des virgules (vide : pas de copie) |

Si l'envoi échoue, le message reste enregistré dans *Message de contact* et l'erreur apparaît dans les logs (`saved but email failed`).

### Traduction anglaise

Les articles, expositions et *Notre exposition* sont localisés : français par défaut, anglais en plus. Au premier démarrage avec cette configuration, le français devient la langue par défaut et les entrées existantes, que Strapi a marquées en anglais en activant la localisation, sont repassées en français (`[locales]` dans les logs).

Les versions anglaises se saisissent dans l'onglet *English (en)* ; sans elles, le site affiche le texte français avec un avertissement sur les pages anglaises.

### Permissions

Après une première installation, dans le panneau d'administration : **Settings → Users & Permissions → Roles → Public → Contact-message**, cocher **`create`** puis enregistrer. Sans cela, `POST /api/contact-messages` renvoie `403`.

Vérification sans créer de message ni envoyer d'e-mail (le champ piège `website` rempli fait ignorer la requête) :

```
curl -X POST https://strapi.clubdelair.fr/api/contact-messages \
  -H 'Content-Type: application/json' \
  -d '{"data":{"nom":"test","email":"test@example.com","sujet":"test","message":"test","website":"x"}}'
```

Réponse attendue : `200 {"data":null}`.

## ⚙️ Deployment

Strapi gives you many possible deployment options for your project including [Strapi Cloud](https://cloud.strapi.io). Browse the [deployment section of the documentation](https://docs.strapi.io/dev-docs/deployment) to find the best solution for your use case.

## 📚 Learn more

- [Resource center](https://strapi.io/resource-center) - Strapi resource center.
- [Strapi documentation](https://docs.strapi.io) - Official Strapi documentation.
- [Strapi tutorials](https://strapi.io/tutorials) - List of tutorials made by the core team and the community.
- [Strapi blog](https://strapi.io/blog) - Official Strapi blog containing articles made by the Strapi team and the community.
- [Changelog](https://strapi.io/changelog) - Find out about the Strapi product updates, new features and general improvements.

Feel free to check out the [Strapi GitHub repository](https://github.com/strapi/strapi). Your feedback and contributions are welcome!

## ✨ Community

- [Discord](https://discord.strapi.io) - Come chat with the Strapi community including the core team.
- [Forum](https://forum.strapi.io/) - Place to discuss, ask questions and find answers, show your Strapi project and get feedback or just talk with other Community members.
- [Awesome Strapi](https://github.com/strapi/awesome-strapi) - A curated list of awesome things related to Strapi.

---

<sub>🤫 Psst! [Strapi is hiring](https://strapi.io/careers).</sub>
