import { CallHandler, ExecutionContext } from '@nestjs/common';
import { of } from 'rxjs';
import { TransformInterceptor } from '../../../src/common/interceptors/transform.interceptor';

describe('TransformInterceptor', () => {
  let interceptor: TransformInterceptor<unknown>;

  beforeEach(() => {
    interceptor = new TransformInterceptor();
  });

  it('should wrap response data in ApiResponse format', (done) => {
    const mockData = { id: '1', name: 'Test' };
    const mockContext = {} as ExecutionContext;
    const mockHandler: CallHandler = {
      handle: () => of(mockData),
    };

    interceptor.intercept(mockContext, mockHandler).subscribe((result) => {
      expect(result).toEqual({
        data: mockData,
        message: 'Success',
        timestamp: expect.any(String),
      });
      done();
    });
  });

  it('should handle null data', (done) => {
    const mockContext = {} as ExecutionContext;
    const mockHandler: CallHandler = {
      handle: () => of(null),
    };

    interceptor.intercept(mockContext, mockHandler).subscribe((result) => {
      expect(result).toEqual({
        data: null,
        message: 'Success',
        timestamp: expect.any(String),
      });
      done();
    });
  });

  it('should handle array data', (done) => {
    const mockData = [{ id: '1' }, { id: '2' }];
    const mockContext = {} as ExecutionContext;
    const mockHandler: CallHandler = {
      handle: () => of(mockData),
    };

    interceptor.intercept(mockContext, mockHandler).subscribe((result) => {
      expect(result.data).toHaveLength(2);
      done();
    });
  });
});
