import * as React from 'react';
import { Layouts, Page, useFetchClient, useNotification } from '@strapi/strapi/admin';
import {
  Box,
  Button,
  DatePicker,
  Field,
  Flex,
  Grid,
  SingleSelect,
  SingleSelectOption,
  TextInput,
  Textarea,
  Typography,
} from '@strapi/design-system';
import { useNavigate } from 'react-router-dom';

import { naturalSort, toIsoDate, unwrapEmail } from '../utils/text';

// Tags hardcoded in the Gatsby repo's nodes/articles.tsx (domainesMeta).
const DOMAINS = [
  { value: 'avion', label: 'Avion' },
  { value: 'blinde', label: 'Blindé' },
  { value: 'voiture', label: 'Voiture' },
];
const SCALES = ['1/72', '1/48', '1/35'];
const OTHER_SCALE = 'other';
const ARTICLE_UID = 'api::article.article';

const useObjectUrls = (files) => {
  const urls = React.useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  React.useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);
  return urls;
};

const Thumbnail = ({ src, name, size = '96px', checkerboard = false }) => (
  <Flex direction="column" gap={1} alignItems="center">
    <Box
      tag="img"
      src={src}
      alt={name}
      width={size}
      height={size}
      hasRadius
      borderColor="neutral200"
      style={{
        objectFit: 'contain',
        // A checkerboard makes the transparent background of the cover visible.
        background: checkerboard ? 'repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 50% / 16px 16px' : undefined,
      }}
    />
    <Typography variant="pi" textColor="neutral600" ellipsis style={{ maxWidth: size }}>
      {name}
    </Typography>
  </Flex>
);

const FilePicker = ({ label, hint, multiple = false, onChange }) => {
  const inputRef = React.useRef(null);
  return (
    <Field.Root hint={hint}>
      <Field.Label>{label}</Field.Label>
      <Box>
        <Button variant="secondary" onClick={() => inputRef.current?.click()}>
          Choisir…
        </Button>
      </Box>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(event) => {
          onChange(Array.from(event.target.files ?? []));
          event.target.value = '';
        }}
      />
      <Field.Hint />
    </Field.Root>
  );
};

