// Constrain attachment paths to the account, article, and generated photo identity.
// Only these relative references can be resolved or deleted by photoStorage.
export function validPhotoPath(userId: number, articleId: number, photoId: string, path: string): boolean {
  if (!Number.isSafeInteger(userId) || userId <= 0 || !Number.isSafeInteger(articleId) || articleId <= 0 || !/^[A-Za-z0-9_-]{10,64}$/.test(photoId)) return false;
  return ['jpg', 'png', 'webp'].some((ext) => path === `user-${userId}/article-${articleId}/${photoId}.${ext}`);
}
