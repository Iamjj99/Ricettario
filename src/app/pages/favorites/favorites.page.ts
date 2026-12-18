import { Component, OnDestroy, OnInit } from '@angular/core';
import { map, Observable, Subscription } from 'rxjs';
import { Recipe } from '../../models/recipe.model';
import { RecipeService } from '../../services/recipe.service';
import { ThemeService } from '../../services/theme.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
  standalone: false,
})
export class FavoritesPage implements OnInit, OnDestroy {
  isDark$: Observable<boolean> = this.themeService.isDark$;
  editingRecipeId: string | null = null;
  newTitle = '';
  newCategory = '';
  newPrepTime = 20;
  newIngredientsText = '';
  newStepsText = '';
  isAddModalOpen = false;

  recipes: Recipe[] = [];
  searchQuery = '';
  selectedRecipe: Recipe | null = null;

  favoriteRecipes$: Observable<Recipe[]> = this.recipeService.recipes$.pipe(
    map((recipes) => recipes.filter((r) => r.favorite))
  );

  private recipesSub?: Subscription;

  constructor(
    private recipeService: RecipeService,
    public themeService: ThemeService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.recipesSub = this.recipeService.recipes$.subscribe((recipes) => {
      this.recipes = recipes;
      if (this.selectedRecipe) {
        this.selectedRecipe = recipes.find((r) => r.id === this.selectedRecipe!.id) ?? null;
      }
    });
  }

  ngOnDestroy(): void {
    this.recipesSub?.unsubscribe();
  }

  toggleFavorite(id: string): void {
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

  deleteRecipe(event: Event, id: string): void {
    event.stopPropagation();
    this.recipeService.deleteRecipe(id);
    if (this.selectedRecipe?.id === id) {
      this.selectedRecipe = null;
    }
  }

  openFavoritesPage(): void {
    this.router.navigate(['/favorites']);
  }

  indietro(): void { this.router.navigate(['/home'])};

  closeAddModal(): void {
    this.isAddModalOpen = false;
    this.editingRecipeId = null;
    this.resetForm();
  }

  saveNewRecipe(): void {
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
          favorite: existing.favorite,
        });
      }
    } else {
      this.recipeService.addRecipe({
        ...baseData,
        favorite: false,
      });
    }

    this.closeAddModal();
  }

  private resetForm(): void {
    this.newTitle = '';
    this.newCategory = '';
    this.newPrepTime = 20;
    this.newIngredientsText = '';
    this.newStepsText = '';
  }
}