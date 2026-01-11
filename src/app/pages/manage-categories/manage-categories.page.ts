import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
  IonButton, IonIcon, IonList, IonItem, IonLabel, IonInput,
  IonCard, IonCardContent, IonGrid, IonRow, IonCol, IonFab,
  IonFabButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  arrowBack, add, trash, create, briefcase, person, home, cart,
  fitness, school, restaurant, airplane, heart, star,
  wifi, bulb, newspaper, musicalNotes, camera, rocket, checkmark
} from 'ionicons/icons';
import { CategoryService } from '../../services/category.service';
import { TaskService } from '../../services/task.service';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-manage-categories',
  templateUrl: './manage-categories.page.html',
  styleUrls: ['./manage-categories.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
    IonButton, IonIcon, IonList, IonItem, IonLabel, IonInput,
    IonCard, IonCardContent, IonGrid, IonRow, IonCol, IonFab, IonFabButton
  ]
})
export class ManageCategoriesPage implements OnInit {
  categories: Category[] = [];
  newCategoryName = '';
  selectedColor = '#7b2cbf';
  selectedIcon = 'star';
  editingCategory: Category | null = null;

  availableIcons = [
    'briefcase', 'person', 'home', 'cart', 'fitness',
    'school', 'restaurant', 'airplane', 'heart', 'star',
    'wifi', 'bulb', 'newspaper', 'musical-notes', 'camera',
    'rocket'
  ];

  availableColors = [
    { name: 'Royal Violet', value: '#7b2cbf' },
    { name: 'Lavender Purple', value: '#9d4edd' },
    { name: 'Mauve Magic', value: '#c77dff' },
    { name: 'Mauve', value: '#e0aaff' },
    { name: 'Indigo Velvet', value: '#5a189a' },
    { name: 'Indigo Ink', value: '#3c096c' },
    { name: 'Dark Amethyst', value: '#240046' },
    { name: 'Deep Amethyst', value: '#10002b' }
  ];

  constructor(
    private router: Router,
    private categoryService: CategoryService,
    private taskService: TaskService
  ) {
    addIcons({
      arrowBack, add, trash, create, briefcase, person, home, cart,
      fitness, school, restaurant, airplane, heart, star,
      wifi, bulb, newspaper, musicalNotes, camera, rocket, checkmark
    });
  }

  ngOnInit() {
    this.categoryService.categories$.subscribe(categories => {
      this.categories = categories;
    });
  }

  addCategory() {
    if (!this.newCategoryName.trim()) return;

    this.categoryService.addCategory(
      this.newCategoryName.trim(),
      this.selectedColor,
      this.selectedIcon
    );

    this.resetForm();
  }

  editCategory(category: Category) {
    this.editingCategory = category;
    this.newCategoryName = category.name;
    this.selectedColor = category.color;
    this.selectedIcon = category.icon;
  }

  saveEdit() {
    if (!this.editingCategory || !this.newCategoryName.trim()) return;

    this.categoryService.updateCategory(
      this.editingCategory.id,
      {
        name: this.newCategoryName.trim(),
        color: this.selectedColor,
        icon: this.selectedIcon
      }
    );

    this.cancelEdit();
  }

  cancelEdit() {
    this.editingCategory = null;
    this.resetForm();
  }

  deleteCategory(category: Category) {
    if (confirm(`¿Eliminar la categoría "${category.name}"? Las tareas asociadas pasarán a "Sin categoría".`)) {
      this.categoryService.deleteCategory(category.id);
    }
  }

  getTaskCount(categoryId: string): number {
    return this.taskService.getTaskCountByCategory(categoryId);
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  private resetForm() {
    this.newCategoryName = '';
    this.selectedColor = '#7b2cbf';
    this.selectedIcon = 'star';
  }
}
