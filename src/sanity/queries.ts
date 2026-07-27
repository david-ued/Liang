import { defineQuery } from "next-sanity";

const IMAGE_FIELDS = /* groq */ `
  ...,
  "url": asset->url,
  "lqip": asset->metadata.lqip,
  "aspectRatio": asset->metadata.dimensions.aspectRatio
`;

const WORK_CARD_FIELDS = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  type,
  year,
  cover{ ${IMAGE_FIELDS} },
  "collection": collection->{ title, "slug": slug.current },
  "playbackId": video.asset->playbackId
`;

/** 首頁 grid：photo + video 混排，依後台拖拉順序 */
export const workGridQuery = defineQuery(`
  *[_type == "work" && published == true] | order(orderRank) {
    ${WORK_CARD_FIELDS}
  }
`);

/** 系列篩選頁：同 grid，但過濾 collection */
export const workGridByCollectionQuery = defineQuery(`
  *[_type == "work" && published == true && collection->slug.current == $slug]
    | order(orderRank) {
    ${WORK_CARD_FIELDS}
  }
`);

/** 作品內頁 */
export const workBySlugQuery = defineQuery(`
  *[_type == "work" && published == true && slug.current == $slug][0] {
    ${WORK_CARD_FIELDS},
    client,
    description,
    images[]{ ${IMAGE_FIELDS} },
    "videoAspectRatio": video.asset->data.aspect_ratio
  }
`);

export const workSlugsQuery = defineQuery(`
  *[_type == "work" && published == true && defined(slug.current)].slug.current
`);

export const collectionsQuery = defineQuery(`
  *[_type == "collection"] | order(title asc) {
    _id,
    title,
    "slug": slug.current,
    description
  }
`);

export const collectionBySlugQuery = defineQuery(`
  *[_type == "collection" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    description
  }
`);

export const collectionSlugsQuery = defineQuery(`
  *[_type == "collection" && defined(slug.current)].slug.current
`);

export const siteSettingsQuery = defineQuery(`
  *[_type == "siteSettings"][0] {
    siteTitle,
    aboutText,
    email,
    socialLinks[]{ platform, url },
    ogImage
  }
`);
