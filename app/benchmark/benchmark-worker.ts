import { BenchmarkCancelledError, runBenchmarkBatchAsync } from './batch-benchmark-runner';
import type { BenchmarkWorkerRequest, BenchmarkWorkerResponse } from './benchmark-types';

let cancelled = false;

self.onmessage = async (event: MessageEvent<BenchmarkWorkerRequest>) => {
  const message = event.data;

  if (message.type === 'cancel') {
    cancelled = true;
    return;
  }

  if (message.type !== 'start') {
    return;
  }

  cancelled = false;

  try {
    const result = await runBenchmarkBatchAsync(message.config, {
      isCancelled: () => cancelled,
      onProgress: (progress) => {
        postWorkerMessage({ type: 'progress', progress });
      },
    });

    postWorkerMessage({ type: 'complete', result });
  } catch (error) {
    if (error instanceof BenchmarkCancelledError) {
      postWorkerMessage({ type: 'cancelled' });
      return;
    }

    postWorkerMessage({
      type: 'error',
      message: error instanceof Error ? error.message : 'Benchmark failed',
    });
  }
};

function postWorkerMessage(message: BenchmarkWorkerResponse): void {
  self.postMessage(message);
}
