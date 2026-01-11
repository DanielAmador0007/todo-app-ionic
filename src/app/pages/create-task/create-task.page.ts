import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
  IonButton, IonIcon, IonItem, IonLabel, IonInput, IonTextarea,
  IonDatetime, IonSelect, IonSelectOption, IonCard, IonCardContent,
  IonChip, IonFab, IonFabButton, IonActionSheet, IonGrid, IonRow, IonCol, IonBadge, IonCheckbox
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  arrowBack, camera, images, close, checkmark,
  briefcase, person, home, cart, fitness,
  school, restaurant, airplane, heart, star,
  wifi, bulb, newspaper, musicalNotes, rocket
} from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { TaskService } from '../../services/task.service';
import { CategoryService } from '../../services/category.service';
import { FirebaseConfigService } from '../../services/firebase-config.service';
import { Task } from '../../models/task.model';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-create-task',
  templateUrl: './create-task.page.html',
  styleUrls: ['./create-task.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
    IonButton, IonIcon, IonItem, IonLabel, IonInput, IonTextarea,
    IonDatetime, IonSelect, IonSelectOption, IonCard, IonCardContent,
    IonChip, IonFab, IonFabButton, IonActionSheet, IonGrid, IonRow, IonCol, IonBadge, IonCheckbox
  ]
})
export class CreateTaskPage implements OnInit {
  title = '';
  description = '';
  categoryId = 'default';
  date = new Date().toISOString();
  minDate = (() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today.toISOString();
  })(); // Permite seleccionar desde el inicio del día actual
  images: string[] = [];
  categories: Category[] = [];
  categoriesEnabled = true;
  hasTime = false;
  reminderEnabled = false;
  
  isEditing = false;
  taskId: string | null = null;
  showActionSheet = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private taskService: TaskService,
    private categoryService: CategoryService,
    private firebaseConfig: FirebaseConfigService
  ) {
    addIcons({ 
      arrowBack, camera, images, close, checkmark,
      briefcase, person, home, cart, fitness,
      school, restaurant, airplane, heart, star,
      wifi, bulb, newspaper, 'musical-notes': musicalNotes, rocket
    });
  }

  async ngOnInit() {
    // Inicializar Firebase
    await this.firebaseConfig.ensureInitialized();
    this.categoriesEnabled = this.firebaseConfig.isCategoriesEnabled();

    // Cargar categorías
    this.categoryService.categories$.subscribe(categories => {
      this.categories = categories;
    });

    // Verificar si viene una fecha preseleccionada
    const preselectedDate = this.route.snapshot.queryParamMap.get('date');
    if (preselectedDate) {
      this.date = preselectedDate;
    }

    // Verificar si estamos editando
    this.taskId = this.route.snapshot.paramMap.get('id');
    if (this.taskId) {
      this.isEditing = true;
      this.loadTask(this.taskId);
    }
  }

  loadTask(id: string) {
    const task = this.taskService.getTaskById(id);
    if (task) {
      this.title = task.title;
      this.description = task.description || '';
      this.categoryId = task.categoryId;
      this.date = task.date.toISOString();
      this.images = task.images || [];
    }
  }

  async takePhoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 60,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
        width: 1200,
        height: 1200
      });
      if (image.dataUrl) {
        this.images.push(image.dataUrl);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      alert('Error al tomar la foto. Por favor intenta nuevamente.');
    }
  }

  async selectFromGallery() {
    try {
      const image = await Camera.getPhoto({
        quality: 60,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos,
        width: 1200,
        height: 1200
      });
      if (image.dataUrl) {
        this.images.push(image.dataUrl);
      }
    } catch (error) {
      console.error('Error selecting photo:', error);
      alert('Error al seleccionar la foto. Por favor intenta nuevamente.');
    }
  }

  removeImage(index: number) {
    this.images.splice(index, 1);
  }

  saveTask() {
    if (!this.title.trim()) {
      alert('Por favor ingresa un título para la tarea.');
      return;
    }

    // Limitar número de imágenes para evitar exceder localStorage
    if (this.images.length > 5) {
      alert('Máximo 5 imágenes por tarea. Por favor elimina algunas.');
      return;
    }

    const taskDate = new Date(this.date);

    console.log('💾 Guardando tarea:', {
      title: this.title,
      date: this.date,
      taskDate: taskDate.toISOString(),
      hasTime: this.hasTime,
      reminderEnabled: this.reminderEnabled,
      dateString: taskDate.toLocaleString()
    });

    try {
      if (this.isEditing && this.taskId) {
        this.taskService.updateTask(this.taskId, {
          title: this.title,
          description: this.description,
          categoryId: this.categoryId,
          date: taskDate,
          images: this.images,
          hasTime: this.hasTime,
          reminderEnabled: this.reminderEnabled
        });
      } else {
        this.taskService.addTask(
          this.title,
          this.categoryId,
          taskDate,
          this.description,
          this.images,
          this.hasTime,
          this.reminderEnabled
        );
      }
      this.router.navigate(['/home']);
    } catch (error) {
      console.error('Error saving task:', error);
      alert('Error al guardar la tarea. El almacenamiento puede estar lleno. Intenta con menos imágenes o imágenes más pequeñas.');
    }
  }

  cancel() {
    this.router.navigate(['/home']);
  }

  openActionSheet() {
    this.showActionSheet = true;
  }
}
