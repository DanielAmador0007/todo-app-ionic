import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'create-task',
    loadComponent: () => import('./pages/create-task/create-task.page').then((m) => m.CreateTaskPage),
  },
  {
    path: 'edit-task/:id',
    loadComponent: () => import('./pages/create-task/create-task.page').then((m) => m.CreateTaskPage),
  },
  {
    path: 'manage-categories',
    loadComponent: () => import('./pages/manage-categories/manage-categories.page').then((m) => m.ManageCategoriesPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];
