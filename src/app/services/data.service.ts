import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type Solution = {
  id: string;
  title: string;
  sector: string;
  summary: string;
};

export type UseCase = {
  id: string;
  title: string;
  outcome: string;
  metrics: string[];
};

export type Report = {
  id: string;
  title: string;
  category: string;
  summary: string;
  confidence: number;
};

@Injectable({ providedIn: 'root' })
export class DataService {
  constructor(private readonly http: HttpClient) {}

  getSolutions(): Observable<Solution[]> {
    return this.http.get<Solution[]>('/data/solutions.json');
  }

  getUseCases(): Observable<UseCase[]> {
    return this.http.get<UseCase[]>('/data/usecases.json');
  }

  getReports(): Observable<Report[]> {
    return this.http.get<Report[]>('/data/reports.json');
  }
}
