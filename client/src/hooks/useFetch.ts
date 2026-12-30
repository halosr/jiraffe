import { handleError } from '@utils/error';
import { useEffect, useState } from 'react';

/** Loads data on mount. Pass a stable function, such as one defined outside the component. */
function useFetch<T>(load: () => Promise<T>) {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let ignore = false;
        load()
            .then((result) => !ignore && setData(result))
            .catch((error) => !ignore && setError(handleError(error).msg));
        return () => {
            ignore = true;
        };
    }, [load]);

    return { data, error, isLoading: data === null && !error };
}

export default useFetch;
