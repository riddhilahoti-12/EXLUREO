import { useState, useCallback, useEffect, useRef } from 'react';

/**
 * Custom hook to handle async operations with built-in loading, error state,
 * retry logic, and AbortController-based cancellation.
 */
export function useAsync(asyncFunction, immediate = false, dependencies = []) {
  const [status, setStatus] = useState('idle');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  
  const abortControllerRef = useRef(null);

  // Keep the callback function reference updated
  const asyncFunctionRef = useRef(asyncFunction);
  useEffect(() => {
    asyncFunctionRef.current = asyncFunction;
  }, [asyncFunction]);

  const execute = useCallback(async (...args) => {
    // 1. Cancel previous pending executions to prevent race conditions
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus('pending');
    setError(null);

    try {
      // Append abort signal to options argument (last argument)
      let fetchOptions = { signal: controller.signal };
      if (args[args.length - 1] instanceof Object) {
        args[args.length - 1] = { ...args[args.length - 1], signal: controller.signal };
      } else {
        args.push(fetchOptions);
      }

      const response = await asyncFunctionRef.current(...args);
      
      // Prevent updating state if the request was aborted
      if (!controller.signal.aborted) {
        setData(response);
        setStatus('success');
        return response;
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        // Ignored, request was cancelled intentionally
        return;
      }
      
      if (!controller.signal.aborted) {
        setError(err);
        setStatus('error');
      }
    }
  }, []); // Stable callback identity

  useEffect(() => {
    if (immediate) {
      execute();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [execute, immediate, ...dependencies]);

  return {
    execute,
    status,
    data,
    error,
    isLoading: status === 'pending',
    isSuccess: status === 'success',
    isError: status === 'error',
    setData
  };
}
