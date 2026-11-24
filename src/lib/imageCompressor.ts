/**
 * Utility to compress active base64 image strings in standard Web format.
 * Reduces raw base64 Data URLs down to mobile-friendly sizes before
 * cloud Firestore synchronized persistence, satisfying Firestore's 1MB limit.
 */
export function compressImage(
  base64Str: string,
  maxWidth = 800,
  maxHeight = 800,
  quality = 0.6
): Promise<string> {
  return new Promise((resolve) => {
    if (!base64Str || !base64Str.startsWith('data:image/')) {
      resolve(base64Str);
      return;
    }
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      // Maintain aspect ratio
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(base64Str);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      
      try {
        // Export to jpeg format for extreme compression efficiency
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      } catch (e) {
        console.warn("Canvas compression failed, returning original image:", e);
        resolve(base64Str);
      }
    };
    img.onerror = () => {
      resolve(base64Str);
    };
  });
}

/**
 * Recursively traverses any object or array and compresses any base64 image strings.
 * This ensures entire document structures fit within Firestore constraints automatically.
 */
export async function compressObjectImages(obj: any): Promise<any> {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj === 'string') {
    if (obj.startsWith('data:image/')) {
      // If it is already compressed/short (less than 50KB), bypass to save CPU
      if (obj.length < 50000) {
        return obj;
      }
      return await compressImage(obj);
    }
    return obj;
  }
  
  if (Array.isArray(obj)) {
    const compressedArray: any[] = [];
    for (const item of obj) {
      compressedArray.push(await compressObjectImages(item));
    }
    return compressedArray;
  }
  
  if (typeof obj === 'object') {
    const proto = Object.getPrototypeOf(obj);
    if (proto !== null && proto !== Object.prototype) {
      return obj; // Bypasses custom schemas like Date, File, Blob, or internal symbols
    }
    const compressedObj: any = {};
    for (const key of Object.keys(obj)) {
      compressedObj[key] = await compressObjectImages(obj[key]);
    }
    return compressedObj;
  }
  
  return obj;
}
