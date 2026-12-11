import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';
import { VeganIdeasPageRoutingModule } from './vegan-ideas-routing.module';
import { VeganIdeasPage } from './vegan-ideas.page';
import { SharedComponentsModule } from '../../components/shared-components.module';

@NgModule({
  imports: [CommonModule, IonicModule, VeganIdeasPageRoutingModule, SharedComponentsModule],
  declarations: [VeganIdeasPage],
})
export class VeganIdeasPageModule {}