'use strict';

// Content is written in French and translated to English. Strapi's i18n starts with English as
// its default locale, and turning localization on for a content type labels the entries it
// already holds with the default locale of the time.
const LOCALIZED = ['api::article.article', 'api::exposition.exposition', 'api::notre-exposition.notre-exposition'];

const LOCALES = [
  { code: 'fr', name: 'French (fr)' },
  { code: 'en', name: 'English (en)' },
];

// Makes French the default locale, once. The first start with localized types has already
// labelled every existing entry with the previous default, English; they are relabelled French,
// which is safe only then, before any English localization can exist.
const ensureFrenchDefault = async (strapi) => {
  const locales = strapi.plugin('i18n').service('locales');
  const previous = await locales.getDefaultLocale();
  if (previous === 'fr') {
    return;
  }
  for (const locale of LOCALES) {
    if (!(await locales.findByCode(locale.code))) {
      await locales.create(locale);
    }
  }
  await locales.setDefaultLocale({ code: 'fr' });
  if (previous) {
    for (const uid of LOCALIZED) {
      const { count } = await strapi.db.query(uid).updateMany({ where: { locale: previous }, data: { locale: 'fr' } });
      strapi.log.info(`[locales] ${uid}: ${count} entries relabelled from ${previous} to fr`);
    }
  }
  strapi.log.info(`[locales] default locale set to fr (was ${previous ?? 'none'})`);
};

module.exports = { ensureFrenchDefault };
