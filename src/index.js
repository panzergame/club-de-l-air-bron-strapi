'use strict';

const { fillSlug, backfillSlugs } = require('./slugs');
const { ensureFrenchDefault } = require('./locales');

module.exports = {
  register({ strapi }) {
    strapi.documents.use(fillSlug(strapi));
  },

  async bootstrap({ strapi }) {
    await ensureFrenchDefault(strapi);
    await backfillSlugs(strapi);
  },
};
