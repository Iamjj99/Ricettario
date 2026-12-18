import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { Observable, Subscription, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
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
export class VeganIdeasPage implements OnInit, OnDestroy {
  isDark$: Observable<boolean> = this.themeService.isDark$;

  get isDarkBackground(): boolean {
    return this.themeService.isDark;
  }

  private readonly fallbackIdeas: VeganIdea[] = [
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

  ideas: VeganIdea[] = [];
  ideaOfTheDay: VeganIdea | null = null;
  previewIdea: VeganIdea | null = null;
  isPreviewOpen = false;
  isSaving = false;

  private existingTitles = new Set<string>();
  private recipesSub?: Subscription;

  constructor(
    private http: HttpClient,
    private recipeService: RecipeService,
    public themeService: ThemeService,
    private router: Router,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef
  ) {}

  get otherIdeas(): VeganIdea[] {
    if (!this.ideaOfTheDay) {
      return this.ideas;
    }
    return this.ideas.filter((idea) => idea.id !== this.ideaOfTheDay!.id);
  }

  ngOnInit(): void {
    this.loadIdeas();

    const recipes$ = (this.recipeService as unknown as { recipes$?: Observable<Recipe[]> }).recipes$;
    if (recipes$) {
      this.recipesSub = recipes$.subscribe((recipes) => {
        this.existingTitles = new Set(
          (recipes ?? []).map((r) => this.normalizeTitle(r.title))
        );
        this.cdr.detectChanges();
      });
    }
  }

  ionViewWillEnter(): void {
    if (this.ideas.length === 0) {
      this.loadIdeas();
    } else {
      this.cdr.detectChanges();
    }
  }

  ngOnDestroy(): void {
    this.recipesSub?.unsubscribe();
  }

  private loadIdeas(): void {
    this.http
      .get<VeganIdea[]>('assets/vegan-ideas.json')
      .pipe(catchError(() => of(this.fallbackIdeas)))
      .subscribe((data) => {
        const list = data?.length ? data : this.fallbackIdeas;
        this.ideas = list;
        const dayIndex = this.getDayOfYearIndex() % list.length;
        this.ideaOfTheDay = list[dayIndex];
        this.cdr.detectChanges();
      });
  }

  openPreview(idea: VeganIdea): void {
    this.previewIdea = idea;
    this.isPreviewOpen = true;
  }

  closePreview(): void {
    this.isPreviewOpen = false;
    this.previewIdea = null;
  }

  isAlreadySaved(idea: VeganIdea): boolean {
    return this.existingTitles.has(this.normalizeTitle(idea.title));
  }

  async addIdeaToRecipes(idea: VeganIdea): Promise<void> {
    if (this.isSaving || this.isAlreadySaved(idea)) {
      return;
    }

    this.isSaving = true;
    try {
      const newRecipe: Omit<Recipe, 'id'> = {
        title: idea.title,
        category: idea.category,
        prepTimeMinutes: idea.prepTimeMinutes,
        ingredients: [...idea.ingredients],
        steps: [...idea.steps],
        favorite: false,
      };

      await this.recipeService.addRecipe(newRecipe);
      this.existingTitles.add(this.normalizeTitle(idea.title));
      this.closePreview();

      const toast = await this.toastCtrl.create({
        message: 'Idea aggiunta alle tue ricette!',
        duration: 2200,
        position: 'bottom',
        icon: 'checkmark-circle-outline',
        cssClass: 'toast-success-green',
      });
      await toast.present();
    } finally {
      this.isSaving = false;
      this.cdr.detectChanges();
    }
  }

  openFavoritesPage(): void {
    this.router.navigate(['/favorites']);
  }

  private getDayOfYearIndex(): number {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }

  private normalizeTitle(title: string): string {
    return title.trim().toLowerCase();
  }
}
