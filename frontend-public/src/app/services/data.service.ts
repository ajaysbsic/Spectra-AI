import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Demo, MediaAsset, Product, ProductSection, Report, Solution, UseCase } from '../models/content.models';

export type { Solution, UseCase, Report };

type CmsEnvelope<T> = {
  data: T | null;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
  timestamp: string;
  version?: string;
};

@Injectable({ providedIn: 'root' })
export class DataService {
  private readonly cmsApiBase = '/api';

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

  getCmsProducts(): Observable<Product[]> {
    return this.http
      .get<CmsEnvelope<Product[]> | Product[]>(`${this.cmsApiBase}/products`)
      .pipe(map((response) => this.unwrap(response)));
  }

  getCmsSections(): Observable<ProductSection[]> {
    return this.http
      .get<CmsEnvelope<ProductSection[]> | ProductSection[]>(`${this.cmsApiBase}/sections`)
      .pipe(map((response) => this.unwrap(response)));
  }

  getCmsMediaAssets(): Observable<MediaAsset[]> {
    return this.http
      .get<CmsEnvelope<MediaAsset[]> | MediaAsset[]>(`${this.cmsApiBase}/media`)
      .pipe(map((response) => this.unwrap(response)));
  }

  getCmsDemos(): Observable<Demo[]> {
    return this.http
      .get<CmsEnvelope<Demo[]> | Demo[]>(`${this.cmsApiBase}/demos`)
      .pipe(map((response) => this.unwrap(response)));
  }

  private unwrap<T>(response: CmsEnvelope<T> | T): T {
    if (response && typeof response === 'object' && 'data' in (response as CmsEnvelope<T>)) {
      const envelope = response as CmsEnvelope<T>;
      if (envelope.data !== null) {
        return envelope.data;
      }

      throw new Error(envelope.error?.message ?? 'Empty API response data.');
    }

    return response as T;
  }
}
