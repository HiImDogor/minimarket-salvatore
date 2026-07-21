import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CashRegisterDto {
  id: number;
  userId: number;
  openTime: string;
  closeTime?: string;
  initialAmount: number;
  expectedAmount: number;
  actualAmount: number;
  difference: number;
  status: string;
}

export interface CashRegisterOpenDto {
  initialAmount: number;
}

export interface CashRegisterCloseDto {
  actualAmount: number;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CashRegisterService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5100/api/cashregister';

  getCurrentSession(): Observable<CashRegisterDto> {
    return this.http.get<CashRegisterDto>(`${this.apiUrl}/current`);
  }

  openSession(dto: CashRegisterOpenDto): Observable<CashRegisterDto> {
    return this.http.post<CashRegisterDto>(`${this.apiUrl}/open`, dto);
  }

  closeSession(dto: CashRegisterCloseDto): Observable<CashRegisterDto> {
    return this.http.post<CashRegisterDto>(`${this.apiUrl}/close`, dto);
  }
}
