export const normalizeCategory = (category) =>
  category.trim().replace(/\s+/g, " ");

export const isDuplicateCategory = (categories, newCategory) =>
  categories.some(
    (category) =>
      category.toLowerCase() === newCategory.trim().toLowerCase()
  );