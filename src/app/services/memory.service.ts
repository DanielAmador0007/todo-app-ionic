import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class MemoryService {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

  constructor() {
    // Limpiar caché periódicamente
    this.startCacheCleanup();
  }

  /**
   * Guarda datos en caché con timestamp
   */
  set(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  /**
   * Obtiene datos del caché si no han expirado
   */
  get(key: string): any | null {
    const cached = this.cache.get(key);
    
    if (!cached) {
      return null;
    }

    // Verificar si el caché ha expirado
    if (Date.now() - cached.timestamp > this.CACHE_DURATION) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  /**
   * Limpia una entrada específica del caché
   */
  clear(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Limpia todo el caché
   */
  clearAll(): void {
    this.cache.clear();
  }

  /**
   * Obtiene el tamaño del caché
   */
  getCacheSize(): number {
    return this.cache.size;
  }

  /**
   * Inicia limpieza periódica del caché
   */
  private startCacheCleanup(): void {
    setInterval(() => {
      const now = Date.now();
      
      // Eliminar entradas expiradas
      Array.from(this.cache.entries()).forEach(([key, value]) => {
        if (now - value.timestamp > this.CACHE_DURATION) {
          this.cache.delete(key);
        }
      });
    }, 60000); // Cada minuto
  }

  /**
   * Optimiza localStorage eliminando datos antiguos
   */
  optimizeLocalStorage(): void {
    try {
      // Obtener todas las claves
      const keys = Object.keys(localStorage);
      
      // Si hay muchas claves, limpiar las más antiguas
      if (keys.length > 100) {
        console.warn('localStorage tiene demasiadas claves, optimizando...');
        
        // Mantener solo las claves importantes
        const importantKeys = ['tasks', 'categories', 'firebase_config'];
        
        keys.forEach(key => {
          if (!importantKeys.some(important => key.includes(important))) {
            localStorage.removeItem(key);
          }
        });
      }
    } catch (error) {
      console.error('Error optimizando localStorage:', error);
    }
  }

  /**
   * Obtiene estadísticas de uso de memoria
   */
  getMemoryStats(): { cacheSize: number; localStorageSize: number } {
    let localStorageSize = 0;
    
    try {
      // Calcular tamaño aproximado de localStorage
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          localStorageSize += localStorage[key].length + key.length;
        }
      }
    } catch (error) {
      console.error('Error calculando tamaño de localStorage:', error);
    }

    return {
      cacheSize: this.cache.size,
      localStorageSize: Math.round(localStorageSize / 1024) // KB
    };
  }
}
