import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonList, IonItem, IonLabel, IonCheckbox, 
  IonButton, IonIcon, IonCard, IonCardHeader, 
  IonCardTitle, IonCardContent, IonChip, IonBadge,
  IonFab, IonFabButton, IonFabList, IonButtons, ModalController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  add, create, trash, checkmark, listOutline, 
  folderOutline, calendarOutline, chevronBack, chevronForward,
  briefcase, person, home as homeIcon, cart, fitness,
  school, restaurant, airplane, heart, star,
  wifi, bulb, newspaper, musicalNotes, camera as cameraIcon, rocket,
  images, imageOutline
} from 'ionicons/icons';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TaskService } from '../services/task.service';
import { CategoryService } from '../services/category.service';
import { FirebaseConfigService } from '../services/firebase-config.service';
import { Task } from '../models/task.model';
import { Category, DEFAULT_CATEGORY } from '../models/category.model';

interface DayGroup {
  label: string;
  dayName: string;
  date: Date;
  tasks: Task[];
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent, 
    IonList, IonItem, IonLabel, IonCheckbox, 
    IonButton, IonIcon, IonCard, IonCardHeader,
    IonCardTitle, IonCardContent, IonChip, IonBadge,
    IonFab, IonFabButton, IonFabList, IonButtons
  ],
})
export class HomePage implements OnInit, OnDestroy {
  weekDays: DayGroup[] = [];
  categories: Category[] = [];
  currentWeekOffset = 0; // 0 = semana actual, -1 = semana anterior, 1 = siguiente
  weekRangeText = '';
  selectedCategoryId = 'all'; // 'all' para mostrar todas
  categoriesEnabled = true; // Control de Firebase Remote Config
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private taskService: TaskService,
    private categoryService: CategoryService,
    private firebaseConfig: FirebaseConfigService,
    private cdr: ChangeDetectorRef,
    private modalController: ModalController
  ) {
    addIcons({ 
      add, create, trash, checkmark, listOutline, folderOutline, calendarOutline, chevronBack, chevronForward,
      briefcase, person, home: homeIcon, cart, fitness,
      school, restaurant, airplane, heart, star,
      wifi, bulb, newspaper, 'musical-notes': musicalNotes, camera: cameraIcon, rocket,
      images, 'image-outline': imageOutline
    });
  }

  async ngOnInit() {
    this.checkAndShowOnboarding();
    this.loadWeekTasks();

    // Inicializar Firebase Remote Config
    await this.firebaseConfig.ensureInitialized();

    // Suscribirse al feature flag de categorías
    this.firebaseConfig.categoriesEnabled$
      .pipe(takeUntil(this.destroy$))
      .subscribe(enabled => {
        this.categoriesEnabled = enabled;
        console.log('Categories feature enabled:', enabled);
        this.cdr.markForCheck();
      });

    // Suscribirse a cambios en tareas
    this.taskService.tasks$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadWeekTasks();
        this.cdr.markForCheck();
      });

    // Suscribirse a cambios en categorías
    this.categoryService.categories$
      .pipe(takeUntil(this.destroy$))
      .subscribe(categories => {
        this.categories = categories;
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadWeekTasks() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Calcular el inicio de la semana basado en el offset
    const startDate = new Date(today);
    startDate.setDate(today.getDate() + (this.currentWeekOffset * 7));

    this.weekDays = [];

    // Generar los próximos 7 días desde startDate
    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);

      let tasks = this.taskService.getTasksByDate(date);
      
      // Aplicar filtro de categoría
      if (this.selectedCategoryId !== 'all') {
        tasks = tasks.filter(task => task.categoryId === this.selectedCategoryId);
      }
      
      let label = '';
      // Solo mostrar "Hoy" y "Mañana" si estamos en la semana actual
      if (this.currentWeekOffset === 0) {
        if (i === 0) label = 'Hoy';
        else if (i === 1) label = 'Mañana';
        else label = this.getDayName(date);
      } else {
        label = this.getDayName(date);
      }

      this.weekDays.push({
        label,
        dayName: this.getFullDayName(date),
        date,
        tasks
      });
    }

    // Actualizar el texto del rango de la semana
    this.updateWeekRangeText();
  }

  getDayName(date: Date): string {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days[date.getDay()];
  }

  getFullDayName(date: Date): string {
    const day = this.getDayName(date);
    const dateStr = date.getDate();
    const month = date.toLocaleDateString('es-ES', { month: 'long' });
    return `${day}, ${dateStr} de ${month}`;
  }

  toggleTask(taskId: string) {
    this.taskService.toggleTaskComplete(taskId);
  }

  deleteTask(taskId: string) {
    if (confirm('¿Eliminar esta tarea?')) {
      this.taskService.deleteTask(taskId);
    }
  }

  editTask(taskId: string) {
    this.router.navigate(['/edit-task', taskId]);
  }

  async viewTask(taskId: string) {
    const { ViewTaskPage } = await import('../pages/view-task/view-task.page');
    const modal = await this.modalController.create({
      component: ViewTaskPage,
      componentProps: {
        taskId: taskId
      },
      cssClass: 'task-detail-modal'
    });
    
    await modal.present();
    
    const { data } = await modal.onWillDismiss();
    if (data?.deleted) {
      this.loadWeekTasks();
      this.cdr.markForCheck();
    }
  }

  getTaskCategory(task: Task): Category {
    return this.categoryService.getCategoryById(task.categoryId) || DEFAULT_CATEGORY;
  }

  createTask() {
    this.router.navigate(['/create-task']);
  }

  createTaskForDate(date: Date) {
    this.router.navigate(['/create-task'], {
      queryParams: { date: date.toISOString() }
    });
  }

  manageCategories() {
    this.router.navigate(['/manage-categories']);
  }

  get totalPendingTasks(): number {
    return this.weekDays.reduce((sum, day) => {
      return sum + day.tasks.filter(t => !t.completed).length;
    }, 0);
  }

  get totalCompletedTasks(): number {
    return this.weekDays.reduce((sum, day) => {
      return sum + day.tasks.filter(t => t.completed).length;
    }, 0);
  }

  trackByTaskId(index: number, task: Task): string {
    return task.id;
  }

  trackByDay(index: number, day: DayGroup): string {
    return day.date.toISOString();
  }

  trackByCategoryId(index: number, category: Category): string {
    return category.id;
  }

  previousWeek() {
    this.currentWeekOffset--;
    this.loadWeekTasks();
    this.cdr.markForCheck();
  }

  nextWeek() {
    this.currentWeekOffset++;
    this.loadWeekTasks();
    this.cdr.markForCheck();
  }

  goToToday() {
    this.currentWeekOffset = 0;
    this.loadWeekTasks();
    this.cdr.markForCheck();
  }

  updateWeekRangeText() {
    if (this.weekDays.length === 0) return;
    
    const firstDay = this.weekDays[0].date;
    const lastDay = this.weekDays[this.weekDays.length - 1].date;
    
    const firstDayStr = firstDay.getDate();
    const lastDayStr = lastDay.getDate();
    const firstMonth = firstDay.toLocaleDateString('es-ES', { month: 'short' });
    const lastMonth = lastDay.toLocaleDateString('es-ES', { month: 'short' });
    const year = lastDay.getFullYear();
    
    if (firstDay.getMonth() === lastDay.getMonth()) {
      this.weekRangeText = `${firstDayStr} - ${lastDayStr} ${firstMonth} ${year}`;
    } else {
      this.weekRangeText = `${firstDayStr} ${firstMonth} - ${lastDayStr} ${lastMonth} ${year}`;
    }
  }

  get isCurrentWeek(): boolean {
    return this.currentWeekOffset === 0;
  }

  selectCategory(categoryId: string) {
    this.selectedCategoryId = categoryId;
    this.loadWeekTasks();
    this.cdr.markForCheck();
  }

  getCategoryTaskCount(categoryId: string): number {
    const allTasks = this.taskService.getTasks();
    if (categoryId === 'all') {
      return allTasks.length;
    }
    return allTasks.filter(task => task.categoryId === categoryId).length;
  }

  async checkAndShowOnboarding() {
    const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
    if (!hasSeenOnboarding) {
      // Pequeño delay para que se cargue bien la vista
      setTimeout(async () => {
        const { OnboardingPage } = await import('../pages/onboarding/onboarding.page');
        const modal = await this.modalController.create({
          component: OnboardingPage,
          backdropDismiss: false,
          cssClass: 'onboarding-modal'
        });
        await modal.present();
      }, 500);
    }
  }
}
