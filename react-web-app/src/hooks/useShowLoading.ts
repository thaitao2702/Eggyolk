import { useState } from 'react';

export const useShowLoading = () => {
  const [loading, setLoading] = useState(false);

  const showLoading = (isLoading: boolean) => {
    setLoading(isLoading);
    // You can implement a global loading state here
    console.log(`Loading: ${isLoading}`);
  };

  return { showLoading, loading };
};
