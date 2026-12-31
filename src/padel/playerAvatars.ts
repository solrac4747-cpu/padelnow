export interface PlayerAvatarManifestEntry {
  slug: string;
  name: string;
  category: 'Men' | 'Women';
  country: string;
  accentColor: string;
  targetPath: string;
  resolvedPath: string | null;
  status: 'generated' | 'fallback_vector';
  stylePreset: string;
  visualTraits: string;
}

/**
 * Local AI sports comic-book caricature portraits generated without brand logos,
 * sponsor marks, third-party CDN links, or real athlete photographs.
 */
export const GENERATED_PLAYER_CARICATURES: Record<string, string> = {
  tapia: '/src/assets/images/caricature_tapia_1798735394943.jpg',
  coello: '/src/assets/images/caricature_coello_1798735393430.jpg',
  galan: '/src/assets/images/caricature_galan_1798735393827.jpg',
  chingotto: '/src/assets/images/caricature_chingotto_1798735393785.jpg',
  sanchez: '/src/assets/images/caricature_sanchez_1798735394910.jpg',
  josemaria: '/src/assets/images/caricature_josemaria_1798735396132.jpg',
  triay: '/src/assets/images/caricature_triay_1798736332225.jpg',
  fernandez: '/src/assets/images/caricature_fernandez_1798736333376.jpg',
  lebron: '/src/assets/images/caricature_lebron_1798736334187.jpg',
  stupaczuk: '/src/assets/images/caricature_stupaczuk_1798736333991.jpg',
  bgonzalez: '/src/assets/images/caricature_bgonzalez_1798736334355.jpg',
  navarro: '/src/assets/images/caricature_navarro_1798736335073.jpg',
};

/**
 * Resolves a player's local stylized caricature URL if available; returns undefined
 * otherwise so PlayerAvatarCircle renders the vector initials medallion cleanly
 * without firing 404 requests or falling back to external photo CDNs.
 */
export function resolvePlayerAvatarUrl(slug: string): string | undefined {
  return GENERATED_PLAYER_CARICATURES[slug];
}

export const PLAYER_AVATAR_STYLE_PRESET =
  'Circular sports comic-book caricature portrait, deep #090B10 obsidian arena backdrop, electric neon rim lighting, plain unbranded sportswear, zero watermarks or sponsor logos';

