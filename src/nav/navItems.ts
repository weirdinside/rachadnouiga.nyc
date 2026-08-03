export type NavItem = {
  id: string
  label: string
  hint: string
  to: string
  side: 'left' | 'right'
  /** vertical placement of the label as a fraction of viewport height */
  y: number
  /** anchor point on the globe, in real degrees */
  lat: number
  lon: number
  place: string
}

export const navItems: NavItem[] = [
  {
    id: 'experience',
    label: 'WORK EXPERIENCE',
    hint: 'Azure Compute, robotics, silicon',
    to: '/experience',
    side: 'left',
    y: 0.24,
    lat: 47.67,
    lon: -122.12,
    place: 'Redmond',
  },
  {
    id: 'education',
    label: 'EDUCATION',
    hint: 'Purdue, computer engineering',
    to: '/education',
    side: 'left',
    y: 0.5,
    lat: 40.42,
    lon: -86.91,
    place: 'West Lafayette',
  },
  {
    id: 'projects',
    label: 'PROJECTS',
    hint: 'Things built after hours',
    to: '/projects',
    side: 'left',
    y: 0.76,
    lat: 40.71,
    lon: -74.01,
    place: 'New York',
  },
  {
    id: 'skills',
    label: 'SOFTWARE SKILLS',
    hint: 'Languages, systems, platforms',
    to: '/skills',
    side: 'right',
    y: 0.24,
    lat: 32.72,
    lon: -117.16,
    place: 'San Diego',
  },
  {
    id: 'contact',
    label: 'CONTACT',
    hint: 'Email, phone, whereabouts',
    to: '/contact',
    side: 'right',
    y: 0.5,
    lat: 51.5,
    lon: -0.13,
    place: 'London',
  },
  {
    id: 'hobbies',
    label: 'HOBBIES',
    hint: 'Under construction',
    to: '/wip',
    side: 'right',
    y: 0.76,
    lat: 35.68,
    lon: 139.69,
    place: 'Tokyo',
  },
]
