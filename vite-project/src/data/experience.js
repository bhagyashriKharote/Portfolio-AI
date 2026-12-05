// DUMMY CONTENT — replace with real info
// Newest first. Dates are ISO YYYY-MM; `end: null` marks the current role.
const experience = [
  {
    id: 'northwind-fiori-lead',
    company: 'Northwind Consulting Group',
    role: 'Senior Fiori Consultant',
    location: 'Remote',
    start: '2022-03',
    end: null,
    summary:
      'Lead the Fiori workstream on S/4HANA programmes, from UX workshops with business users to go-live of custom and standard apps.',
    highlights: [
      'Cut purchase order approval time by about half with a focused freestyle UI5 inbox.',
      'Set up a shared UI5 component library and code review checklist used across four project teams.',
      'Coached six developers on Fiori Elements annotations and OData V4.',
    ],
    tech: ['SAPUI5', 'Fiori Elements', 'CAP', 'SAP BTP', 'OData V4'],
  },
  {
    id: 'bluepeak-fiori-consultant',
    company: 'Bluepeak Digital',
    role: 'Fiori Consultant',
    location: 'Hybrid',
    start: '2020-01',
    end: '2022-02',
    summary:
      'Delivered Fiori Launchpad content, theming and list report apps for plant maintenance and procurement teams.',
    highlights: [
      'Rolled out role-based Launchpad spaces and pages for around 1,200 users.',
      'Built Fiori Elements list reports for maintenance orders on top of CDS views.',
    ],
    tech: ['Fiori Elements', 'Fiori Launchpad', 'SAP Gateway', 'OData V2'],
  },
  {
    id: 'helix-ui5-developer',
    company: 'Helix Enterprise Solutions',
    role: 'UI5 Developer',
    location: 'On-site',
    start: '2018-01',
    end: '2019-12',
    summary:
      'Built and maintained freestyle SAPUI5 apps for finance and HR, working closely with ABAP back-end developers.',
    highlights: [
      'Migrated five legacy Web Dynpro screens to responsive SAPUI5 apps.',
      'Introduced OPA5 integration tests for the team’s most-used apps.',
    ],
    tech: ['SAPUI5', 'JavaScript', 'SAP Gateway'],
  },
]

export default experience
