import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'home',
    loadChildren: () => import('./home/home.module').then( m => m.HomePageModule)
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'favorites',
    loadChildren: () => import('./pages/favorites/favorites.module').then( m => m.FavoritesPageModule)
  },
  {
    path: 'vegan-ideas',
    loadChildren: () => import('./pages/vegan-ideas/vegan-ideas.module').then( m => m.VeganIdeasPageModule)
  },
  {
  path: 'vegan-ideas',
  loadChildren: () =>
    import('./pages/vegan-ideas/vegan-ideas.module').then((m) => m.VeganIdeasPageModule),
},
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
