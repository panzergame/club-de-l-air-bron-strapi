'use strict';

const { errors } = require('@strapi/utils');

const ROOT_FOLDER = 'articles';
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const slugify = (text) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const stripHost = (url) => url.replace(/^https?:\/\/[^/]+/, '');

// Images separated by single newlines stay in one paragraph, which the site groups
// into a single gallery (make_images_group in the Gatsby repo's src/components/mardown.tsx).
const buildContent = (description, urls) => {
  const images = urls.map((url) => `![](${stripHost(url)})`).join('\n');
  const text = description.trim();
  return text ? `${text}\n\n${images}\n` : `${images}\n`;
};

module.exports = ({ strapi }) => ({
  /** Finds or creates the folder chain; returns the leaf id and whether it already existed. */
  async ensureFolder(names, user) {
    const folderService = strapi.plugin('upload').service('folder');
    let level = await folderService.getStructure();
    let parent = null;
    let existed = true;
    for (const name of names) {
      const match = level.find((folder) => folder.name === name);
      if (match) {
        parent = match.id;
        level = match.children ?? [];
      } else {
        const created = await folderService.create({ name, parent }, { user });
        parent = created.id;
        level = [];
        existed = false;
      }
    }
    return { id: parent, existed };
  },

  async createDraft({ fields, description, cover, images }, { user }) {
    const slug = slugify(fields.titre);
    if (!slug) {
      throw new errors.ValidationError('The title must contain at least one letter or digit');
    }
    const folderPath = [ROOT_FOLDER, fields.domaine, fields.echelle.replace(/\//g, ''), slug];
    const folder = await this.ensureFolder(folderPath, user);

    const uploadService = strapi.plugin('upload').service('upload');
    const uploaded = [];
    const upload = async (files) => {
      const result = await uploadService.upload(
        { data: { fileInfo: files.map((file) => ({ name: file.originalFilename, folder: folder.id })) }, files },
        { user }
      );
      uploaded.push(...result);
      return result;
    };

    try {
      const [coverFile] = await upload([cover]);
      const sorted = [...images].sort((a, b) => collator.compare(a.originalFilename, b.originalFilename));
      const imageFiles = await upload(sorted);

      const article = await strapi.documents('api::article.article').create({
        data: {
          ...fields,
          couverture: [coverFile.id],
          content: buildContent(description, imageFiles.map((file) => file.url)),
        },
        status: 'draft',
      });

      return {
        documentId: article.documentId,
        folder: folderPath.join('/'),
        folderExisted: folder.existed,
      };
    } catch (error) {
      await Promise.allSettled(uploaded.map((file) => uploadService.remove(file)));
      throw error;
    }
  },
});
