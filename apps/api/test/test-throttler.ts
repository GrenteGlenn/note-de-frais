import { ThrottlerStorage } from '@nestjs/throttler';
import { ThrottlerStorageService } from '@nestjs/throttler';

// In memory Throttler storage that tests can empty between two tests
export class ResettableThrottlerStorage implements ThrottlerStorage {
    private storage = new ThrottlerStorageService();

    increment(...args: Parameters<ThrottlerStorage['increment']>) {
        return this.storage.increment(...args);
    }

    reset() {
        // Stop the cleanup timer of the old storage, then starts from zero
        this.storage.onApplicationShutdown();
        this.storage = new ThrottlerStorageService();
    }
}