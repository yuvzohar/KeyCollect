// SVG Vector User Icon for default user profiles
export const DEFAULT_MALE_AVATAR = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <rect width="120" height="120" rx="60" fill="#131b14"/>
  <circle cx="60" cy="60" r="57" stroke="#2ece72" stroke-width="2" fill="none" opacity="0.6"/>
  <!-- User Silhouette Icon -->
  <circle cx="60" cy="46" r="18" fill="#2ece72"/>
  <path d="M28,98 C28,78 42,70 60,70 C78,70 92,78 92,98 Z" fill="#2ece72"/>
</svg>
`)}`;

export const DEFAULT_FEMALE_AVATAR = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <rect width="120" height="120" rx="60" fill="#131b14"/>
  <circle cx="60" cy="60" r="57" stroke="#2ece72" stroke-width="2" fill="none" opacity="0.6"/>
  <!-- User Silhouette Icon -->
  <circle cx="60" cy="46" r="18" fill="#2ece72"/>
  <path d="M28,98 C28,78 42,70 60,70 C78,70 92,78 92,98 Z" fill="#2ece72"/>
</svg>
`)}`;

export const DEFAULT_USER_ICON = DEFAULT_MALE_AVATAR;

export function detectGenderFromName(name: string): 'male' | 'female' | 'neutral' {
  if (!name) return 'neutral';
  return 'neutral';
}

export function getDefaultAvatarIcon(name?: string, image?: string): string {
  // If user explicitly uploaded a custom image or has a valid photo URL, keep it!
  if (
    image && 
    typeof image === 'string' &&
    image.trim() !== '' &&
    !image.includes('pravatar') && 
    !image.includes('via.placeholder') &&
    (image.startsWith('data:') || image.startsWith('http://') || image.startsWith('https://') || image.startsWith('blob:'))
  ) {
    return image;
  }
  
  return DEFAULT_USER_ICON;
}
