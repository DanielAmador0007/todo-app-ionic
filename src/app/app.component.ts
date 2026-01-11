import { Component, OnInit } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { MemoryService } from './services/memory.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnInit {
  constructor(private memoryService: MemoryService) {}

  ngOnInit() {
    // Optimizar localStorage al iniciar la app
    this.memoryService.optimizeLocalStorage();
    
    // Log de estadísticas de memoria en desarrollo
    const stats = this.memoryService.getMemoryStats();
    console.log('Memory stats:', stats);
  }
}
