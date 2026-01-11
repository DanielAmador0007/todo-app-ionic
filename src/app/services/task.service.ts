import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Task } from '../models/task.model';
import { MemoryService } from './memory.service';
import { LocalNotifications } from '@capacitor/local-notifications';

@Injectable({
  providedIn: 'root' // Hace que este servicio esté disponible en toda la app
})
export class TaskService {
  private readonly STORAGE_KEY = 'tasks'; // Clave para guardar en localStorage
  
  // BehaviorSubject mantiene el estado actual de las tareas y notifica a los suscriptores
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$: Observable<Task[]> = this.tasksSubject.asObservable();

  constructor(private memoryService: MemoryService) {
    this.loadTasks(); // Cargar tareas al inicializar el servicio
    this.requestNotificationPermissions(); // Solicitar permisos de notificaciones
  }

  /**
   * Solicita permisos para mostrar notificaciones
   */
  private async requestNotificationPermissions(): Promise<void> {
    try {
      // Verificar el estado actual de los permisos
      const permStatus = await LocalNotifications.checkPermissions();
      console.log('Estado de permisos actual:', permStatus);

      if (permStatus.display === 'prompt' || permStatus.display === 'prompt-with-rationale') {
        // Solicitar permisos si no se han pedido antes
        const result = await LocalNotifications.requestPermissions();
        console.log('Resultado de solicitud de permisos:', result);
        
        if (result.display !== 'granted') {
          console.warn('⚠️ Permisos de notificaciones denegados por el usuario');
        } else {
          console.log('✅ Permisos de notificaciones concedidos');
        }
      } else if (permStatus.display === 'granted') {
        console.log('✅ Permisos de notificaciones ya concedidos');
      } else {
        console.warn('⚠️ Permisos de notificaciones denegados');
      }
    } catch (error) {
      console.error('❌ Error solicitando permisos:', error);
    }
  }

  /**
   * Programa una notificación local para una tarea
   */
  private async scheduleNotification(task: Task): Promise<void> {
    if (!task.reminderEnabled || !task.hasTime || !task.date) {
      console.log('⏭️ Notificación no programada - condiciones no cumplidas:', {
        reminderEnabled: task.reminderEnabled,
        hasTime: task.hasTime,
        hasDate: !!task.date
      });
      return;
    }

    try {
      // Verificar permisos primero
      const permStatus = await LocalNotifications.checkPermissions();
      if (permStatus.display !== 'granted') {
        console.warn('⚠️ No se puede programar notificación - permisos no concedidos:', permStatus);
        return;
      }

      // Validar que el ID sea numérico
      const numericId = this.parseTaskIdSafe(task.id);
      if (numericId === null) {
        throw new Error(`ID de tarea inválido: ${task.id}`);
      }

      // Cancelar notificación previa si existe
      await LocalNotifications.cancel({ notifications: [{ id: numericId }] });

      const taskDate = typeof task.date === 'string' ? new Date(task.date) : task.date;
      const now = new Date();

      // Validar que la fecha sea válida
      if (isNaN(taskDate.getTime())) {
        throw new Error('Fecha de tarea inválida');
      }

      console.log('📅 Programando notificación:', {
        id: numericId,
        title: task.title,
        date: taskDate.toISOString(),
        isFuture: taskDate > now
      });

      // Solo programar si la fecha es en el futuro
      if (taskDate > now) {
        await LocalNotifications.schedule({
          notifications: [
            {
              id: numericId,
              title: '⏰ Recordatorio de tarea',
              body: task.title,
              schedule: { at: taskDate },
              sound: undefined,
              attachments: undefined,
              actionTypeId: '',
              extra: {
                taskId: task.id
              }
            }
          ]
        });
        console.log('✅ Notificación programada exitosamente para:', taskDate.toLocaleString());
      } else {
        console.log('⏭️ Notificación no programada - la fecha ya pasó');
      }
    } catch (error) {
      console.error('Error programando notificación:', error);
      throw error; // Re-throw para que el llamador pueda manejarlo
    }
  }

  /**
   * Convierte el ID de tarea a número de forma segura
   * Extrae la parte numérica del ID (formato: "123456789-abc123xyz")
   */
  private parseTaskIdSafe(taskId: string): number | null {
    // Extraer la parte numérica antes del guion
    const numericPart = taskId.split('-')[0];
    const numId = parseInt(numericPart, 10);
    
    // Validar que sea un número válido y dentro del rango de Java int
    if (isNaN(numId) || numId > 2147483647 || numId < 0) {
      return null;
    }
    
    return numId;
  }

