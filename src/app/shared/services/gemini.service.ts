import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface GeminiRequest {
  contents: GeminiContent[];
  generationConfig: {
    responseModalities: string[];
  };
}

export interface GeminiContent {
  role: string;
  parts: GeminiPart[];
}

export interface GeminiPart {
  text?: string;
  inline_data?: {
    mime_type: string;
    data: string;
  };
}

export interface GeminiStreamResponse {
  candidates: {
    content: {
      parts?: {
        text?: string;
        inlineData?: {
          mimeType: string;
          data: string;
        };
      }[];
      role: string;
    };
    finishReason?: string;
  }[];
  usageMetadata: {
    promptTokenCount: number;
    candidatesTokenCount: number;
    totalTokenCount: number;
  };
  modelVersion: string;
  responseId: string;
}

export interface GeminiResponse extends Array<GeminiStreamResponse> {}

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private readonly baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:streamGenerateContent';
  private readonly apiKey = environment.geminiApiKey;

  constructor(private http: HttpClient) {}

  analyzeImages(prompt: string, images: File[]): Observable<GeminiResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    
    const url = `${this.baseUrl}?key=${this.apiKey}`;

    const processImages = async (): Promise<GeminiResponse> => {
      return new Promise((resolve, reject) => {
        const parts: GeminiPart[] = [{ text: prompt }];
        let processedImages = 0;

        if (images.length === 0) {
          const request: GeminiRequest = { 
            contents: [{ 
              role: "user", 
              parts 
            }],
            generationConfig: {
              responseModalities: ["IMAGE"]
            }
          };
          this.http.post<GeminiResponse>(url, request, { headers })
            .subscribe({
              next: resolve,
              error: reject
            });
          return;
        }

        images.forEach((image) => {
          const reader = new FileReader();
          reader.onload = () => {
            const base64Data = (reader.result as string).split(',')[1];
            parts.push({
              inline_data: {
                mime_type: image.type,
                data: base64Data
              }
            });

            processedImages++;
            if (processedImages === images.length) {
              const request: GeminiRequest = { 
                contents: [{ 
                  role: "user", 
                  parts 
                }],
                generationConfig: {
                  responseModalities: ["IMAGE"]
                }
              };
              this.http.post<GeminiResponse>(url, request, { headers })
                .subscribe({
                  next: resolve,
                  error: reject
                });
            }
          };
          reader.onerror = reject;
          reader.readAsDataURL(image);
        });
      });
    };

    return from(processImages());
  }
}