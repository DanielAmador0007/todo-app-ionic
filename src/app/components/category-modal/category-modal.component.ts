import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
  IonButton, IonIcon, IonList, IonItem, IonLabel, IonInput,
  IonCard, IonCardContent, ModalController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  close, add, trash, create, briefcase, person, home, cart,
  fitness, school, restaurant, airplane, heart, star,
  wifi, bulb, newspaper, musicalNotes, camera, rocket, checkmark
} from 'ionicons/icons';
import { CategoryService } from '../../services/category.service';
import { TaskService } from '../../services/task.service';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-category-modal',
  templateUrl: './category-modal.component.html',
  styleUrls: ['./category-modal.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
    IonButton, IonIcon, IonList, IonItem, IonLabel, IonInput,
    IonCard, IonCardContent
  ]
})
export class CategoryModalComponent implements OnInit {
  categories: Category[] = [];
  
  // Formulario para nueva categoría
  newCategoryName = '';
  selectedColor = '#3880ff';
  selectedIcon = 'star';
  
  // Modo edición
  editingCategory: Category | null = null;
  
  // Iconos disponibles
  availableIcons = [
    'briefcase', 'person', 'home', 'cart', 'fitness',
    'school', 'restaurant', 'airplane', 'heart', 'star',
    'wifi', 'bulb', 'newspaper', 'musical-notes', 'camera', 
    'rocket'
  ];
  
  // Colores disponibles
  availableColors = [
    { name: 'Azul', value: '#3880ff' },
    { name: 'Verde', value: '#10dc60' },
    { name: 'Amarillo', value: '#ffce00' },
    { name: 'Rojo', value: '#f04141' },
    { name: 'Morado', value: '#7044ff' },
    { name: 'Rosa', value: '#ee55a4' },
    { name: 'Naranja', value: '#ff6d00' },
    { name: 'Turquesa', value: '#00d8ff' }
  ];

  constructor(
    private modalCtrl: ModalController,
    private categoryService: CategoryService,
    private taskService: TaskService
  ) {
    // Registrar iconos
    addIcons({
      close, add, trash, create, briefcase, person, home, cart,
      fitness, school, restaurant, airplane, heart, star,
      wifi, bulb, newspaper, 'musical-notes': musicalNotes, camera, rocket, checkmark
    });
  }

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.categories$.subscribe(categories => {
      this.categories = categories;
    });
  }

  /**
   * Cierra el modal
   */
  dismiss() {
    this.modalCtrl.dismiss();
  }

  /**
   * Agrega una nueva categoría
   */
  addCategory() {
    if (this.newCategoryName.trim()) {
      this.categoryService.addCategory(
        this.newCategoryName,
        this.selectedColor,
        this.selectedIcon
      );
      this.resetForm();
    }
  }

  /**
   * Prepara una categoría para edición
   */
  editCategory(category: Category) {
    this.editingCategory = category;
    this.newCategoryName = category.name;
    this.selectedColor = category.color;
    this.selectedIcon = category.icon;
  }

  /**
   * Guarda los cambios de una categoría editada
   */
  saveEdit() {
    if (this.editingCategory && this.newCategoryName.trim()) {
      this.categoryService.updateCategory(this.editingCategory.id, {
        name: this.newCategoryName,
        color: this.selectedColor,
        icon: this.selectedIcon
      });
      this.cancelEdit();
    }
  }

  /**
   * Cancela la edición
   */
  cancelEdit() {
    this.editingCategory = null;
    this.resetForm();
  }

  /**
   * Elimina una categoría
   */
  deleteCategory(category: Category) {
    // Mover las tareas de esta categoría a "Sin categoría"
    this.taskService.updateTasksAfterCategoryDelete(category.id);
    this.categoryService.deleteCategory(category.id);
  }

  /**
   * Obtiene el número de tareas en una categoría
   */
  getTaskCount(categoryId: string): number {
    return this.taskService.getTaskCountByCategory(categoryId);
  }

  /**
   * Resetea el formulario
   */
  private resetForm() {
    this.newCategoryName = '';
    this.selectedColor = '#3880ff';
    this.selectedIcon = 'star';
  }

  /**
   * TrackBy function para categorías
   */
  trackByCategoryId(index: number, category: Category): string {
    return category.id;
  }

  /**
   * TrackBy function para iconos
   */
  trackByIcon(index: number, icon: string): string {
    return icon;
  }

  /**
   * TrackBy function para colores
   */
  trackByColor(index: number, color: { name: string; value: string }): string {
    return color.value;
  }
}
