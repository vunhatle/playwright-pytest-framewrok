/**
 * Test data constants and fixtures
 */

export const TEST_USERS = {
  admin: {
    email: 'admin@example.com',
    password: 'Admin@123456',
    role: 'admin',
  },
  user: {
    email: 'user@example.com',
    password: 'User@123456',
    role: 'user',
  },
  guest: {
    email: 'guest@example.com',
    password: 'Guest@123456',
    role: 'guest',
  },
};

export const TEST_CREDENTIALS = {
  validEmail: 'test@example.com',
  validPassword: 'TestPassword@123',
  invalidEmail: 'invalid@example.com',
  invalidPassword: 'WrongPassword',
};

export const TIMEOUTS = {
  SHORT: 5000,
  MEDIUM: 10000,
  LONG: 30000,
  VERY_LONG: 60000,
};

export const SELECTORS = {
  // Common
  spinner: '.spinner, [role="progressbar"]',
  modal: '[role="dialog"]',
  alert: '[role="alert"]',
  toast: '.toast, [role="status"]',

  // Form
  input: 'input',
  textarea: 'textarea',
  button: 'button',
  checkbox: 'input[type="checkbox"]',
  radioButton: 'input[type="radio"]',
  select: 'select',

  // Table
  table: 'table',
  tableRow: 'tbody tr',
  tableCell: 'td',
  tableHeader: 'th',

  // Navigation
  header: 'header',
  footer: 'footer',
  sidebar: 'aside, nav',
  navLink: 'a[href]',

  // List
  listItem: 'li, [role="listitem"]',
  list: 'ul, ol, [role="list"]',
};

export const TEST_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  LOGOUT: '/api/auth/logout',
  PROFILE: '/api/user/profile',
  USERS: '/api/users',
  POSTS: '/api/posts',
  COMMENTS: '/api/comments',
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

export const WAIT_CONDITIONS = {
  ELEMENT_VISIBLE: 5000,
  ELEMENT_STABLE: 1000,
  ANIMATION_COMPLETE: 2000,
  PAGE_LOAD: 30000,
  API_RESPONSE: 10000,
};
