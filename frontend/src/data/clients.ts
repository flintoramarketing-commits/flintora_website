// The client wall. To complete a client: fill `about`, `work` and (optionally) `url` and `location`.
// Clients with an empty `work` list show their logo and a "story coming soon" note instead of
// project details. Logos live in public/images/clients/.

export type LogoSpec =
  | { kind: 'image'; src: string; bg?: string; pad?: string } // full logo artwork
  | { kind: 'mark'; src?: string; chip?: ChipKey; round?: boolean; word: string; sub?: string; font?: 'sans' | 'serif' | 'wide'; color?: string }
  | { kind: 'text'; word: string; sub?: string; color: string };

export type ChipKey = 'cricbook' | 'kongu' | 'cibi' | 'aadhi' | 'thirupathi' | 'visionaryx';

export interface Client {
  slug: string;
  name: string;
  industry: string;
  location?: string;
  about: string;
  work: string[];
  url?: string;
  logo: LogoSpec;
}

export const clients: Client[] = [
  {
    slug: 'vk-lithium',
    name: 'VK Lithium Power Solution',
    industry: 'Lithium batteries and power',
    about: '',
    work: [],
    logo: { kind: 'image', src: '/images/clients/vk-lithium.webp', pad: '14%' },
  },
  {
    slug: 'village-poultry',
    name: 'Village Poultry Farm',
    industry: 'Poultry farming',
    about: '',
    work: [],
    logo: { kind: 'image', src: '/images/clients/village-poultry.webp', pad: '10%' },
  },
  {
    slug: 'd-interiors',
    name: 'Interiors & furniture', // TODO: replace with the business name
    industry: 'Interiors and furniture',
    about: '',
    work: [],
    logo: { kind: 'image', src: '/images/clients/d-interiors.webp', pad: '12%' },
  },
];
