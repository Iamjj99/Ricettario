import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VeganIdeasPage } from './vegan-ideas.page';

const routes: Routes = [
  {
    path: '',
    component: VeganIdeasPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class VeganIdeasPageRoutingModule {}