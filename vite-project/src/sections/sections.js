import Hero from './Hero.jsx'
import About from './About.jsx'

// The sections rendered in <main>, in page order. Each id must equal the id of the
// section's root element and an id in src/data/navigation.js. Adding an entry here
// makes its nav link (or the Contact button) appear automatically.
export const sections = [
  { id: 'home', Component: Hero },
  { id: 'about', Component: About },
]
