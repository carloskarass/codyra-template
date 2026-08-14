export interface MenuOption {
  id: string;
  icon: string;
  label: string;
  route?: string;
  children?: SubMenuOption[];
  order?: number;
  disabled?: boolean;
}

export interface SubMenuOption {
  id: string;
  label: string;
  route?: string;
  icon?: string;
  order?: number;
  disabled?: boolean;
}

export interface MenuSection {
  id: string;
  title?: string;
  options: MenuOption[];
  order?: number;
}

export interface NavigationStructure {
  sections: MenuSection[];
}

export const KAIROS_MENU_STRUCTURE: NavigationStructure = {
  sections: [
    {
      id: 'main-navigation',
      options: [
        {
          id: 'dashboard',
          icon: 'dashboard',
          label: 'Dashboard',
          route: '/dashboard',
          order: 1,
        },
        {
          id: 'demo',
          icon: 'palette',
          label: 'Componentes',
          route: '/demo',
          order: 2,
        },
        {
          id: 'items',
          icon: 'inventory_2',
          label: 'Ítems',
          route: '/items',
          order: 3,
        },
      ],
    },
  ],
};
