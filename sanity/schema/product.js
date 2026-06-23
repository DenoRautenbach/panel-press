export const product = {
  name: 'product',
  title: 'Comic Book',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'issueNumber',
      title: 'Issue Number',
      type: 'number',
    },
    {
      name: 'publisher',
      title: 'Publisher',
      type: 'string',
    },
    {
      name: 'price',
      title: 'Price (ZAR)',
      type: 'number',
      validation: (Rule) => Rule.required().min(0),
    },
    {
      name: 'coverImages',
      title: 'Cover Images',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true } }],
    },
    {
      name: 'description',
      title: 'Description',
      type: 'text',
    },
    {
      name: 'stockCount',
      title: 'Stock Count',
      type: 'number',
      validation: (Rule) => Rule.min(0),
    },
    {
      name: 'creators',
      title: 'Creators',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Writers, Artists, etc.',
    },
  ],
};
