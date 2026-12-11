import { Injectable, NgZone, inject } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
} from '@angular/fire/firestore';
import { BehaviorSubject, Observable } from 'rxjs';
import { Recipe } from '../models/recipe.model';

@Injectable({
  providedIn: 'root',
})
export class RecipeService {
  private readonly firestore = inject(Firestore);
  private readonly ngZone = inject(NgZone);
  private readonly recipesSubject = new BehaviorSubject<Recipe[]>([]);
  readonly recipes$: Observable<Recipe[]> = this.recipesSubject.asObservable();

  constructor() {
    const recipesCol = collection(this.firestore, 'recipes');
    (collectionData(recipesCol, { idField: 'id' }) as Observable<Recipe[]>).subscribe({
      next: (recipes) => {
        this.ngZone.run(() => {
          this.recipesSubject.next(recipes);
        });
      },
      error: (err) => console.error('Errore lettura ricette da Firestore:', err),
    });
  }

  getRecipes(): Recipe[] {
    return this.recipesSubject.getValue();
  }

  async addRecipe(recipe: Omit<Recipe, 'id'>): Promise<void> {
    const recipesCol = collection(this.firestore, 'recipes');
    const newDocRef = doc(recipesCol);
    const payload: Recipe = {
      ...recipe,
      id: newDocRef.id,
      updatedAt: Date.now(),
    };
    await setDoc(newDocRef, payload);
  }

  async updateRecipe(updatedRecipe: Recipe): Promise<void> {
    const docRef = doc(this.firestore, 'recipes', updatedRecipe.id);
    const { id, ...data } = updatedRecipe;
    await updateDoc(docRef, {
      ...data,
      updatedAt: Date.now(),
    });
  }

 async deleteRecipe(id: string): Promise<void> {
  try {
    const docRef = doc(this.firestore, 'recipes', id);
    await deleteDoc(docRef);
    this.ngZone.run(() => {
      const updated = this.recipesSubject.getValue().filter((r) => r.id !== id);
      this.recipesSubject.next(updated);
    });
  } catch (err) {
    console.error('Errore eliminazione ricetta:', err);
    throw err;
  }
}

  async toggleFavorite(id: string): Promise<void> {
    const current = this.recipesSubject.value.find((r) => r.id === id);
    if (!current) {
      return;
    }
    const docRef = doc(this.firestore, 'recipes', id);
    await updateDoc(docRef, {
      favorite: !current.favorite,
      updatedAt: Date.now(),
    });
  }
}