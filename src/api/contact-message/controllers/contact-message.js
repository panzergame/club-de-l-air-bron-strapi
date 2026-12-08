'use strict';

/**
 * contact-message controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

// Hidden form field that humans leave empty; bots filling every input give themselves away.
const HONEYPOT_FIELD = 'website';

module.exports = createCoreController('api::contact-message.contact-message', ({ strapi }) => ({
  async create(ctx) {
    const data = ctx.request.body?.data ?? {};

    if (data[HONEYPOT_FIELD]) {
      // Pretend success so bots don't learn to adapt.
      return { data: null };
    }
    delete data[HONEYPOT_FIELD];

    // Saved before sending so a message survives an SMTP outage.
    const response = await super.create(ctx);
    const { nom, email, sujet, message } = response.data;
    const cc = (process.env.CONTACT_CC || '')
      .split(',')
      .map((address) => address.trim())
      .filter(Boolean);

    try {
      await strapi.plugin('email').service('email').send({
        to: process.env.CONTACT_TO || 'secretariat@clubdelair.fr',
        ...(cc.length && { cc }),
        replyTo: email,
        subject: `[Site] ${sujet}`.replace(/[\r\n]+/g, ' '),
        text: `Message de ${nom} <${email}> :\n\n${message}`,
      });
    } catch (err) {
      strapi.log.error(`Contact message ${response.data.documentId} saved but email failed: ${err.message}`);
    }

    return { data: { documentId: response.data.documentId } };
  },
}));
