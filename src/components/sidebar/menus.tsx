
import { useMemo } from 'react'
import type { IconType } from 'react-icons'
import { CiViewTable, CiDatabase, CiSettings } from 'react-icons/ci'
import { GrTransaction } from "react-icons/gr"

export type TChildMenu = {
  id: string
  label: string
  path?: string
  badge?: number | null
  permission?: string
  children?: TChildMenu[]
}

export type TMenu = TChildMenu & {
  icon?: IconType
}

export const useListMenu = (): TMenu[] => {
  return useMemo(() => [
    {
      id: 'dashboard',
      label: 'Dashboard',
      path: '/dashboard',
      icon: CiViewTable,
    },
    {
      id: 'master',
      label: 'Master',
      icon: CiDatabase,
      children: [
        // {
        //   id: 'region-management',
        //   label: 'Region Management',
        //   children: [
        //     {
        //       id: 'country-management',
        //       label: 'Country',
        //       path: "/master/region-management/country",
        //       permission: 'country.index'
        //     },
        //     {
        //       id: 'province-management',
        //       label: 'Province',
        //       path: "/master/region-management/province",
        //       permission: 'province.index'
        //     },
        //     {
        //       id: 'city-management',
        //       label: 'City',
        //       path: "/master/region-management/city",
        //       permission: 'city.index'
        //     },
        //     {
        //       id: 'district-management',
        //       label: 'District',
        //       path: "/master/region-management/district",
        //       permission: 'district.index'
        //     },
        //     {
        //       id: 'village-management',
        //       label: 'Village',
        //       path: "/master/region-management/village",
        //       permission: 'village.index'
        //     },
        //     {
        //       id: 'zipcode-management',
        //       label: 'ZipCode',
        //       path: "/master/region-management/zipcode",
        //       permission: 'zipcode.index'
        //     }
        //   ]
        // }
        {
          id: 'access-management',
          label: 'Access Management',
          children: [
            {
              id: 'permission-management',
              label: 'Permission',
              path: "/master/access-management/permission",
              permission: 'permission.index'
            },
            {
              id: 'feature-management',
              label: 'Feature',
              path: "/master/access-management/feature",
              permission: 'feature.index'
            },
            {
              id: 'role-management',
              label: 'Role',
              path: "/master/access-management/role",
              permission: 'role.index'
            },
            {
              id: 'role-permission-management',
              label: 'Role Permission',
              path: "/master/access-management/role-permission",
              permission: 'rolepermission.index'
            }
          ]
        },
        {
          id: 'menu-management',
          label: 'Menu Management',
          children: [
            {
              id: 'menu-category',
              label: 'Menu Category',
              path: '/master/menu-management/menu-category',
              permission: 'menucategory.index'
            },
            {
              id: 'menu-meta',
              label: 'Menu Meta',
              path: '/master/menu-management/menu-meta',
              permission: 'menumeta.index'
            },
            {
              id: 'menu-option',
              label: 'Menu Meta Options',
              path: '/master/menu-management/menu-meta-option',
              permission: 'menumetaoption.index'
            },
            {
              id: 'menu',
              label: 'Menu',
              path: '/master/menu-management/menu',
              permission: 'menu.index'
            },
            {
              id: 'menu-assignment',
              label: 'Menu Configuration',
              path: '/master/menu-management/menu-configuration',
              permission: 'menuconfiguration.index'
            }
          ]
        }
      ]
    },
    {
      id: 'transaksi',
      label: 'Transaksi',
      icon: GrTransaction,
      children: [
        {
          id: 'orderItem',
          label: 'Order Item',
          // path: '',
          // permission: 'orderitem.index'
        },
        {
          id: 'orderTransaction',
          label: 'Order Payment',
          // path: '',
          // permission: 'order.index'
        },
        {
          id: 'orderCall',
          label: 'Waiter Call',
          // path: '',
          // permission: 'call.index'
        }
      ]
    },
    {
      id: 'setting',
      label: 'General Setting',
      icon: CiSettings,
      children: []
    }
    // {
    //   id: 'menu-level',
    //   label: 'Menu Level',
    //   icon: CiBoxes,
    //   children: [
    //     {
    //       id: 'menu-level-1',
    //       label: 'Level 1',
    //       path: '/menu-level/level-1',
    //       children: [
    //         {
    //           id: 'menu-level-1-1-a',
    //           label: 'Level 2',
    //           path: '/menu-level/level-2',
    //           permission: 'permission.read',
    //         },
    //         {
    //           id: 'menu-level-1-1-b',
    //           label: 'Level 2',
    //           path: '/menu-level/level-2',
    //           children: [
    //             {
    //               id: 'menu-level-1-1-1-a',
    //               label: 'Level 3',
    //               path: '/menu-level/level-3',
    //               permission: 'permission.read',
    //             },
    //             {
    //               id: 'menu-level-1-1-1-b',
    //               label: 'Level 3',
    //               permission: 'permission.read',
    //               children: [
    //                 {
    //                   id: 'menu-level-1-1-1-1',
    //                   label: 'Level 4',
    //                   path: '/test',
    //                   permission: 'permission.read',
    //                   badge: 1,
    //                 },
    //               ],
    //             },
    //           ],
    //         },
    //       ],
    //     },
    //     {
    //       id: 'menu-level-2',
    //       label: 'Permission',
    //       path: '/menu-level/level-1',
    //       permission: 'permission.read',
    //       badge: 2,
    //     },
    //   ],
    // },
  ], [])
}