export const PLAYER_AVATAR_TRAITS: Record<string, string> = {
  tapia: 'Mid-20s male, tousled curly dark brown hair, wide confident grin, black sleeveless top with neon lime trim',
  coello: 'Early-20s tall male, neat short dark brown hair, light athletic beard stubble, slate-black polo with lime collar',
  galan: 'Late-20s male, chiseled jawline, short swept dark brown hair, intense gaze, charcoal jersey with sky-blue trim',
  chingotto: 'Late-20s compact male, wavy dark hair, bright energetic smile, dark navy jersey with sky-blue trim',
  sanchez: 'Late-20s female, blonde high athletic ponytail, calm composed smile, deep emerald sleeveless top with mint trim',
  josemaria: 'Late-20s female, sleek dark brown ponytail, thin black athletic headband, fierce cheerful grin, black-emerald jersey',
  triay: 'Early-30s female, sleek high dark ponytail, athletic intensity, obsidian top with warm amber trim',
  fernandez: 'Late-teens/early-20s female, dark brown ponytail, bright focused eyes, dark top with golden-amber trim',
  lebron: 'Late-20s male, sharp features, short wavy brown hair, light stubble, fierce athletic grin, obsidian top with orange rim',
  stupaczuk: 'Late-20s male, blonde/light-brown hair with dark headband, energetic expression, black jersey with orange trim',
  yanguas: 'Early-20s tall male, dark short curls, confident smirk, dark athletic top with indigo trim',
  nieto: 'Mid-20s male, neat short dark hair, light beard, calm focused smile, charcoal jersey with indigo trim',
  brea: 'Mid-20s female, dark brown ponytail, expressive smile, matte black top with teal-emerald trim',
  bgonzalez: 'Early-20s female, long wavy brown ponytail, bright athletic smile, dark top with teal trim',
  ortega: 'Late-20s female, chestnut high ponytail, composed smile, obsidian athletic top with magenta-pink trim',
  araujo: 'Late-20s female, dark hair tied back, fierce determined expression, black jersey with rose-pink trim',
  dinenno: 'Late-20s male, short brown hair, calm friendly smile, dark slate top with cyan trim',
  navarro: 'Mid-30s male, expressive charismatic grin, styled dark hair, light stubble, black jersey with electric blue trim',
  sanz: 'Early-20s male, tousled dark brown hair, dynamic expression, dark top with violet-neon trim',
  mgonzalez: 'Late-20s male, short dark hair, light beard, energetic grin, charcoal top with purple trim',
  guerrero: 'Early-20s male, sharp fade haircut, intense focus, obsidian jersey with indigo trim',
  augsburger: 'Early-20s tall male, tousled light-brown hair, powerful expression, dark top with bright orange trim',
  arce: 'Late-20s male, short dark hair, trimmed beard, confident smile, dark jersey with sky-blue trim',
  tello: 'Late-20s male, tall athletic build, short dark hair, bright grin, dark top with electric blue trim',
  alfonso: 'Late-20s male, curly dark hair, competitive look, charcoal top with cyan trim',
  libaak: 'Early-20s male, dark tousled hair, youthful athletic smile, matte black jersey with violet trim',
  alonso: 'Early-20s female, sleek dark ponytail, focused expression, obsidian top with pink trim',
  guinart: 'Mid-20s female, brown hair ponytail, bright determined smile, dark jersey with rose trim',
  salazar: 'Veteran female, blonde/light-brown sleek ponytail, poised champion grin, black top with gold trim',
  icardo: 'Late-20s female, chestnut ponytail, steady tactical gaze, dark top with teal trim',
  jensen: 'Early-20s female, wavy light-brown ponytail, composed confident smile, dark top with cyan trim',
  ustero: 'Late-teens female, dark wavy ponytail, fearless energetic expression, obsidian top with emerald trim',
  calvo: 'Late-teens female, bright athletic ponytail, sharp competitive smile, dark jersey with amber trim',
  osoro: 'Late-20s female, dark hair tied back with headband, fierce Viking warrior grin, dark top with violet trim',
  virseda: 'Early-30s female, blonde ponytail, focused smile, matte black top with purple trim',
  bergamini: 'Late-20s male, short dark hair, tidy beard, warm tactical smile, black top with emerald-green trim',
  leal: 'Early-20s male, short fade brown hair, energetic smile, dark jersey with electric blue trim',
  esbri: 'Mid-20s male, curly dark hair, competitive grin, charcoal top with indigo trim',
  bautista: 'Mid-20s male, neat dark hair, light beard, sharp smile, black jersey with sky-blue trim',
  jofre: 'Mid-20s male, short dark hair, athletic jawline, focused gaze, obsidian top with emerald trim',
  campagnolo: 'Late-20s male, short dark hair, trimmed beard, energetic grin, black jersey with bright green trim',
  ealonso: 'Mid-20s male, wavy brown hair, expressive grin, dark slate top with cobalt trim',
  garrido: 'Mid-20s male, dark styled hair, light stubble, fierce fiery look, matte black jersey with crimson trim',
  aruiz: 'Early-30s male, sleek dark hair, neat beard, poised athletic smile, dark top with teal trim',
  sanyo: 'Veteran male, short salt-and-pepper hair, trimmed beard, mastermind smirk, obsidian jersey with royal blue trim',
  arroyo: 'Mid-20s male, short brown hair, dynamic competitive expression, dark top with amber trim',
  aguirre: 'Late-20s male, tousled dark hair, charismatic beard and grin, matte black top with sky-blue trim',
  caldera: 'Mid-20s female, brown ponytail, bright composed smile, dark top with pink trim',
  eugenio: 'Early-20s female, dark brown ponytail, fierce athletic smile, charcoal top with rose trim',
  nrodriguez: 'Late-20s female, blonde ponytail, calm confident look, dark top with magenta trim',
  goenaga: 'Early-20s female, light-brown ponytail, agile determined smile, obsidian top with violet trim',
  velasco: 'Early-20s female, dark ponytail, sharp bright grin, dark jersey with teal trim',
  iglesias: 'Early-30s female, dark brown ponytail, intense focus, matte black top with orange trim',
  rufo: 'Mid-20s female, chestnut ponytail, warm athletic grin, dark top with cyan trim',
  llaguno: 'Veteran female, short cropped hair / athletic band, wise composed smile, dark top with indigo trim',
  orsi: 'Early-30s female, dark brown ponytail, determined expressive smile, obsidian top with emerald trim',
  castello: 'Late-20s female, wavy brown ponytail, fierce athletic grin, dark top with crimson trim',
  sainz: 'Veteran female, dark ponytail, calm confident smile, matte black top with gold-amber trim',
  riera: 'Early-30s female, dark brown ponytail, composed competitive smile, dark jersey with sky-blue trim',
  collombon: 'Early-30s female, blonde ponytail, warm athletic grin, obsidian top with cobalt blue trim',
};
