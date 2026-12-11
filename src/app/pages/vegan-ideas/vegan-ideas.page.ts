import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Recipe } from '../../models/recipe.model';
import { RecipeService } from '../../services/recipe.service';
import { ThemeService } from '../../services/theme.service';

export interface VeganIdea {
  id: string;
  title: string;
  category: string;
  prepTimeMinutes: number;
  ingredients: string[];
  steps: string[];
}


@Component({
  selector: 'app-vegan-ideas',
  templateUrl: './vegan-ideas.page.html',
  styleUrls: ['./vegan-ideas.page.scss'],
  standalone: false,
})
export class VeganIdeasPage {
  isDark$: Observable<boolean> = this.themeService.isDark$;

  get isDarkBackground(): boolean {
  return this.themeService.isDark;
}

  readonly ideas: VeganIdea[] = [
    {
      id: 'ceci-limone',
      title: 'Ceci croccanti, avocado e limone',
      category: 'Vegana · Veloce',
      prepTimeMinutes: 12,
      ingredients: ['240g ceci cotti', '1 avocado', '1/2 limone', 'Olio EVO, sale, pepe'],
      steps: [
        'Rosola i ceci in padella con un filo d’olio e spezie per 6 minuti.',
        'Affetta l’avocado e componi il piatto con succo e scorza di limone.',
      ],
    },
    {
      id: 'tofu-curry',
      title: 'Tofu strapazzato al curry e spinaci',
      category: 'Vegana · Veloce',
      prepTimeMinutes: 15,
      ingredients: ['200g tofu naturale', '120g spinaci freschi', '1 cucchiaino curry dolce', 'Olio EVO'],
      steps: [
        'Sbriciola il tofu in padella con olio e curry per 5 minuti.',
        'Aggiungi gli spinaci e lascia appassire per 3-4 minuti.',
      ],
    },
    {
      id: 'hummus-verdure',
      title: 'Bowl con quinoa, hummus e verdure grigliate',
      category: 'Vegana · Bowl',
      prepTimeMinutes: 20,
      ingredients: ['120g quinoa cotta', '3 cucchiai hummus', 'Zucchine e pomodorini', 'Semi di sesamo'],
      steps: [
        'Unisci quinoa e verdure in una ciotola.',
        'Aggiungi l’hummus e completa con semi di sesamo.',
      ],
    },
  ];

  constructor(
    private recipeService: RecipeService,
    public themeService: ThemeService,
    private router: Router
  ) {}

  async addIdeaToRecipes(idea: VeganIdea): Promise<void> {
    const newRecipe: Omit<Recipe, 'id'> = {
      title: idea.title,
      category: idea.category,
      prepTimeMinutes: idea.prepTimeMinutes,
      ingredients: idea.ingredients,
      steps: idea.steps,
      favorite: false,
    };
    await this.recipeService.addRecipe(newRecipe);
  }

  openFavoritesPage(): void {
    this.router.navigate(['/favorites']);
  }
}