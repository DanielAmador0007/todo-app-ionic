import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
  IonButton, IonIcon, IonCard, IonCardContent, IonLabel,
  IonChip, IonBadge, ModalController, AlertController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  close, create, trash, checkmarkCircle, ellipseOutline, 
  calendarOutline, folderOutline, imageOutline, chevronBack, chevronForward,
  briefcase, person, home, cart, fitness,
  school, restaurant, airplane, heart, star,
  wifi, bulb, newspaper, musicalNotes, camera, rocket
} from 'ionicons/icons';
import { TaskService } from '../../services/task.service';
import { CategoryService } from '../../services/category.service';
import { FirebaseConfigService } from '../../services/firebase-config.service';
import { Task } from '../../models/task.model';
import { Category, DEFAULT_CATEGORY } from '../../models/category.model';

@Component({
  selector: 'app-view-task',
  templateUrl: './view-task.page.html',
  styleUrls: ['./view-task.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
    IonButton, IonIcon, IonCard, IonCardContent, IonLabel,
    IonChip, IonBadge
  ]
})
export class ViewTaskPage implements OnInit {
  @Input() taskId!: string;
  
  task: Task | undefined = undefined;
  category: Category = DEFAULT_CATEGORY;
  selectedImageIndex = 0;
  categoriesEnabled = true;

  constructor(
    private router: Router,
    private modalController: ModalController,
    private alertController: AlertController,
    private taskService: TaskService,
    private categoryService: CategoryService,
    private firebaseConfig: FirebaseConfigService
  ) {
    addIcons({ 
      close, create, trash, checkmarkCircle, ellipseOutline, 
      calendarOutline, folderOutline, imageOutline, chevronBack, chevronForward,
      briefcase, person, home, cart, fitness,
      school, restaurant, airplane, heart, star,
      wifi, bulb, newspaper, 'musical-notes': musicalNotes, camera, rocket
    });
  }

  async ngOnInit() {
    await this.firebaseConfig.ensureInitialized();
    this.categoriesEnabled = this.firebaseConfig.isCategoriesEnabled();
    this.loadTask();
  }

  loadTask() {
    this.task = this.taskService.getTaskById(this.taskId);
    if (this.task) {
      this.category = this.categoryService.getCategoryById(this.task.categoryId) || DEFAULT_CATEGORY;
    }
  }

  dismiss() {
    this.modalController.dismiss();
  }

  toggleComplete() {
    if (this.task) {
      this.taskService.toggleTaskComplete(this.task.id);
      this.loadTask();
    }
  }

  async editTask() {
    await this.modalController.dismiss();
    this.router.navigate(['/edit-task', this.taskId]);
  }

  async changeDate() {
    if (!this.task) return;

    const taskDate = this.task.date instanceof Date ? this.task.date : new Date(this.task.date!);
    const currentDate = taskDate.toISOString().split('T')[0];

    const dateAlert = await this.alertController.create({
      header: 'Cambiar Fecha',
      inputs: [
        {
          name: 'newDate',
          type: 'date',
          value: currentDate,
          min: new Date().toISOString().split('T')[0]
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Guardar',
          handler: (data) => {
            if (data.newDate && this.task) {
              try {
                // Crear fecha con hora local para evitar problemas de zona horaria
                const [year, month, day] = data.newDate.split('-').map(Number);
                
                // Validar que sean números válidos
                if (isNaN(year) || isNaN(month) || isNaN(day) || 
                    year < 2000 || year > 2100 || 
                    month < 1 || month > 12 || 
                    day < 1 || day > 31) {
                  window.alert('Fecha inválida');
                  return false;
                }
                
                const newDate = new Date(year, month - 1, day, 12, 0, 0);
                
                // Verificar que la fecha sea válida
                if (isNaN(newDate.getTime())) {
                  window.alert('Fecha inválida');
                  return false;
                }
                
                this.taskService.updateTask(this.task.id, {
                  date: newDate
                });
                this.loadTask();
                return true;
              } catch (error) {
                console.error('Error al cambiar fecha:', error);
                window.alert('Error al cambiar la fecha');
                return false;
              }
            }
            return false;
          }
        }
      ]
    });

    await dateAlert.present();
  }

  async deleteTask() {
    if (confirm('¿Eliminar esta tarea?')) {
      this.taskService.deleteTask(this.taskId);
      await this.modalController.dismiss({ deleted: true });
    }
  }

  getFormattedDate(): string {
    if (!this.task) return '';
    const date = new Date(this.task.date);
    return date.toLocaleDateString('es-ES', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  selectImage(index: number) {
    this.selectedImageIndex = index;
  }

  previousImage() {
    if (this.task && this.task.images && this.task.images.length > 0) {
      this.selectedImageIndex = (this.selectedImageIndex - 1 + this.task.images.length) % this.task.images.length;
    }
  }

  nextImage() {
    if (this.task && this.task.images && this.task.images.length > 0) {
      this.selectedImageIndex = (this.selectedImageIndex + 1) % this.task.images.length;
    }
  }
}
