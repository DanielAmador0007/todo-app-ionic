import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getRemoteConfig, fetchAndActivate, getValue, RemoteConfig } from 'firebase/remote-config';
import { environment } from '../../environments/environment';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FirebaseConfigService {
  private remoteConfig!: RemoteConfig;
  private initialized = false;

  // Feature flags - valores por defecto
  private categoriesEnabledSubject = new BehaviorSubject<boolean>(true);
  public categoriesEnabled$ = this.categoriesEnabledSubject.asObservable();

  constructor() {
    // No inicializar automáticamente, usar lazy loading
    // this.initializeFirebase();
  }

  /**
   * Inicializa Firebase de forma lazy cuando sea necesario
   */
  public async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      await this.initializeFirebase();
    }
  }

  /**
   * Inicializa Firebase y Remote Config
   */
  private async initializeFirebase() {
    try {
      console.log('Initializing Firebase...');
      
      // Inicializar Firebase App
      const app = initializeApp(environment.firebase);
      console.log('Firebase App initialized');
      
      // Obtener instancia de Remote Config
      this.remoteConfig = getRemoteConfig(app);
      console.log('Remote Config instance obtained');
      
      // Configuración de Remote Config
      this.remoteConfig.settings = {
        minimumFetchIntervalMillis: 60000, // 1 minuto (cambiado de 1 hora para pruebas más rápidas)
        fetchTimeoutMillis: 60000 // 60 segundos timeout
      };

      // En desarrollo, usar intervalo más corto para pruebas
      if (!environment.production) {
        this.remoteConfig.settings.minimumFetchIntervalMillis = 10000; // 10 segundos
      }

      // Valores por defecto (se usan si no se puede conectar a Firebase)
      this.remoteConfig.defaultConfig = {
        'feature_categories_enabled': true,
        'app_theme': 'default',
        'max_tasks_limit': 100
      };

      // Fetch los valores de Remote Config
      await this.fetchConfig();
      
      this.initialized = true;
      console.log('Firebase Remote Config initialized successfully');
    } catch (error) {
      console.error('Error initializing Firebase:', error);
      // Si hay error, usar valores por defecto
      this.categoriesEnabledSubject.next(true);
    }
  }

  /**
   * Obtiene y activa los valores de Remote Config desde Firebase
   */
  async fetchConfig(): Promise<void> {
    try {
      console.log('Fetching Remote Config values...');
      
      // Fetch y activar los nuevos valores
      const activated = await fetchAndActivate(this.remoteConfig);
      
      if (activated) {
        console.log('Remote Config values updated');
      } else {
        console.log('Remote Config values already up to date');
      }

      // Actualizar los feature flags
      this.updateFeatureFlags();
    } catch (error) {
      console.error('Error fetching Remote Config:', error);
    }
  }

  /**
   * Actualiza los feature flags con los valores de Remote Config
   */
  private updateFeatureFlags(): void {
    try {
      // Obtener el valor del feature flag de categorías
      const categoriesEnabled = getValue(this.remoteConfig, 'feature_categories_enabled').asBoolean();
      this.categoriesEnabledSubject.next(categoriesEnabled);
      
      console.log('Feature Flags Updated:', {
        categories_enabled: categoriesEnabled
      });
    } catch (error) {
      console.error('Error updating feature flags:', error);
    }
  }

  /**
   * Obtiene el valor actual del feature flag de categorías
   */
  isCategoriesEnabled(): boolean {
    return this.categoriesEnabledSubject.value;
  }

  /**
   * Obtiene un valor de Remote Config por clave
   */
  getValue(key: string): any {
    try {
      if (!this.initialized) {
        return null;
      }
      return getValue(this.remoteConfig, key);
    } catch (error) {
      console.error(`Error getting Remote Config value for ${key}:`, error);
      return null;
    }
  }

  /**
   * Fuerza un refresh de los valores (útil para testing)
   */
  async refreshConfig(): Promise<void> {
    await this.fetchConfig();
  }
}
