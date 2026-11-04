import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docsSidebar: [
    'overview',
    {
      type: 'category',
      label: 'Dashboard',
      link: {type: 'doc', id: 'dashboard/overview'},
      items: [
        'dashboard/overview',
        'dashboard/profile',
        'dashboard/members',
        'dashboard/access',
        'dashboard/roles-permissions',
        'dashboard/news',
        'dashboard/credits',
        'dashboard/streams-and-vods',
        'dashboard/author-space',
        'dashboard/api-keys',
      ],
    },
    {
      type: 'category',
      label: 'API',
      link: {type: 'doc', id: 'api/overview'},
      items: [
        'api/overview',
        'api/authentication',
        'api/api-keys',
        'api/public-keys',
        'api/webhooks',
        'api/errors',
        'api/reference',
      ],
    },
  ],
};

export default sidebars;
