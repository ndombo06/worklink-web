import { ClientRatesFilterPipe } from './client-rates-filter.pipe';

describe('RatesFilterPipe', () => {
  it('create an instance', () => {
    const pipe = new ClientRatesFilterPipe();
    expect(pipe).toBeTruthy();
  });
});
