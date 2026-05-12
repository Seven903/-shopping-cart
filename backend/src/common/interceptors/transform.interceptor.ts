import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * Interface genérica que define o formato padronizado de resposta da API.
 * Toda resposta bem-sucedida será envelopada em { data, timestamp }.
 */
export interface ApiResponse<T> {
  data: T;
  timestamp: string;
}

/**
 * Interceptor global de transformação de respostas.
 * Envelopa os dados retornados pelos controllers em um objeto
 * padronizado contendo a propriedade "data" e o "timestamp" da resposta.
 */
@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data) => ({
        data,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
