export interface CountryData {
  name: string;
  code: string;
  minLength: number; // Total length including country code
  maxLength: number; // Total length including country code
  flagPath: string; // Path to flag SVG in public/icons/flags/
}

export const COUNTRY_DATA: CountryData[] = [
  { name: 'India', code: '+91', minLength: 12, maxLength: 12, flagPath: '/icons/flags/in.svg' },
  { name: 'Indonesia', code: '+62', minLength: 11, maxLength: 14, flagPath: '/icons/flags/id.svg' },
  { name: 'Philippines', code: '+63', minLength: 12, maxLength: 12, flagPath: '/icons/flags/ph.svg' },
  { name: 'Sri Lanka', code: '+94', minLength: 11, maxLength: 11, flagPath: '/icons/flags/lk.svg' },
  { name: 'Malaysia', code: '+60', minLength: 12, maxLength: 13, flagPath: '/icons/flags/my.svg' },
  { name: 'Bangladesh', code: '+880', minLength: 13, maxLength: 13, flagPath: '/icons/flags/bd.svg' },
  { name: 'Nepal', code: '+977', minLength: 13, maxLength: 13, flagPath: '/icons/flags/np.svg' },
  { name: 'Bhutan', code: '+975', minLength: 11, maxLength: 11, flagPath: '/icons/flags/bt.svg' },
  { name: 'Maldives', code: '+960', minLength: 10, maxLength: 10, flagPath: '/icons/flags/mv.svg' },
];

export const DEFAULT_COUNTRY = COUNTRY_DATA[0]; // India
