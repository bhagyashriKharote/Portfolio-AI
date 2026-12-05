// DUMMY CONTENT — replace with real info
const about = {
  heading: {
    eyebrow: 'About', // TODO(user)
    title: 'Turning SAP processes into apps people enjoy', // TODO(user)
    // intro is optional; About does not use one (the bio follows directly).
  },
  bio: [
    'I started in SAP as an ABAP developer and moved to the front end after watching purchasing and maintenance teams lose hours in dense GUI transactions. Since then I have built SAPUI5 and Fiori apps for procurement, plant maintenance and finance.', // TODO(user)
    'I work closely with business users and backend teams: short workshops to understand the process, clickable prototypes early, and OData services shaped around what each screen actually needs.', // TODO(user)
    'I care about apps that load fast, work with a keyboard and a screen reader, and stay easy to maintain after the project team has moved on.', // TODO(user)
  ],
  currently: 'Currently migrating a freestyle UI5 app to Fiori Elements V4 on CAP.', // TODO(user) — set to '' to hide the line
  stats: [
    { id: 'years', label: 'Years of experience', source: 'yearsOfExperience', suffix: '+' },
    { id: 'apps', label: 'Fiori apps delivered', value: '40+' }, // TODO(user)
    { id: 'location', label: 'Based in', source: 'location', kind: 'text' },
  ],
  focusAreas: ['SAPUI5', 'Fiori Elements', 'SAP BTP', 'CAP', 'OData'], // TODO(user)
  labels: {
    facts: 'At a glance', // visually hidden h3 above the tiles
    focus: 'Focus areas', // visible h3 above the chips, and the list's name
  },
}

export default about
