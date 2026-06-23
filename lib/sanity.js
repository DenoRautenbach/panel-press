import { createClient } from 'next-sanity';

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'your_project_id',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  useCdn: false, // Set to false if you want to ensure fresh data always
});

export async function getAllProducts() {
  const query = `*[_type == "product"]{
    _id,
    title,
    slug,
    issueNumber,
    publisher,
    price,
    coverImages,
    description,
    stockCount,
    creators
  }`;
  return client.fetch(query);
}

export async function getProductBySlug(slug) {
  const query = `*[_type == "product" && slug.current == $slug][0]{
    _id,
    title,
    slug,
    issueNumber,
    publisher,
    price,
    coverImages,
    description,
    stockCount,
    creators
  }`;
  return client.fetch(query, { slug });
}
