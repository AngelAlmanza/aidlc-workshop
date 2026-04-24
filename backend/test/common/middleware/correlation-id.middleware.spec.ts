import { CorrelationIdMiddleware } from '../../../src/common/middleware/correlation-id.middleware';
import { Request, Response } from 'express';

describe('CorrelationIdMiddleware', () => {
  let middleware: CorrelationIdMiddleware;

  beforeEach(() => {
    middleware = new CorrelationIdMiddleware();
  });

  it('should set correlationId on request object', () => {
    const req = {} as Request;
    const res = { setHeader: jest.fn() } as unknown as Response;
    const next = jest.fn();

    middleware.use(req, res, next);

    expect((req as Record<string, unknown>).correlationId).toBeDefined();
    expect(typeof (req as Record<string, unknown>).correlationId).toBe(
      'string',
    );
  });

  it('should set X-Correlation-ID response header', () => {
    const req = {} as Request;
    const res = { setHeader: jest.fn() } as unknown as Response;
    const next = jest.fn();

    middleware.use(req, res, next);

    expect(res.setHeader).toHaveBeenCalledWith(
      'X-Correlation-ID',
      expect.any(String),
    );
  });

  it('should call next()', () => {
    const req = {} as Request;
    const res = { setHeader: jest.fn() } as unknown as Response;
    const next = jest.fn();

    middleware.use(req, res, next);

    expect(next).toHaveBeenCalled();
  });

  it('should generate unique IDs for each request', () => {
    const req1 = {} as Request;
    const req2 = {} as Request;
    const res = { setHeader: jest.fn() } as unknown as Response;
    const next = jest.fn();

    middleware.use(req1, res, next);
    middleware.use(req2, res, next);

    expect((req1 as Record<string, unknown>).correlationId).not.toBe(
      (req2 as Record<string, unknown>).correlationId,
    );
  });
});
