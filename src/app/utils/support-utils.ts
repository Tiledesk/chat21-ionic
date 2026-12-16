export enum TYPE_URL {
  BLANK = 'blank',
  PARENT = 'parent',
  SELF = 'self'
}

export type InfoMenuItem = {
  key: string;
  label: string;
  icon: string;
  type: TYPE_URL;
  status: 'active' | 'inactive';
  src?: string;
};

/** Same options as dashboard sidebar support mat-menu */
export const INFO_MENU_ITEMS: InfoMenuItem[] = [
  { key: 'SUPPORT', label: 'Help', icon: 'help', type: TYPE_URL.SELF, status: 'active' },
  { key: 'FEEDBACK', label: 'Feedback', icon: 'lightbulb', type: TYPE_URL.BLANK, status: 'active', src: 'https://feedback.tiledesk.com/feedback' },
  { key: 'CHANGELOG', label: 'WhatsNew', icon: 'local_fire_department', type: TYPE_URL.BLANK, status: 'active', src: 'https://feedback.tiledesk.com/changelog' },
];
