// Interfaz que define la estructura de una categoría
export interface Category {
  id: string;           // Identificador único
  name: string;         // Nombre de la categoría
  color: string;        // Color para identificación visual (hex)
  icon: string;         // Icono de ionicons
  createdAt: Date;      // Fecha de creación
}

// Categoría por defecto para tareas sin categoría
export const DEFAULT_CATEGORY: Category = {
  id: 'default',
  name: 'Sin categoría',
  color: '#808080',
  icon: 'ellipse',
  createdAt: new Date()
};
