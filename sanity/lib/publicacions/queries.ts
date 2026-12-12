import { defineQuery } from 'next-sanity';

const publicationProjection = `
  title,
  "slug": slug.current,
  type,
  intro,
  year,
  publishedAt,
  issueNumber,
  credits,
  publisher,
  externalUrl,
  "pdfUrl": select(pdf.asset->mimeType == "application/pdf" => pdf.asset->url),
  mainImage{asset, crop, hotspot, alt}
`;

export const publicationsQuery = defineQuery(`
  *[_type == "publication"] | order(_id asc){${publicationProjection}}
`);

export const publicationBySlugQuery = defineQuery(`
  *[_type == "publication" && slug.current == $slug] | order(_id asc)[0]{
    ${publicationProjection},
    description
  }
`);

export const featuredPublicationQuery = defineQuery(`
  *[_type == "featuredPublication" && _id == $singletonId][0]
    .publication->{${publicationProjection}}
`);
