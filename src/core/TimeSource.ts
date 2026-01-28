/**
 * Protocol for time source, enabling test mocks
 */
export interface TimeSource {
  now(): Date;
}

/**
 * Real time source using system clock
 */
export class SystemTimeSource implements TimeSource {
  now(): Date {
    return new Date();
  }
}

/**
 * Mock time source for testing
 */
export class MockTimeSource implements TimeSource {
  private currentTime: Date;

  constructor(initialTime: Date = new Date()) {
    this.currentTime = initialTime;
  }

  now(): Date {
    return this.currentTime;
  }

  /**
   * Advance time by given number of seconds
   */
  advance(seconds: number): void {
    this.currentTime = new Date(this.currentTime.getTime() + seconds * 1000);
  }

  /**
   * Set time to a specific date
   */
  setTime(time: Date): void {
    this.currentTime = time;
  }
}
