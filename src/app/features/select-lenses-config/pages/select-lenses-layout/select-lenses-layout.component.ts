import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter } from 'rxjs/operators';
import {
  IonContent,
  IonSegment,
  IonSegmentButton,
  IonIcon,
  IonLabel,
  IonHeader,
  IonToolbar,
  IonTitle
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  glassesOutline,
  eyeOutline,
  resizeOutline,
  cubeOutline,
  optionsOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-select-lenses-layout',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterOutlet,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonIcon,
    IonLabel,
    IonHeader,
    IonToolbar,
    IonTitle
  ],
  templateUrl: './select-lenses-layout.component.html',
  styleUrl: './select-lenses-layout.component.scss'
})
export class SelectLensesLayoutComponent implements OnInit {
  selectedTab: string = 'lens-types';

  constructor(private router: Router) {
    addIcons({
      glassesOutline,
      eyeOutline,
      resizeOutline,
      cubeOutline,
      optionsOutline
    });
  }

  ngOnInit() {
    // Set initial tab based on current route
    this.updateSelectedTab(this.router.url);

    // Listen to route changes to update selected tab
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.updateSelectedTab(event.url);
    });
  }

  private updateSelectedTab(url: string) {
    if (url.includes('lens-types')) {
      this.selectedTab = 'lens-types';
    } else if (url.includes('lens-usage')) {
      this.selectedTab = 'lens-usage';
    } else if (url.includes('lens-distance')) {
      this.selectedTab = 'lens-distance';
    } else if (url.includes('lens-packages')) {
      this.selectedTab = 'lens-packages';
    } else if (url.includes('lens-options')) {
      this.selectedTab = 'lens-options';
    }
  }

  onTabChange(event: any) {
    const tab = event.detail.value;
    this.router.navigate([`/tabs/select-lenses-config/${tab}`]);
  }
}
