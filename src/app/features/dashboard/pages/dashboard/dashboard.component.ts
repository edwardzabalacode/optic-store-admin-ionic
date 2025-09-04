import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../services/dashboard.service';
import { forkJoin } from 'rxjs';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent, IonGrid, IonRow, IonCol, IonIcon, IonSkeletonText } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { statsChart, people, cash, bag, calendar, trendingUp } from 'ionicons/icons';


@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent, IonGrid, IonRow, IonCol, IonIcon, IonSkeletonText
  ]
})
export class DashboardComponent implements OnInit {
  isLoading = true;
  dashboardData = {
    dailyOrders: 0,
    monthlyOrders: 0,
    dailyRevenue: 0,
    monthlyRevenue: 0,
    dailyUsers: 0,
    monthlyUsers: 0
  };

  constructor(private dashboardService: DashboardService) {
    addIcons({ statsChart, people, cash, bag, calendar, trendingUp });
  }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    forkJoin({
      dailyOrders: this.dashboardService.getDailyOrders(),
      monthlyOrders: this.dashboardService.getMonthlyOrders(),
      dailyRevenue: this.dashboardService.getDailyRevenue(),
      monthlyRevenue: this.dashboardService.getMonthlyRevenue(),
      dailyUsers: this.dashboardService.getDailyUsers(),
      monthlyUsers: this.dashboardService.getMonthlyUsers()
    }).subscribe({
      next: (data) => {
        this.dashboardData = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar los datos del dashboard:', error);
        this.isLoading = false;
      }
    });
  }
}
