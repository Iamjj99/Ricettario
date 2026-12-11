import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';
import { AppFooterComponent } from './app-footer/app-footer.component';

@NgModule({
  declarations: [AppFooterComponent],
  imports: [CommonModule, IonicModule],
  exports: [AppFooterComponent],
})
export class SharedComponentsModule {}