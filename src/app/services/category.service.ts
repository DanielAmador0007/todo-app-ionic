import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Category, DEFAULT_CATEGORY } from '../models/category.model';
import { MemoryService } from './memory.service';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private readonly STORAGE_KEY = 'categories';
  
  // BehaviorSubject para mantener el estado de las categorías
  private categoriesSubject = new BehaviorSubject<Category[]>([]);
  public categories$: Observable<Category[]> = this.categoriesSubject.asObservable();

  constructor(private memoryService: MemoryService) {
    this.loadCategories();
  }

  /**
   * Carga las categorías desde localStorage o caché
   */
  private loadCategories(): void {
    try {
      // Intentar cargar desde caché primero
      const cachedCategories = this.memoryService.get(this.STORAGE_KEY);
      if (cachedCategories) {
        this.categoriesSubject.next(cachedCategories);
        return;
      }

      // Cargar desde localStorage
      const storedCategories = localStorage.getItem(this.STORAGE_KEY);
      if (storedCategories) {
        const categories: Category[] = JSON.parse(storedCategories).map((cat: any) => ({
          ...cat,
          createdAt: new Date(cat.createdAt)
        }));
        this.categoriesSubject.next(categories);
        // Guardar en caché
        this.memoryService.set(this.STORAGE_KEY, categories);
      } else {
        // Si no hay categorías, crear algunas por defecto
        this.initializeDefaultCategories();
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      this.initializeDefaultCategories();
    }
  }

  /**
   * Inicializa categorías por defecto
   */
  private initializeDefaultCategories(): void {
    const defaultCategories: Category[] = [
      {
        id: this.generateId(),
        name: 'Trabajo',
        color: '#3880ff',
        icon: 'briefcase',
        createdAt: new Date()
      },
      {
        id: this.generateId(),
        name: 'Personal',
        color: '#10dc60',
        icon: 'person',
        createdAt: new Date()
      },
      {
        id: this.generateId(),
        name: 'Hogar',
        color: '#ffce00',
        icon: 'home',
        createdAt: new Date()
      },
      {
        id: this.generateId(),
        name: 'Compras',
        color: '#f04141',
        icon: 'cart',
        createdAt: new Date()
      }
    ];
    this.saveCategories(defaultCategories);
  }

  /**
   * Guarda las categorías en localStorage y caché
   */
  private saveCategories(categories: Category[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(categories));
      this.categoriesSubject.next(categories);
      // Actualizar caché
      this.memoryService.set(this.STORAGE_KEY, categories);
    } catch (error) {
      console.error('Error saving categories:', error);
    }
  }

  /**
   * Obtiene todas las categorías
   */
  getCategories(): Category[] {
    return this.categoriesSubject.value;
  }

  /**
   * Obtiene una categoría por ID
   */
  getCategoryById(id: string): Category | undefined {
    if (id === 'default') return DEFAULT_CATEGORY;
    return this.getCategories().find(cat => cat.id === id);
  }

  /**
   * Agrega una nueva categoría
   */
  addCategory(name: string, color: string, icon: string): void {
    if (!name || name.trim() === '') return;

    const newCategory: Category = {
      id: this.generateId(),
      name: name.trim(),
      color: color,
      icon: icon,
      createdAt: new Date()
    };

    const categories = [...this.getCategories(), newCategory];
    this.saveCategories(categories);
  }

  /**
   * Actualiza una categoría existente
   */
  updateCategory(id: string, updates: Partial<Category>): void {
    const categories = this.getCategories().map(cat =>
      cat.id === id ? { ...cat, ...updates } : cat
    );
    this.saveCategories(categories);
  }

  /**
   * Elimina una categoría
   */
  deleteCategory(id: string): void {
    const categories = this.getCategories().filter(cat => cat.id !== id);
    this.saveCategories(categories);
  }

  /**
   * Genera un ID único
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Verifica si una categoría está en uso
   */
  isCategoryInUse(categoryId: string): boolean {
    // Esta función será llamada desde el TaskService
    return false;
  }
}
