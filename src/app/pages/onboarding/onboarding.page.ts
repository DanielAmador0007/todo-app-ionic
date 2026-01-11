import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonContent, IonButton, IonIcon, ModalController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  calendarOutline, pricetagsOutline, addCircleOutline, 
  eyeOutline, arrowForward, close 
} from 'ionicons/icons';

// No necesitamos registrar Swiper manualmente en versión reciente

interface OnboardingSlide {
  title: string;
  description: string;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.page.html',
  styleUrls: ['./onboarding.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent, IonButton, IonIcon
  ]
})
export class OnboardingPage {

  slides: OnboardingSlide[] = [
    {
      title: '¡Bienvenido a Tus Tareas!',
      description: 'Organiza tus tareas por día de la semana con una vista clara y sencilla',
      icon: 'calendar-outline',
      color: 'var(--royal-violet)'
    },
    {
      title: 'Filtra por Categorías',
      description: 'Crea categorías personalizadas con colores e iconos para organizar mejor tus tareas',
      icon: 'pricetags-outline',
      color: 'var(--lavender-purple)'
    },
    {
      title: 'Crea Tareas Fácilmente',
      description: 'Toca el botón flotante + para crear tareas con descripción, fecha y fotos',
      icon: 'add-circle-outline',
      color: 'var(--mauve-magic)'
    },
    {
      title: 'Vista Detallada',
      description: 'Toca cualquier tarea para ver todos los detalles, marcarla como completada o editarla',
      icon: 'eye-outline',
      color: 'var(--indigo-velvet)'
    }
  ];

  currentSlideIndex = 0;

  constructor(
    private router: Router,
    private modalController: ModalController
  ) {
    addIcons({ 
      calendarOutline, pricetagsOutline, addCircleOutline, 
      eyeOutline, arrowForward, close 
    });
  }

  next() {
    if (this.currentSlideIndex < this.slides.length - 1) {
      this.currentSlideIndex++;
    }
  }

  prev() {
    if (this.currentSlideIndex > 0) {
      this.currentSlideIndex--;
    }
  }

  skip() {
    this.markAsCompleted();
    this.modalController.dismiss();
  }

  finish() {
    this.markAsCompleted();
    this.modalController.dismiss();
  }

  private markAsCompleted() {
    localStorage.setItem('hasSeenOnboarding', 'true');
  }

  get isLastSlide(): boolean {
    return this.currentSlideIndex === this.slides.length - 1;
  }
}
