import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  it('returns Hello World!', () => {
    expect(new AppController(new AppService()).getHello()).toBe('Hello World!');
  });
});
