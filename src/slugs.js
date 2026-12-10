'use strict';

// Content types whose `slug` uid field is filled from `titre` when left empty. The admin
// only generates a uid on demand ("Regenerate"), and the REST API and the article wizard
// never do, so without this an article could be published with no URL on the site.
const SLUGGED = ['api::article.article', 'api::exposition.exposition'];

const isEmpty = (value) => value === undefined || value === null || String(value).trim() === '';

const generateSlug = (strapi, uid, titre) =>
  strapi.plugin('content-manager').service('uid').generateUIDField({
    contentTypeUID: uid,
    field: 'slug',
    data: { titre },
  });

const fillSlug = (strapi) => async (ctx, next) => {
  if (!SLUGGED.includes(ctx.uid) || !['create', 'update'].includes(ctx.action)) {
    return next();
  }

  const data = ctx.params.data ?? {};
  let { slug, titre } = data;

  // A partial update may leave slug or titre out: fall back to what is stored.
  if (ctx.action === 'update' && (!('slug' in data) || (isEmpty(slug) && isEmpty(titre)))) {
    const current = await strapi.documents(ctx.uid).findOne({
      documentId: ctx.params.documentId,
      locale: ctx.params.locale,
      fields: ['slug', 'titre'],
    });
    if (!('slug' in data)) slug = current?.slug;
    if (isEmpty(titre)) titre = current?.titre;
  }

  if (isEmpty(slug) && !isEmpty(titre)) {
    ctx.params.data = { ...data, slug: await generateSlug(strapi, ctx.uid, titre) };
  }
  return next();
};

// Gives a slug to entries created before the field existed. Writes through the query
// engine so the draft and the published row of a document get the same slug without
// republishing, which would also push unpublished draft edits live.
// Slugs become public URLs, so by default this only logs what it would write; start once with
// SLUG_BACKFILL=apply to write them. In a dry run two identical titles show the same slug: the
// real run de-duplicates them since each write is visible to the next uniqueness check.
const backfillSlugs = async (strapi) => {
  const apply = process.env.SLUG_BACKFILL === 'apply';
  for (const uid of SLUGGED) {
    const rows = await strapi.db.query(uid).findMany({
      where: { $or: [{ slug: null }, { slug: '' }] },
      select: ['documentId', 'titre'],
    });
    const documents = new Map(rows.map((row) => [row.documentId, row.titre]));
    for (const [documentId, titre] of documents) {
      const slug = await generateSlug(strapi, uid, titre);
      if (apply) {
        await strapi.db.query(uid).updateMany({ where: { documentId }, data: { slug } });
      }
      strapi.log.info(`[slugs]${apply ? '' : ' (dry run)'} ${uid} ${documentId} "${titre}" -> ${slug}`);
    }
  }
};

module.exports = { fillSlug, backfillSlugs };
