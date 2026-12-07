import { PlusCircle } from '@strapi/icons';

const PLUGIN_ID = 'article-wizard';

export default {
  register(app) {
    app.addMenuLink({
      to: `plugins/${PLUGIN_ID}`,
      icon: PlusCircle,
      intlLabel: { id: `${PLUGIN_ID}.plugin.name`, defaultMessage: 'Nouvel article' },
      permissions: [
        { action: 'plugin::upload.assets.create', subject: null },
        { action: 'plugin::content-manager.explorer.create', subject: 'api::article.article' },
      ],
      Component: () => import('./pages/ArticleWizard'),
    });
    app.registerPlugin({ id: PLUGIN_ID, name: 'Article wizard' });
  },
};
