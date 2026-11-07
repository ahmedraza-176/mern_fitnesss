import { useCallback, useEffect, useState } from 'react';
import api, { errorMessage } from './api.js';

export function useApi(url, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data: body } = await api.get(url);
      setData(body);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
   
  }, deps);

  useEffect(() => { load(); }, [load]);
  return { data, loading, error, reload: load, setData };
}
