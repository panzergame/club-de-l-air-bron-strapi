'use strict';

/**
 * contact-message router
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

// Messages are read in the admin panel only; exposing find/update/delete would leak visitors' data.
module.exports = createCoreRouter('api::contact-message.contact-message', {
  only: ['create'],
});
