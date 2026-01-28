import { SystemTimeSource, MockTimeSource } from '../TimeSource';

describe('SystemTimeSource', () => {
  it('returns current time', () => {
    const source = new SystemTimeSource();
    const before = Date.now();
    const result = source.now();
    const after = Date.now();

    expect(result.getTime()).toBeGreaterThanOrEqual(before);
    expect(result.getTime()).toBeLessThanOrEqual(after);
  });
});

describe('MockTimeSource', () => {
  describe('initialization', () => {
    it('uses provided initial time', () => {
      const fixedDate = new Date('2024-01-15T10:00:00Z');
      const source = new MockTimeSource(fixedDate);
      expect(source.now()).toEqual(fixedDate);
    });

    it('uses current time when not provided', () => {
      const before = Date.now();
      const source = new MockTimeSource();
      const after = Date.now();

      expect(source.now().getTime()).toBeGreaterThanOrEqual(before);
      expect(source.now().getTime()).toBeLessThanOrEqual(after);
    });
  });

  describe('now', () => {
    it('returns consistent time without advance', () => {
      const fixedDate = new Date('2024-01-15T10:00:00Z');
      const source = new MockTimeSource(fixedDate);

      expect(source.now()).toEqual(fixedDate);
      expect(source.now()).toEqual(fixedDate);
      expect(source.now()).toEqual(fixedDate);
    });
  });

  describe('advance', () => {
    it('advances time by positive seconds', () => {
      const source = new MockTimeSource(new Date(1000000));
      source.advance(60);
      expect(source.now().getTime()).toBe(1000000 + 60 * 1000);
    });

    it('advances time by multiple increments', () => {
      const source = new MockTimeSource(new Date(1000000));
      source.advance(30);
      source.advance(30);
      expect(source.now().getTime()).toBe(1000000 + 60 * 1000);
    });

    it('handles large time advances', () => {
      const source = new MockTimeSource(new Date(1000000));
      source.advance(3600); // 1 hour
      expect(source.now().getTime()).toBe(1000000 + 3600 * 1000);
    });

    it('handles zero advance', () => {
      const source = new MockTimeSource(new Date(1000000));
      source.advance(0);
      expect(source.now().getTime()).toBe(1000000);
    });
  });

  describe('setTime', () => {
    it('sets time to specific date', () => {
      const source = new MockTimeSource(new Date(1000000));
      const newTime = new Date('2024-06-15T15:30:00Z');
      source.setTime(newTime);
      expect(source.now()).toEqual(newTime);
    });

    it('can go backwards in time', () => {
      const source = new MockTimeSource(new Date(2000000));
      source.setTime(new Date(1000000));
      expect(source.now().getTime()).toBe(1000000);
    });
  });
});
