// Interfaz que define la estructura de una tarea
export interface Task {
  id: string;           // Identificador único de la tarea
  title: string;        // Título/descripción de la tarea
  completed: boolean;   // Estado: completada o no
  categoryId: string;   // ID de la categoría asignada
  createdAt: Date;      // Fecha de creación
  date: Date;           // Fecha programada de la tarea
  description?: string; // Descripción detallada (opcional)
  images?: string[];    // Array de URLs de imágenes (opcional)
  hasTime?: boolean;    // Si incluye hora específica (opcional)
  reminderEnabled?: boolean; // Si tiene recordatorio activado (opcional)
}