const ArticleWizard = () => {
  const { post } = useFetchClient();
  const { toggleNotification } = useNotification();
  const navigate = useNavigate();

  const [titre, setTitre] = React.useState('');
  const [domaine, setDomaine] = React.useState('');
  const [scaleChoice, setScaleChoice] = React.useState('');
  const [customScale, setCustomScale] = React.useState('');
  const [date, setDate] = React.useState(() => new Date());
  const [auteur, setAuteur] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [images, setImages] = React.useState([]);
  const [cover, setCover] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);

  const echelle = scaleChoice === OTHER_SCALE ? customScale.trim() : scaleChoice;
  const description = React.useMemo(() => unwrapEmail(email), [email]);
  const imageUrls = useObjectUrls(images);
  const coverFiles = React.useMemo(() => (cover ? [cover] : []), [cover]);
  const [coverUrl] = useObjectUrls(coverFiles);

  const missing = [
    !titre.trim() && 'titre',
    !domaine && 'domaine',
    !echelle && 'échelle',
    !date && 'date',
    !auteur.trim() && 'auteur',
    !images.length && 'images',
    !cover && 'couverture',
  ].filter(Boolean);

  const submit = async (event) => {
    event.preventDefault();
    if (missing.length) {
      return;
    }
    const form = new FormData();
    form.append('titre', titre.trim());
    form.append('domaine', domaine);
    form.append('echelle', echelle);
    form.append('date', toIsoDate(date));
    form.append('auteur', auteur.trim());
    form.append('description', description);
    form.append('cover', cover);
    images.forEach((file) => form.append('images', file));

    setSubmitting(true);
    try {
      const { data } = await post('/article-wizard/articles', form);
      const { documentId, folder, folderExisted } = data.data;
      toggleNotification({
        type: folderExisted ? 'warning' : 'success',
        message: folderExisted
          ? `Brouillon créé. Le dossier ${folder} existait déjà : vérifiez qu'il ne contient pas d'anciennes images.`
          : `Brouillon créé, images dans ${folder}.`,
      });
      navigate(`/content-manager/collection-types/${ARTICLE_UID}/${documentId}`);
    } catch (error) {
      toggleNotification({
        type: 'danger',
        message: error?.response?.data?.error?.message ?? error?.message ?? 'Erreur inconnue',
      });
      setSubmitting(false);
    }
  };

  return (
    <Page.Main>
      <Page.Title>Nouvel article</Page.Title>
      <form onSubmit={submit}>
        <Layouts.Header
          title="Nouvel article"
          subtitle="Crée un brouillon d'article à partir des photos et du texte reçu par email."
          primaryAction={
            <Button type="submit" loading={submitting} disabled={missing.length > 0}>
              Créer le brouillon
            </Button>
          }
        />
        <Layouts.Content>
          <Flex direction="column" alignItems="stretch" gap={6}>
            <Box background="neutral0" hasRadius shadow="filterShadow" padding={6}>
              <Grid.Root gap={4}>
                <Grid.Item col={12} direction="column" alignItems="stretch">
                  <Field.Root required>
                    <Field.Label>Titre</Field.Label>
                    <TextInput value={titre} onChange={(e) => setTitre(e.target.value)} />
                  </Field.Root>
                </Grid.Item>
                <Grid.Item col={4} s={12} direction="column" alignItems="stretch">
                  <Field.Root required>
                    <Field.Label>Domaine</Field.Label>
                    <SingleSelect value={domaine} onChange={setDomaine} placeholder="Choisir">
                      {DOMAINS.map(({ value, label }) => (
                        <SingleSelectOption key={value} value={value}>
                          {label}
                        </SingleSelectOption>
                      ))}
                    </SingleSelect>
                  </Field.Root>
                </Grid.Item>
                <Grid.Item col={4} s={12} direction="column" alignItems="stretch">
                  <Field.Root required>
                    <Field.Label>Échelle</Field.Label>
                    <SingleSelect value={scaleChoice} onChange={setScaleChoice} placeholder="Choisir">
                      {SCALES.map((scale) => (
                        <SingleSelectOption key={scale} value={scale}>
                          {scale}
                        </SingleSelectOption>
                      ))}
                      <SingleSelectOption value={OTHER_SCALE}>Autre…</SingleSelectOption>
                    </SingleSelect>
                  </Field.Root>
                  {scaleChoice === OTHER_SCALE && (
                    <Box paddingTop={2}>
                      <Field.Root required>
                        <TextInput
                          aria-label="Autre échelle"
                          placeholder="1/32"
                          value={customScale}
                          onChange={(e) => setCustomScale(e.target.value)}
                        />
                      </Field.Root>
                    </Box>
                  )}
                </Grid.Item>
                <Grid.Item col={4} s={12} direction="column" alignItems="stretch">
                  <Field.Root required>
                    <Field.Label>Date</Field.Label>
                    <DatePicker value={date} onChange={setDate} onClear={() => setDate(undefined)} clearLabel="Effacer" />
                  </Field.Root>
                </Grid.Item>
                <Grid.Item col={12} direction="column" alignItems="stretch">
                  <Field.Root required>
                    <Field.Label>Auteur</Field.Label>
                    <TextInput value={auteur} onChange={(e) => setAuteur(e.target.value)} />
                  </Field.Root>
                </Grid.Item>
              </Grid.Root>
            </Box>

            <Box background="neutral0" hasRadius shadow="filterShadow" padding={6}>
              <Grid.Root gap={4}>
                <Grid.Item col={6} s={12} direction="column" alignItems="stretch">
                  <Field.Root hint="Collez le texte de l'email : les retours à la ligne courts sont fusionnés.">
                    <Field.Label>Description</Field.Label>
                    <Textarea value={email} onChange={(e) => setEmail(e.target.value)} style={{ minHeight: '240px' }} />
                    <Field.Hint />
                  </Field.Root>
                </Grid.Item>
                <Grid.Item col={6} s={12} direction="column" alignItems="stretch">
                  <Flex direction="column" alignItems="stretch" gap={1}>
                    <Typography variant="pi" fontWeight="bold">
                      Aperçu
                    </Typography>
                    <Box padding={3} background="neutral100" hasRadius style={{ minHeight: '240px', whiteSpace: 'pre-wrap' }}>
                      <Typography>{description}</Typography>
                    </Box>
                  </Flex>
                </Grid.Item>
              </Grid.Root>
            </Box>

            <Box background="neutral0" hasRadius shadow="filterShadow" padding={6}>
              <Flex direction="column" alignItems="stretch" gap={6}>
                <Flex direction="column" alignItems="stretch" gap={3}>
                  <FilePicker
                    label={`Photos (${images.length})`}
                    hint="Ajoutées à la fin de l'article, dans l'ordre des noms de fichiers."
                    multiple
                    onChange={(files) => setImages(naturalSort(files))}
                  />
                  <Flex wrap="wrap" gap={3}>
                    {images.map((file, i) => (
                      <Thumbnail key={file.name} src={imageUrls[i]} name={file.name} />
                    ))}
                  </Flex>
                </Flex>
                <Flex direction="column" alignItems="stretch" gap={3}>
                  <FilePicker
                    label="Couverture"
                    hint="coverture.png généré localement avec tools/create_article.py --cover-only."
                    onChange={([file]) => setCover(file ?? null)}
                  />
                  {cover && <Thumbnail src={coverUrl} name={cover.name} size="200px" checkerboard />}
                </Flex>
              </Flex>
            </Box>
          </Flex>
        </Layouts.Content>
      </form>
    </Page.Main>
  );
};

export default ArticleWizard;
