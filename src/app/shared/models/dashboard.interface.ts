export interface DashboardData {
  dailyOrders: number;
  monthlyOrders: number;
  dailyRevenue: number;
  monthlyRevenue: number;
  dailyUsers: number;
  monthlyUsers: number;
}

export interface DashboardResponse {
  data: DashboardData;
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    }
  }
} 