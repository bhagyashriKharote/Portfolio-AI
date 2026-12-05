// DUMMY CONTENT — replace with real info
// Nav items in page order. `href` is always `#${id}`. Exactly one item has `cta: true`:
// it renders as the primary button at the right end of the bar instead of a text link.
// An item only appears once a section with the same id is registered in src/sections/sections.js.
export const navItems = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'contact', label: 'Contact', href: '#contact', cta: true },
]

export const navLabels = {
  primaryNav: 'Primary', // aria-label of the desktop <nav>
  menuNav: 'Menu', // aria-label of the <nav> inside the mobile panel
  skipLink: 'Skip to content',
  brandSuffix: 'home', // brand link name: `${profile.name}, ${brandSuffix}`
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  toDark: 'Switch to dark theme',
  toLight: 'Switch to light theme',
  headerSocials: 'Social profiles (header)',
  menuSocials: 'Social profiles (menu)',
  footerSocials: 'Social profiles (footer)',
  backToTop: 'Back to top',
  builtWith: 'Built with React & Tailwind',
}
