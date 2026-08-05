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
    side: 'right',
    y: 0.5,
    lat: 33.57,
    lon: -7.59,
    place: 'Casablanca',
  },
  {
    id: 'skills',
    label: 'SOFTWARE SKILLS',
    hint: 'Languages, systems, platforms',
    to: '/skills',
    side: 'left',
    y: 0.76,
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
    y: 0.24,
    lat: 40.71,
    lon: -74.01,
    place: 'New York',
  },
  {
    id: 'hobbies',
    label: 'HOBBIES',
    hint: 'Travel, languages, bread, plants',
    to: '/hobbies',
    side: 'right',
    y: 0.76,
    lat: 10.82,
    lon: 106.63,
    place: 'Ho Chi Minh City',
  },
]
