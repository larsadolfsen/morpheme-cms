export const company = {
  noChanges: 'There are no changes to save',
  preview: 'Preview',
  brand: {
    notLoaded: (error: string) => `Couldn’t load the logo: ${error}`,
    notLoadedYet: 'The logo and favicon haven’t loaded yet. Wait a moment, or reload the page.',
    logo: 'Logo',
    logoHint: 'An SVG or a PNG with a transparent background looks best.',
    newLogo: 'Change logo',
    icon: 'Favicon',
    iconHint: 'The icon in the browser tab.',
    newIcon: 'Change favicon',
    svgUnreadable: 'The SVG file couldn’t be read',
    cannotOpen: 'The image couldn’t be opened. Use an SVG, PNG, JPEG, or WebP image.',
    notReady: 'The image couldn’t be prepared',
  },
  commit: {
    edit: (part: string) => `Editor: edit ${part}`,
    brand: (logo: boolean, icon: boolean) => `Editor: new ${[logo && 'logo', icon && 'favicon'].filter(Boolean).join(' and ')}`,
  },
};
