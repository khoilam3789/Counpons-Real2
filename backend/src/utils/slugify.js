import slugify from 'slugify';

export const generateUniqueSlug = async (Model, title, existingId = null) => {
  let slug = slugify(title, { lower: true, strict: true });
  
  const query = { slug };
  if (existingId) {
    query._id = { $ne: existingId };
  }
  
  let exists = await Model.findOne(query);
  let counter = 1;
  
  while (exists) {
    slug = `${slugify(title, { lower: true, strict: true })}-${counter}`;
    query.slug = slug;
    exists = await Model.findOne(query);
    counter++;
  }
  
  return slug;
};
