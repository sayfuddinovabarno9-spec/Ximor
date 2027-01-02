// Four of these fit into one request: Vercel refuses anything above 4.5 MB.
const MAX_IMAGE_LENGTH = 1_000_000;

export function prepareForumImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('Unsupported image format'));
      image.onload = () => {
        // Large pictures are made smaller step by step until they fit.
        let src = '';
        for (const [maxDimension, quality] of [[1600, 0.82], [1600, 0.7], [1400, 0.65], [1100, 0.6], [800, 0.55]]) {
          const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
          const context = canvas.getContext('2d');
          context.fillStyle = '#fff';
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          src = canvas.toDataURL('image/jpeg', quality);
          if (src.length <= MAX_IMAGE_LENGTH) break;
        }

        resolve({
          id: `${file.name}-${file.lastModified}-${file.size}`,
          name: file.name,
          size: Math.round(src.length * 0.75),
          src,
        });
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function selectForumImageFiles(fileList, availableSlots = 4) {
  return Array.from(fileList || [])
    .filter((file) => file?.type?.startsWith('image/'))
    .slice(0, Math.max(0, availableSlots));
}

export async function prepareForumImages(fileList, availableSlots = 4) {
  const files = selectForumImageFiles(fileList, availableSlots);
  if (!files.length) return [];

  const results = await Promise.allSettled(files.map(prepareForumImage));
  return results
    .filter((result) => result.status === 'fulfilled')
    .map((result) => result.value);
}
