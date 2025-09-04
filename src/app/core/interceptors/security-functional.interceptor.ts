import { HttpInterceptorFn } from '@angular/common/http';

export const securityInterceptor: HttpInterceptorFn = (req, next) => {
  // Only add necessary client-side headers for API requests
  const secureReq = req.clone({
    setHeaders: {
      'X-Requested-With': 'XMLHttpRequest'
    }
  });

  return next(secureReq);
};