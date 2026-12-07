'use strict';

module.exports = {
  admin: {
    type: 'admin',
    routes: [
      {
        method: 'POST',
        path: '/articles',
        handler: 'wizard.create',
        config: {
          policies: [
            'admin::isAuthenticatedAdmin',
            {
              name: 'admin::hasPermissions',
              config: {
                actions: [
                  'plugin::upload.assets.create',
                  ['plugin::content-manager.explorer.create', 'api::article.article'],
                ],
              },
            },
          ],
        },
      },
    ],
  },
};
