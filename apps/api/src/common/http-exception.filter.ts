import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { redact } from './logger';
import { currentRequestId } from './request-context';

/**
 * Last line of defence for errors. HttpExceptions keep their exact status/body (so existing API
 * contracts are unchanged); anything unexpected is logged with its stack server-side and answered
 * with a generic 500 that leaks no internals.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse();
    const req = ctx.getRequest();
    const requestId = req?.requestId || currentRequestId();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      if (status >= 500) {
        this.logger.error(`HTTP ${status} ${req?.method} ${String(req?.url || '').split('?')[0]}: ${typeof body === 'string' ? body : JSON.stringify(redact(body))}`, exception.stack);
      }
      const payload = typeof body === 'string' ? { statusCode: status, message: body } : body;
      res.status(status).json({ ...(payload as object), ...(requestId ? { requestId } : {}) });
      return;
    }

    this.logger.error(`Unhandled error on ${req?.method} ${String(req?.url || '').split('?')[0]}: ${String(exception?.message || exception)}`, exception?.stack);
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong on our side. Please try again.',
      ...(requestId ? { requestId } : {}),
    });
  }
}
