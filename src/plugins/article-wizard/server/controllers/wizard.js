'use strict';

const { errors } = require('@strapi/utils');

const REQUIRED_FIELDS = ['titre', 'domaine', 'echelle', 'date', 'auteur'];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const asArray = (value) => (value === undefined ? [] : [].concat(value));

// The plugin calls the upload service directly, which skips the Media Library's
// request-level type check, so enforce the same image-only rule here.
const isAllowedImage = (file) => file.mimetype?.startsWith('image/') && file.mimetype !== 'image/svg+xml';

module.exports = ({ strapi }) => ({
  async create(ctx) {
    const { body = {}, files = {} } = ctx.request;

    const missing = REQUIRED_FIELDS.filter((field) => !String(body[field] ?? '').trim());
    if (missing.length) {
      throw new errors.ValidationError(`Missing fields: ${missing.join(', ')}`);
    }
    if (!ISO_DATE.test(body.date)) {
      throw new errors.ValidationError('date must be YYYY-MM-DD');
    }

    const images = asArray(files.images);
    const covers = asArray(files.cover);
    if (!images.length) {
      throw new errors.ValidationError('At least one image is required');
    }
    if (covers.length !== 1) {
      throw new errors.ValidationError('Exactly one cover image is required');
    }
    const rejected = [...covers, ...images].filter((file) => !isAllowedImage(file));
    if (rejected.length) {
      throw new errors.ValidationError(`Not an allowed image: ${rejected.map((f) => f.originalFilename).join(', ')}`);
    }

    const fields = Object.fromEntries(REQUIRED_FIELDS.map((field) => [field, String(body[field]).trim()]));
    const result = await strapi
      .plugin('article-wizard')
      .service('wizard')
      .createDraft(
        { fields, description: String(body.description ?? ''), cover: covers[0], images },
        { user: ctx.state.user }
      );

    ctx.created({ data: result });
  },
});