  /**
   * Cancela la notificación de una tarea
   */
  private async cancelNotification(taskId: string): Promise<void> {
    try {
      const numericId = this.parseTaskIdSafe(taskId);
      if (numericId !== null) {
        await LocalNotifications.cancel({ notifications: [{ id: numericId }] });
        console.log('🔕 Notificación cancelada para tarea:', taskId);
      }
    } catch (error) {
      console.error('Error cancelando notificación:', error);
    }
  }

  /**
   * Lista todas las notificaciones programadas (para debug)
   */
  public async listScheduledNotifications(): Promise<void> {
    try {
      const pending = await LocalNotifications.getPending();
      console.log('📋 Notificaciones programadas:', pending.notifications.length);
      pending.notifications.forEach(notif => {
        console.log('  -', {
          id: notif.id,
          title: notif.title,
          body: notif.body,
          schedule: notif.schedule
        });
      });
    } catch (error) {
      console.error('Error listando notificaciones:', error);
    }
  }

  /**
   * Carga las tareas desde localStorage o caché
   */
  private loadTasks(): void {
    try {
      // Intentar cargar desde caché primero
      const cachedTasks = this.memoryService.get(this.STORAGE_KEY);
      if (cachedTasks) {
        this.tasksSubject.next(cachedTasks);
        return;
      }

      // Cargar desde localStorage
      const storedTasks = localStorage.getItem(this.STORAGE_KEY);
      if (storedTasks) {
        // Convertir las fechas de string a Date objects y migrar datos antiguos
        const tasks: Task[] = JSON.parse(storedTasks).map((task: any) => ({
          ...task,
          createdAt: new Date(task.createdAt),
          // Migración: si no tiene campo date, usar createdAt
          date: task.date ? new Date(task.date) : new Date(task.createdAt),
          // Migración: asegurar que existan los nuevos campos
          description: task.description || '',
          images: task.images || []
        }));
        this.tasksSubject.next(tasks);
        // Guardar en caché
        this.memoryService.set(this.STORAGE_KEY, tasks);
        // Guardar la migración en localStorage
        if (tasks.some(t => !storedTasks.includes('"date"'))) {
          this.saveTasks(tasks);
        }
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  }

  /**
   * Guarda las tareas en localStorage y caché
   */
  private saveTasks(tasks: Task[]): void {
    try {
      const tasksJson = JSON.stringify(tasks);
      // Verificar tamaño aproximado (localStorage tiene límite de ~5-10MB)
      const sizeInMB = new Blob([tasksJson]).size / 1024 / 1024;
      if (sizeInMB > 4.5) {
        console.warn(`Storage size: ${sizeInMB.toFixed(2)}MB - approaching localStorage limit`);
      }
      localStorage.setItem(this.STORAGE_KEY, tasksJson);
      this.tasksSubject.next(tasks);
      // Actualizar caché
      this.memoryService.set(this.STORAGE_KEY, tasks);
    } catch (error) {
      console.error('Error saving tasks:', error);
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        throw new Error('Almacenamiento lleno. Por favor elimina algunas tareas o imágenes.');
      }
      throw error;
    }
  }

  /**
   * Obtiene todas las tareas
   */
  getTasks(): Task[] {
    return this.tasksSubject.value;
  }

  /**
   * Agrega una nueva tarea
   */
  addTask(
    title: string, 
    categoryId: string = 'default', 
    date?: Date, 
    description?: string, 
    images?: string[], 
    hasTime?: boolean, 
    reminderEnabled?: boolean
  ): void {
    if (!title || title.trim() === '') {
      console.warn('addTask: título vacío ignorado');
      return;
    }

    const newTask: Task = {
      id: this.generateId(), // Genera un ID único
      title: title.trim(),
      completed: false,
      categoryId: categoryId || 'default',
      createdAt: new Date(),
      date: date || new Date(),
      description: description || '',
      images: images || [],
      hasTime: hasTime || false,
      reminderEnabled: reminderEnabled || false
    };

    console.log('📝 Nueva tarea creada:', {
      id: newTask.id,
      title: newTask.title,
      date: newTask.date.toISOString(),
      dateLocal: newTask.date.toLocaleString(),
      hasTime: newTask.hasTime,
      reminderEnabled: newTask.reminderEnabled
    });

    const tasks = [...this.getTasks(), newTask];
    this.saveTasks(tasks);
    
    // Programar notificación si está habilitada
    if (newTask.reminderEnabled && newTask.hasTime) {
      console.log('🔔 Intentando programar notificación...');
      this.scheduleNotification(newTask).catch(err => {
        console.error('❌ No se pudo programar la notificación:', err);
      });
    } else {
      console.log('⏭️ No se programa notificación:', {
        reminderEnabled: newTask.reminderEnabled,
        hasTime: newTask.hasTime
      });
    }
  }

  /**
   * Marca una tarea como completada o no completada
   */
  toggleTaskComplete(taskId: string): void {
    const tasks = this.getTasks().map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    this.saveTasks(tasks);
  }

  /**
   * Elimina una tarea
   */
  deleteTask(taskId: string): void {
    const tasks = this.getTasks().filter(task => task.id !== taskId);
    this.saveTasks(tasks);
    // Cancelar notificación asociada
    this.cancelNotification(taskId);
  }

  /**
   * Obtiene una tarea por su ID
   */
  getTaskById(taskId: string): Task | undefined {
    return this.getTasks().find(task => task.id === taskId);
  }

  /**
   * Actualiza una tarea existente
   */
  updateTask(taskId: string, updates: Partial<Task>): void {
    const tasks = this.getTasks().map(task =>
      task.id === taskId ? { 
        ...task, 
        ...updates,
        hasTime: updates.hasTime !== undefined ? updates.hasTime : task.hasTime,
        reminderEnabled: updates.reminderEnabled !== undefined ? updates.reminderEnabled : task.reminderEnabled
      } : task
    );
    this.saveTasks(tasks);
    
    // Gestionar notificaciones
    const updatedTask = tasks.find(t => t.id === taskId);
    if (updatedTask) {
      if (updatedTask.reminderEnabled && updatedTask.hasTime) {
        this.scheduleNotification(updatedTask);
      } else {
        this.cancelNotification(taskId);
      }
    }
  }

  /**
   * Actualiza la categoría de una tarea
   */
  updateTaskCategory(taskId: string, categoryId: string): void {
    const tasks = this.getTasks().map(task =>
      task.id === taskId ? { ...task, categoryId } : task
    );
    this.saveTasks(tasks);
  }

  /**
   * Obtiene tareas filtradas por categoría
   */
  getTasksByCategory(categoryId: string): Task[] {
    if (!categoryId || categoryId === 'all') {
      return this.getTasks();
    }
    return this.getTasks().filter(task => task.categoryId === categoryId);
  }

  /**
   * Cuenta cuántas tareas hay en una categoría
   */
  getTaskCountByCategory(categoryId: string): number {
    return this.getTasks().filter(task => task.categoryId === categoryId).length;
  }

  /**
   * Obtiene tareas agrupadas por día de la semana
   */
  getTasksByWeek(): { [key: string]: Task[] } {
    const tasks = this.getTasks();
    const grouped: { [key: string]: Task[] } = {
      today: [],
      tomorrow: [],
      week: []
    };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const weekEnd = new Date(today);
    weekEnd.setDate(weekEnd.getDate() + 7);

    tasks.forEach(task => {
      const taskDate = new Date(task.date);
      taskDate.setHours(0, 0, 0, 0);

      if (taskDate.getTime() === today.getTime()) {
        grouped['today'].push(task);
      } else if (taskDate.getTime() === tomorrow.getTime()) {
        grouped['tomorrow'].push(task);
      } else if (taskDate.getTime() > tomorrow.getTime() && taskDate.getTime() <= weekEnd.getTime()) {
        grouped['week'].push(task);
      }
    });

    return grouped;
  }

  /**
   * Obtiene tareas por día específico
   */
  getTasksByDate(date: Date): Task[] {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    return this.getTasks().filter(task => {
      const taskDate = new Date(task.date);
      taskDate.setHours(0, 0, 0, 0);
      return taskDate.getTime() === targetDate.getTime();
    });
  }

  /**
   * Actualiza las tareas cuando se elimina una categoría
   */
  updateTasksAfterCategoryDelete(categoryId: string): void {
    const tasks = this.getTasks().map(task =>
      task.categoryId === categoryId ? { ...task, categoryId: 'default' } : task
    );
    this.saveTasks(tasks);
  }

  /**
   * Genera un ID único basado en timestamp y número aleatorio
   * Usa un número más pequeño para compatibilidad con Java int (máx: 2,147,483,647)
   */
  private generateId(): string {
    // Usar solo los últimos 9 dígitos del timestamp + número aleatorio
    const timestamp = Date.now() % 1000000000; // Limita a 9 dígitos
    return `${timestamp}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Limpia todas las tareas (útil para testing o reset)
   */
  clearAllTasks(): void {
    this.saveTasks([]);
  }
}
