import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular/lazy';
import { Subscription } from 'rxjs';
import { Recipe } from '../models/recipe.model';
import { RecipeService } from '../services/recipe.service';
import { ThemeService } from '../services/theme.service';
import { ToastController } from '@ionic/angular';

export interface RecipeGroup {
  letter: string;
  items: Recipe[];
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit, OnDestroy {
  isAddModalOpen = false;
  editingRecipeId: string | null = null;
  newTitle = '';
  newCategory = '';
  newPrepTime = 20;
  newIngredientsText = '';
  newStepsText = '';
  

  recipes: Recipe[] = [];
  searchQuery = '';
  selectedRecipe: Recipe | null = null;

  private recipesSub?: Subscription;

  constructor(
    private recipeService: RecipeService,
    private router: Router,
    public themeService: ThemeService,
    private alertController: AlertController,
    private cdr: ChangeDetectorRef,
    private toastCtrl: ToastController
  ) {}

  get isDarkBackground(): boolean {
    return this.themeService.isDark;
  }

  toggleBackground(): void {
    this.themeService.toggleDark();
  }

  ngOnInit(): void {
    this.recipesSub = this.recipeService.recipes$.subscribe((items) => {
      this.recipes = items;
      if (this.selectedRecipe) {
        this.selectedRecipe = items.find((r) => r.id === this.selectedRecipe!.id) ?? null;
      }
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy(): void {
    this.recipesSub?.unsubscribe();
  }

  openAddModal(): void {
    this.editingRecipeId = null;
    this.resetForm();
    this.isAddModalOpen = true;
  }

  closeAddModal(): void {
    this.isAddModalOpen = false;
    this.editingRecipeId = null;
    this.resetForm();
  }

  async saveNewRecipe() {
    const isEditing = this.editingRecipeId !== null;
    const title = this.newTitle.trim();
    if (!title) {
      return;
    }

    const ingredients = this.newIngredientsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const steps = this.newStepsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const baseData = {
      title,
      category: this.newCategory.trim() || 'Generale',
      prepTimeMinutes: Number(this.newPrepTime) || 15,
      ingredients,
      steps,
    };

    if (this.editingRecipeId !== null) {
      const existing = this.recipes.find((r) => r.id === this.editingRecipeId);
      if (existing) {
        this.recipeService.updateRecipe({
          ...existing,
          ...baseData,
        });
      }
    } else {
      this.recipeService.addRecipe({
        ...baseData,
        favorite: false,
      });
    }

    this.closeAddModal();

    const toast = await this.toastCtrl.create({
    message: isEditing ? 'Ricetta aggiornata con successo!' : 'Nuova ricetta creata!',
    duration: 2200,
    position: 'top',
    icon: 'checkmark-circle-outline',
    cssClass: 'toast-success-green'
  });

  await toast.present();
  }

  get filteredRecipes(): Recipe[] {
    const term = this.searchQuery.trim().toLowerCase();
    if (!term) {
      return this.recipes;
    }
    return this.recipes.filter(
      (r) =>
        r.title.toLowerCase().includes(term) ||
        r.category.toLowerCase().includes(term) ||
        r.ingredients.some((ing) => ing.toLowerCase().includes(term))
    );
  }

  get groupedRecipes(): RecipeGroup[] {
    const sorted = [...this.filteredRecipes].sort((a, b) =>
      a.title.localeCompare(b.title, 'it', { sensitivity: 'base' })
    );

    const map = new Map<string, Recipe[]>();

    for (const recipe of sorted) {
      const firstChar = recipe.title.trim().charAt(0).toUpperCase();
      const letter = /[A-ZÀ-ÖØ-Þ]/.test(firstChar)
        ? firstChar.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        : '#';

      const bucket = map.get(letter) ?? [];
      bucket.push(recipe);
      map.set(letter, bucket);
    }

    return Array.from(map.entries()).map(([letter, items]) => ({
      letter,
      items,
    }));
  }

  trackById(_index: number, recipe: Recipe): string {
    return recipe.id;
  }

  trackByLetter(_index: number, group: RecipeGroup): string {
    return group.letter;
  }

  selectRecipe(recipe: Recipe): void {
    this.selectedRecipe = this.selectedRecipe?.id === recipe.id ? null : recipe;
  }

  toggleFavorite(event: Event, id: string): void {
    event.stopPropagation();
    this.recipeService.toggleFavorite(id);
  }

  openEditModal(event: Event, recipe: Recipe): void {
    event.stopPropagation();
    this.editingRecipeId = recipe.id;
    this.newTitle = recipe.title;
    this.newCategory = recipe.category;
    this.newPrepTime = recipe.prepTimeMinutes;
    this.newIngredientsText = recipe.ingredients.join('\n');
    this.newStepsText = recipe.steps.join('\n');
    this.isAddModalOpen = true;
  }

  async confirmDeleteRecipe(event: Event, recipe: Recipe): Promise<void> {
    event.stopPropagation();

    const alert = await this.alertController.create({
      header: 'Elimina ricetta',
      message: `Vuoi davvero eliminare "${recipe.title}"?`,
      buttons: [
        {
          text: 'Annulla',
          role: 'cancel',
        },
        {
          text: 'Elimina',
          role: 'destructive',
          handler: async () => {
            try {
              await this.recipeService.deleteRecipe(recipe.id);
              if (this.selectedRecipe?.id === recipe.id) {
                this.selectedRecipe = null;
              }
              this.cdr.detectChanges();
            } catch {
              // Errore già loggato in RecipeService
            }
          },
        },
      ],
    });

    await alert.present();
  }

  private resetForm(): void {
    this.newTitle = '';
    this.newCategory = '';
    this.newPrepTime = 20;
    this.newIngredientsText = '';
    this.newStepsText = '';
  }

  openFavoritesPage(): void {
    this.router.navigate(['/favorites']);
  }
}