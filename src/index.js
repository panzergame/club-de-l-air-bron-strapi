'use strict';

const { fillSlug, backfillSlugs } = require('./slugs');

module.exports = {
  register({ strapi }) {
    strapi.documents.use(fillSlug(strapi));
  },

  async bootstrap({ strapi }) {
    await backfillSlugs(strapi);
  },
};
