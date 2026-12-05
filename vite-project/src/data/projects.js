// DUMMY CONTENT — replace with real info
export const projectCategories = ['Fiori Elements', 'Freestyle UI5', 'BTP / CAP']

const projects = [
  {
    id: 'po-approval',
    title: 'Purchase order approval',
    summary:
      'A freestyle UI5 inbox that lets managers review, compare and approve purchase orders on desktop or phone in a few taps.',
    tags: ['SAPUI5', 'OData V2', 'SAP Gateway'],
    category: 'Freestyle UI5',
    image: '/images/projects/po-approval.svg',
    imageAlt: 'Placeholder illustration of the purchase order approval app',
    links: { demo: '#', repo: '#' },
  },
  {
    id: 'maintenance-orders',
    title: 'Maintenance orders list report',
    summary:
      'A Fiori Elements list report and object page that gives planners one filterable view of open maintenance orders.',
    tags: ['Fiori Elements', 'CDS annotations', 'OData V4'],
    category: 'Fiori Elements',
    image: '/images/projects/maintenance-orders.svg',
    imageAlt: 'Placeholder illustration of the maintenance orders list report',
    links: { demo: '#', repo: '#' },
  },
  {
    id: 'leave-requests',
    title: 'Leave requests on BTP',
    summary:
      'A CAP service and Fiori Elements front end on SAP BTP for submitting and approving leave, with role-based access.',
    tags: ['CAP', 'SAP BTP', 'Fiori Elements', 'Node.js'],
    category: 'BTP / CAP',
    image: '/images/projects/leave-requests.svg',
    imageAlt: 'Placeholder illustration of the leave requests app',
    links: { demo: '#', repo: '#' },
  },
  {
    id: 'launchpad-rollout',
    title: 'Launchpad content and theming rollout',
    summary:
      'Role-based spaces, pages and a custom theme for the Fiori Launchpad, rolled out to more than a thousand users.',
    tags: ['Fiori Launchpad', 'UI Theme Designer'],
    category: 'Fiori Elements',
    image: '/images/projects/launchpad-rollout.svg',
    imageAlt: 'Placeholder illustration of the Fiori Launchpad rollout',
    links: { demo: '#', repo: '#' },
  },
  {
    id: 'sales-overview',
    title: 'Sales analytics overview page',
    summary:
      'An overview page with KPI cards and charts on OData V4 that gives sales leads a daily snapshot of pipeline and orders.',
    tags: ['Fiori Elements', 'OData V4', 'Analytics'],
    category: 'Fiori Elements',
    image: '/images/projects/sales-overview.svg',
    imageAlt: 'Placeholder illustration of the sales analytics overview page',
    links: { demo: '#', repo: '#' },
  },
]

export default projects
